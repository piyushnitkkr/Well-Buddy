from fastapi import APIRouter
from pydantic import BaseModel
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

router = APIRouter()
analyzer = SentimentIntensityAnalyzer()


class SentimentRequest(BaseModel):
    text: str


class SentimentResponse(BaseModel):
    label: str          # positive | negative | neutral
    score: float        # compound score -1.0 to 1.0
    positive: float
    negative: float
    neutral: float


@router.post("", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest):
    scores = analyzer.polarity_scores(request.text)
    compound = scores['compound']

    if compound >= 0.05:
        label = 'positive'
    elif compound <= -0.05:
        label = 'negative'
    else:
        label = 'neutral'

    return SentimentResponse(
        label=label,
        score=round(compound, 3),
        positive=round(scores['pos'], 3),
        negative=round(scores['neg'], 3),
        neutral=round(scores['neu'], 3),
    )
