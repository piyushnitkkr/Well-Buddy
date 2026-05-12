import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from google import genai
from google.genai import types

router = APIRouter()
analyzer = SentimentIntensityAnalyzer()

# Initialize Gemini Client (Requires GEMINI_API_KEY in .env)
try:
    client = genai.Client()
except Exception as e:
    print(f"Warning: Gemini Client not initialized. Is GEMINI_API_KEY set? {e}")
    client = None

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
Keep your responses concise, conversational, and warm. Format with emojis where appropriate. Do not act like a robotic AI.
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

    # 2. Check if Gemini is configured
    if not client:
        return ChatResponse(
            response="I'm currently unable to connect to my AI brain because the GEMINI_API_KEY is missing. Please ask your developer to add it to the backend .env file!",
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof
        )

    # 3. Format history for Gemini
    contents = []
    if request.history:
        for msg in request.history:
            role = 'user' if msg.role == 'user' else 'model'
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg.text)]))

    # Add current message
    contents.append(types.Content(role='user', parts=[types.Part.from_text(text=message)]))

    # 4. Generate AI response
    try:
        response = client.models.generate_content(
            #model='gemini-2.5-flash',
            #model = 'gemini-3.1-flash-lite-preview',
            model = 'models/gemma-4-31b-it',
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.7,
            )
        )
        
        return ChatResponse(
            response=response.text,
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof,
        )
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return ChatResponse(
            response="I'm having a little trouble thinking right now. Please try again in a moment! 🙏",
            sentiment=sentiment_label,
            sentimentScore=compound,
            mood=mood,
            suggestProfessional=suggest_prof,
        )
