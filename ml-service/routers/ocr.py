from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
from google import genai
from google.genai import types

router = APIRouter()

# ── Gemini Client Setup ───────────────────────────────────────────────────────
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("Warning: GEMINI_API_KEY not found in environment variables.")

client = genai.Client(api_key=api_key)

# ── Models ───────────────────────────────────────────────────────────────────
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
REFINEMENT_PROMPT = """
You are a medical prescription parser. I will provide you with raw OCR text from a medical prescription or medicine bottle.
Your task is to extract all medicines mentioned and return them as a JSON list.
For each medicine, extract:
1. name: The brand or generic name (e.g., 'Metformin', 'Panadol'). If you find a name, search your internal knowledge to verify it is a real medicine.
2. dosage: Strength (e.g., '500mg', '10ml').
3. form: One of ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'].
4. frequency: One of ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed']. 
   - DEFAULT to 'once_daily' if not clearly specified in the text.
   - '1-0-1' or 'bd' means 'twice_daily'
   - '1-1-1' or 'tds' means 'thrice_daily'
   - '1-0-0' or 'od' means 'once_daily'
5. notes: Any special instructions (e.g., 'after food').

Return ONLY the JSON array. Do not include markdown formatting like ```json.
If no medicines are found, return an empty array [].

Raw Text:
{text}
"""

@router.post("/refine", response_model=OCRRefineResponse)
async def refine_ocr(request: OCRRefineRequest):
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")

    try:
        response = client.models.generate_content(
            #model='gemini-2.5-flash',
            model = 'models/gemma-4-31b-it',
            contents=[types.Content(role='user', parts=[types.Part.from_text(text=REFINEMENT_PROMPT.format(text=request.text))])],
            config=types.GenerateContentConfig(
                temperature=0.1,
                response_mime_type='application/json'
            )
        )
        
        # Parse the response text as JSON
        import json
        try:
            medicines_data = json.loads(response.text)
            # Ensure it's a list
            if not isinstance(medicines_data, list):
                medicines_data = []
            return OCRRefineResponse(medicines=medicines_data)
        except Exception as json_err:
            print(f"JSON Parsing Error: {json_err} - Raw: {response.text}")
            return OCRRefineResponse(medicines=[])

    except Exception as e:
        print(f"Gemini OCR Refinement Error: {e}")
        return OCRRefineResponse(medicines=[])
