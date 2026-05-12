from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
import json
from groq import Groq

router = APIRouter()

# ── Groq Client Setup ─────────────────────────────────────────────────────────
groq_api_key = os.getenv("GROQ_API_KEY")
if not groq_api_key:
    print("Warning: GROQ_API_KEY not found in environment variables.")

groq_client = Groq(api_key=groq_api_key)

# ── Models ────────────────────────────────────────────────────────────────────
class OCRRefineRequest(BaseModel):
    text: str

class ParsedMedicine(BaseModel):
    name: str
    dosage: Optional[str] = None
    form: Optional[str] = "tablet"
    frequency: Optional[str] = "once_daily"
    notes: Optional[str] = None

class OCRRefineResponse(BaseModel):
    medicines: List[ParsedMedicine]

# ── Prompt ────────────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are a medical prescription parser AI. 
Your task is to extract all medicines from raw OCR text and return them as a valid JSON array.
For each medicine, extract:
1. name: The brand or generic medicine name (e.g., 'Metformin', 'Panadol').
2. dosage: Strength (e.g., '500mg', '10ml'). null if not found.
3. form: One of ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'].
4. frequency: One of ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'].
   - DEFAULT to 'once_daily' if not clearly specified.
   - '1-0-1' or 'bd' means 'twice_daily'
   - '1-1-1' or 'tds' means 'thrice_daily'
   - '1-0-0' or 'od' means 'once_daily'
5. notes: Any special instructions (e.g., 'after food'). null if not found.

Return ONLY the JSON array with no markdown, no explanation, no code blocks.
If no medicines found, return [].
Example: [{"name": "Paracetamol", "dosage": "500mg", "form": "tablet", "frequency": "twice_daily", "notes": "after food"}]"""

@router.post("/refine", response_model=OCRRefineResponse)
async def refine_ocr(request: OCRRefineRequest):
    if not groq_api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")

    try:
        completion = groq_client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"Parse the following prescription text:\n\n{request.text}"}
            ],
            temperature=0.1,
            max_tokens=1024,
        )

        raw = completion.choices[0].message.content or "[]"

        # Groq may wrap output in ```json ... ``` — strip it
        try:
            import re
            # Try to find a JSON array or object in the response
            json_match = re.search(r'(\[.*\]|\{.*\})', raw, re.DOTALL)
            cleaned = json_match.group(1) if json_match else raw.strip()

            parsed = json.loads(cleaned)
            # Handle both {"medicines": [...]} and [...] responses
            if isinstance(parsed, list):
                medicines_data = parsed
            elif isinstance(parsed, dict):
                medicines_data = parsed.get("medicines", [])
            else:
                medicines_data = []

            if not isinstance(medicines_data, list):
                medicines_data = []

            # Normalize: remap 'as_needed' → 'once_daily' for scheduling
            for med in medicines_data:
                if isinstance(med, dict) and med.get("frequency") == "as_needed":
                    med["frequency"] = "once_daily"

            return OCRRefineResponse(medicines=medicines_data)

        except Exception as json_err:
            print(f"JSON Parsing Error: {json_err} - Raw: {raw}")
            return OCRRefineResponse(medicines=[])

    except Exception as e:
        print(f"Groq OCR Refinement Error: {e}")
        return OCRRefineResponse(medicines=[])
