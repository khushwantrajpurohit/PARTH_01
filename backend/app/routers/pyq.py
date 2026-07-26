from fastapi import APIRouter, Depends
from app.schemas.auth import UserOut
from app.schemas.pyq import PYQAttemptRequest, PYQAttemptResponse
from app.dependencies import get_current_user
from app.services.pyq import list_topics_with_questions, get_questions_for_topic, record_attempt

router = APIRouter(prefix="/pyq", tags=["pyq"])


@router.get("/topics")
async def topics(user: UserOut = Depends(get_current_user)):
    """List every subject/topic combination that has previous-year questions
    available, with a count of how many questions exist for each."""
    return await list_topics_with_questions()


@router.get("/{topic:path}")
async def questions_for_topic(topic: str, user: UserOut = Depends(get_current_user)):
    """Get all previous-year questions for a given topic (self-assessed
    practice -- there's no auto-grading since the source dataset has no
    answer key)."""
    return await get_questions_for_topic(topic)


@router.post("/{pyq_id}/attempt", response_model=PYQAttemptResponse)
async def submit_attempt(pyq_id: str, data: PYQAttemptRequest, user: UserOut = Depends(get_current_user)):
    """Record whether the student self-assessed their answer as correct, and
    feed that into their BKT mastery tracking for this topic."""
    return await record_attempt(user.id, pyq_id, data)
