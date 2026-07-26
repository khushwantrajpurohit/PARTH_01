from app.schemas.onboarding import OnboardingRequest, OnboardingResponse
from app.database import is_supabase_configured, get_supabase, memory_db
import logging

logger = logging.getLogger(__name__)

async def submit_onboarding(user_id: str, data: OnboardingRequest) -> OnboardingResponse:
    if is_supabase_configured():
        supabase = get_supabase()
        try:
            supabase.table("users").update({
                "onboarding_complete": True,
                "exam": data.exam,
                "target_rank": data.target_rank,
                "exam_date": data.exam_date,
                "hours_per_day": data.hours_per_day,
            }).eq("id", user_id).execute()
        except Exception:
            logger.warning("Supabase users table is unavailable; saving onboarding locally.")
    if user_id in memory_db.users:
        memory_db.users[user_id]["onboarding_complete"] = True
        memory_db.users[user_id]["exam"] = data.exam
        memory_db.users[user_id]["target_rank"] = data.target_rank
        memory_db.users[user_id]["exam_date"] = data.exam_date
        memory_db.users[user_id]["hours_per_day"] = data.hours_per_day
    return OnboardingResponse(success=True)
