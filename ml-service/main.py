from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from routers import chat, predict, sentiment, ocr

app = FastAPI(
    title="WellBuddy ML Service",
    description="AI-powered health predictions, chatbot, and sentiment analysis",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(chat.router, prefix="/chat", tags=["Chatbot"])
app.include_router(predict.router, prefix="/predict", tags=["Health Prediction"])
app.include_router(sentiment.router, prefix="/sentiment", tags=["Sentiment"])
app.include_router(ocr.router, prefix="/ocr", tags=["OCR Refinement"])

# ── Health Check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "WellBuddy ML Service",
        "version": "1.0.0",
    }

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "WellBuddy ML Service is running 🤖",
        "docs": "/docs",
    }
