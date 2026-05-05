from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import random

router = APIRouter()
analyzer = SentimentIntensityAnalyzer()

# ── Crisis Detection ───────────────────────────────────────────────────────────
CRISIS_KEYWORDS = [
    'suicide', 'kill myself', 'end my life', 'want to die',
    'self harm', 'hurt myself', 'no reason to live',
]

# ── Mood Keyword Mapping ───────────────────────────────────────────────────────
MOOD_KEYWORDS = {
    'anxious': ['anxious', 'anxiety', 'panic', 'worried', 'nervous', 'scared', 'fear'],
    'sad': ['sad', 'depressed', 'lonely', 'hopeless', 'crying', 'unhappy', 'miserable'],
    'angry': ['angry', 'frustrated', 'furious', 'mad', 'irritated', 'annoyed'],
    'overwhelmed': ['overwhelmed', 'too much', 'cant cope', 'exhausted', 'burnout', 'stressed'],
    'happy': ['happy', 'great', 'amazing', 'wonderful', 'excited', 'joyful', 'fantastic'],
}

# ── Response Templates ─────────────────────────────────────────────────────────
TEMPLATES = {
    'crisis': (
        "I hear you, and I'm really glad you reached out. Please know you're not alone. "
        "🆘 If you're in immediate danger, please call your local emergency number (112 in India). "
        "You can also reach iCall: 9152987821 or Vandrevala Foundation: 1860-2662-345 (24/7). "
        "I'm here with you. Can you tell me more about what's happening?"
    ),
    'anxious': [
        "It sounds like you're going through a tough time with anxiety. That's completely valid. "
        "Try taking 5 slow, deep breaths — breathe in for 4 counts, hold for 4, out for 4. "
        "Would you like to talk about what's making you feel this way?",
        "Anxiety can feel really overwhelming. You're not alone in this. "
        "Sometimes grounding helps — can you name 5 things you can see around you right now?",
    ],
    'sad': [
        "I'm sorry you're feeling this way. It's okay to not be okay sometimes. "
        "Would you like to share what's been on your mind? I'm here to listen without judgment.",
        "Feeling sad is a very human experience. Thank you for trusting me with this. "
        "What's been happening that's brought these feelings on?",
    ],
    'angry': [
        "I can sense your frustration. It's okay to feel angry — it's a natural emotion. "
        "Would it help to talk through what's bothering you? Sometimes just putting it into words helps.",
        "That sounds really frustrating. You have every right to feel that way. "
        "What happened? I'm here to listen.",
    ],
    'overwhelmed': [
        "It sounds like you have a lot on your plate right now. Let's take it one step at a time. "
        "What feels like the biggest challenge at this moment?",
        "Feeling overwhelmed is a sign you care deeply. But you don't have to carry everything alone. "
        "Can we break it down together?",
    ],
    'happy': [
        "That's wonderful to hear! 😊 It's great that you're feeling good. "
        "What's been making your day so positive?",
        "I love hearing that! Keep that positive energy going. "
        "Is there anything specific you'd like to celebrate or talk about?",
    ],
    'positive': [
        "That's great to hear! It sounds like things are going well for you. "
        "Keep taking care of yourself — you're doing amazing! 🌟",
        "Wonderful! It's always uplifting to hear positive news. "
        "What's been the highlight of your day?",
    ],
    'neutral': [
        "Thanks for sharing that with me. How are you feeling overall today? "
        "I'm here if you'd like to talk about anything on your mind.",
        "I see. It sounds like things are fairly steady. "
        "Is there anything specific you'd like support with today?",
    ],
    'negative': [
        "I hear you. It sounds like things have been difficult lately. "
        "I'm here for you — would you like to talk about what's been going on?",
        "That sounds really hard. Thank you for opening up. "
        "You don't have to face this alone — what's been weighing on you most?",
    ],
}


class ChatRequest(BaseModel):
    message: str
    userId: Optional[str] = None
    sessionId: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    sentiment: str
    sentimentScore: float
    mood: str
    suggestProfessional: bool


@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest):
    message = request.message.strip()
    message_lower = message.lower()

    # 1. Crisis detection (highest priority)
    if any(kw in message_lower for kw in CRISIS_KEYWORDS):
        return ChatResponse(
            response=TEMPLATES['crisis'],
            sentiment='negative',
            sentimentScore=-1.0,
            mood='crisis',
            suggestProfessional=True,
        )

    # 2. Sentiment scoring with VADER
    scores = analyzer.polarity_scores(message)
    compound = round(scores['compound'], 3)

    # 3. Mood detection
    detected_mood = 'neutral'
    for mood, keywords in MOOD_KEYWORDS.items():
        if any(kw in message_lower for kw in keywords):
            detected_mood = mood
            break

    # Override mood based on sentiment if no keyword matched
    if detected_mood == 'neutral':
        if compound >= 0.5:
            detected_mood = 'happy'
        elif compound <= -0.5:
            detected_mood = 'sad'

    # 4. Select response
    # Use mood-specific template if a keyword was detected (even at mild scores)
    if detected_mood not in ('neutral', 'happy') and detected_mood in TEMPLATES:
        templates = TEMPLATES[detected_mood]
    elif compound >= 0.5:
        templates = TEMPLATES.get(detected_mood, TEMPLATES['positive'])
    elif compound <= -0.5:
        templates = TEMPLATES.get(detected_mood, TEMPLATES['negative'])
    else:
        templates = TEMPLATES['neutral']

    response_text = random.choice(templates) if isinstance(templates, list) else templates

    # 5. Sentiment label
    if compound >= 0.05:
        sentiment_label = 'positive'
    elif compound <= -0.05:
        sentiment_label = 'negative'
    else:
        sentiment_label = 'neutral'

    return ChatResponse(
        response=response_text,
        sentiment=sentiment_label,
        sentimentScore=compound,
        mood=detected_mood,
        suggestProfessional=compound < -0.7,
    )
