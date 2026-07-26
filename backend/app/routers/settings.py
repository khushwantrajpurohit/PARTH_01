from fastapi import APIRouter, Depends
from app.schemas.auth import UserOut
from app.schemas.onboarding import OnboardingRequest, OnboardingResponse
from app.dependencies import get_current_user
from app.services.onboarding import submit_onboarding
from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("")
async def get_settings(user: UserOut = Depends(get_current_user)):
    """Return the student's current exam preferences (previously there was no
    way to even read these back after onboarding -- only set them once)."""
    if is_supabase_configured() and not use_memory_for_user(user.id):
        supabase = get_supabase()
        result = supabase.table("users").select("*").eq("id", user.id).execute()
        record = result.data[0] if result.data else {}
    else:
        record = memory_db.users.get(user.id, {})

    return {
        "exam": record.get("exam"),
        "target_rank": record.get("target_rank"),
        "exam_date": record.get("exam_date"),
        "hours_per_day": record.get("hours_per_day"),
    }


@router.put("", response_model=OnboardingResponse)
async def update_settings(data: OnboardingRequest, user: UserOut = Depends(get_current_user)):
    """Update exam preferences after onboarding. Reuses the onboarding
    service since the underlying data (exam/target_rank/exam_date/
    hours_per_day) is identical -- settings is just 'onboarding you can
    revisit', not a separate concept."""
    return await submit_onboarding(user.id, data)
