import os
import re
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from groq import Groq

router = APIRouter()
analyzer = SentimentIntensityAnalyzer()

# Initialize Groq Client (Requires GROQ_API_KEY in .env)
try:
    groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
except Exception as e:
    print(f"Warning: Groq Client not initialized. Is GROQ_API_KEY set? {e}")
    groq_client = None

class ChatMessage(BaseModel):
    role: str
    text: str
    mood: Optional[str] = 'neutral'

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []

class ChatResponse(BaseModel):
    response: str
    sentiment: str = "neutral"
    sentimentScore: float = 0.0
    mood: str = "neutral"
    suggestProfessional: bool = False

SYSTEM_INSTRUCTION = """
You are WellBuddy AI, an empathetic, supportive, and knowledgeable mental health and wellness companion.
Listen to the user, validate their feelings, and offer brief, actionable, and gentle advice when appropriate.
If the user mentions severe distress, self-harm, or suicide, you MUST output a message explicitly telling them to call 112 (in India) or reach out to iCall at 9152987821.
Keep your response concise and warm, between 2 to 4 sentences (under 600 characters). Format with emojis where appropriate. Do not act like a robotic AI.
IMPORTANT: Never output thinking tags, internal reasoning, or <think> blocks. Output only the final user-facing message directly.
"""

CRISIS_KEYWORDS = [
    'suicide', 'kill myself', 'end my life', 'want to die',
    'self harm', 'hurt myself', 'no reason to live',
]

@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest):
    message = request.message.strip()
    message_lower = message.lower()

    # 1. Sentiment scoring with VADER (for frontend bubble colors)
    scores = analyzer.polarity_scores(message)
    compound = round(scores['compound'], 3)
    
    if compound >= 0.05:
        sentiment_label = 'positive'
        mood = 'happy'
    elif compound <= -0.05:
        sentiment_label = 'negative'
        mood = 'sad'
    else:
        sentiment_label = 'neutral'
        mood = 'neutral'
        
    suggest_prof = compound < -0.7 or any(kw in message_lower for kw in CRISIS_KEYWORDS)

    # 2. Check if Groq is configured
    if not groq_client:
        return ChatResponse(
            response="I'm currently unable to connect to my AI brain because the GROQ_API_KEY is missing. Please add it to the backend .env file!",
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof
        )

    # 3. Format history for Groq (OpenAI-compatible format)
    messages = [{"role": "system", "content": SYSTEM_INSTRUCTION}]
    
    if request.history:
        for msg in request.history:
            role = 'user' if msg.role == 'user' else 'assistant'
            messages.append({"role": role, "content": msg.text})

    # Add current message
    messages.append({"role": "user", "content": message})

    # 4. Generate AI response via Groq
    try:
        completion = groq_client.chat.completions.create(
            model="qwen/qwen3.6-27b",
            messages=messages,
            temperature=0.7,
            max_tokens=4096,
        )
        
        raw_reply = completion.choices[0].message.content or "I'm here for you! 🌟"
        
        # Robustly strip any thinking/reasoning tags (closed or open/unclosed)
        reply = re.sub(r'<think>.*?</think>', '', raw_reply, flags=re.DOTALL)
        if '</think>' in reply:
            reply = reply.split('</think>')[-1]
        if '<think>' in reply:
            reply = reply.split('<think>')[0]
        
        # Remove any residual <think> artifacts
        reply = re.sub(r'</?think>', '', reply, flags=re.IGNORECASE).strip()

        if not reply:
            reply = "I'm here for you! 🌟"

        return ChatResponse(
            response=reply,
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof,
        )
    except Exception as e:
        print(f"Groq API Error: {e}")
        return ChatResponse(
            response="I'm having a little trouble thinking right now. Please try again in a moment! 🙏",
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof,
        )
