from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class HealthInput(BaseModel):
    sleep_hours: float
    water_intake: float          # liters
    mood_score: int              # 1–10
    stress_level: int            # 1–10
    steps: int
    active_minutes: Optional[int] = 30
    age: Optional[int] = 25
    bmi: Optional[float] = 22.0


class PredictionResponse(BaseModel):
    stressRisk: str
    stressScore: float
    activityRisk: str
    hydrationRisk: str
    recommendations: list[str]


def _predict_stress(data: HealthInput) -> tuple[str, float]:
    """Rule-based stress risk classifier (ML model added in Phase 4)."""
    score = 0.0
    if data.sleep_hours < 6:
        score += 0.35
    elif data.sleep_hours < 7:
        score += 0.15
    if data.mood_score < 4:
        score += 0.25
    elif data.mood_score < 6:
        score += 0.10
    if data.stress_level > 7:
        score += 0.25
    elif data.stress_level > 5:
        score += 0.10
    if data.steps < 3000:
        score += 0.15
    score = min(score, 1.0)
    if score >= 0.6:
        return 'high', round(score, 2)
    elif score >= 0.3:
        return 'medium', round(score, 2)
    return 'low', round(score, 2)


def _predict_activity(steps: int, active_minutes: int) -> str:
    if steps < 3000 or active_minutes < 10:
        return 'sedentary'
    elif steps < 7000 or active_minutes < 30:
        return 'light'
    elif steps <= 15000 and active_minutes <= 90:
        return 'active'
    return 'overactive'


def _predict_hydration(water_intake: float, steps: int) -> str:
    recommended = 2.0 + (steps / 10000) * 0.5
    ratio = water_intake / recommended
    if ratio >= 0.9:
        return 'low'
    elif ratio >= 0.6:
        return 'medium'
    return 'high'


def _get_recommendations(stress: str, activity: str, hydration: str, data: HealthInput) -> list[str]:
    tips = []
    if stress == 'high':
        tips.append("⚠️ Your stress indicators are high. Try a 10-minute mindfulness or breathing exercise.")
    if data.sleep_hours < 7:
        tips.append(f"😴 You slept {data.sleep_hours}h — aim for at least 7–8 hours for optimal health.")
    if activity == 'sedentary':
        tips.append("🚶 You've been quite inactive. Even a 20-minute walk can significantly boost your mood.")
    if hydration in ['medium', 'high']:
        tips.append(f"💧 You drank {data.water_intake}L — try to reach at least 2L of water today.")
    if data.mood_score <= 4:
        tips.append("💬 Your mood seems low. Consider talking to someone you trust or our chatbot.")
    if not tips:
        tips.append("✅ Great job! Keep up your healthy habits today.")
    return tips


@router.post("", response_model=PredictionResponse)
async def predict(data: HealthInput):
    stress_risk, stress_score = _predict_stress(data)
    activity_risk = _predict_activity(data.steps, data.active_minutes)
    hydration_risk = _predict_hydration(data.water_intake, data.steps)
    recommendations = _get_recommendations(stress_risk, activity_risk, hydration_risk, data)

    return PredictionResponse(
        stressRisk=stress_risk,
        stressScore=stress_score,
        activityRisk=activity_risk,
        hydrationRisk=hydration_risk,
        recommendations=recommendations,
    )
