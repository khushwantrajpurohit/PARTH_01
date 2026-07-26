from fastapi import APIRouter, Depends
from app.schemas.progress import ProgressSummary, ExamSummary
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.progress import get_progress_summary, get_exam_summary

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/summary", response_model=ProgressSummary)
async def progress_summary(user: UserOut = Depends(get_current_user)):
    """Get aggregated progress summary including study hours, quiz scores, weak topics, and trends."""
    return await get_progress_summary(user.id)


@router.get("/exam-summary", response_model=ExamSummary)
async def exam_summary(user: UserOut = Depends(get_current_user)):
    """Get exam readiness summary with coverage percentage, weak areas, and recommendations."""
    return await get_exam_summary(user.id)
