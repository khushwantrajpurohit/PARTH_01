from pydantic import BaseModel
from typing import Optional


class OnboardingRequest(BaseModel):
    exam: str
    target_rank: int
    exam_date: str
    hours_per_day: int


class OnboardingResponse(BaseModel):
    success: bool
    message: str = "Onboarding complete"
