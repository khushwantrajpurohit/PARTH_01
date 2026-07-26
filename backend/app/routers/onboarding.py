from fastapi import APIRouter, Depends
from app.schemas.onboarding import OnboardingRequest, OnboardingResponse
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.onboarding import submit_onboarding

router = APIRouter(prefix="/onboarding", tags=["onboarding"])


@router.post("", response_model=OnboardingResponse)
async def onboarding(data: OnboardingRequest, user: UserOut = Depends(get_current_user)):
    """Submit onboarding information to set up the user's exam preparation plan."""
    return await submit_onboarding(user.id, data)
