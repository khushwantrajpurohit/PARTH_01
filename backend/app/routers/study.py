from fastapi import APIRouter, Depends
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.study import list_study_topics, get_topic_detail

router = APIRouter(prefix="/study", tags=["study"])


@router.get("/topics")
async def topics(user: UserOut = Depends(get_current_user)):
    """List every syllabus topic with the student's current mastery score,
    for the study page's topic picker."""
    return await list_study_topics(user.id)


@router.get("/{topic}")
async def topic_detail(topic: str, user: UserOut = Depends(get_current_user)):
    """Full study view for one topic: weightage, current mastery, an
    LLM-generated explanation if mastery is low, and real related GATE
    questions retrieved via RAG."""
    return await get_topic_detail(user.id, topic)
