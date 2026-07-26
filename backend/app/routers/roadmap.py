from fastapi import APIRouter, Depends
from app.schemas.roadmap import TodayPlanResponse, RoadmapResponse
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.roadmap import get_today_plan, complete_topic, generate_roadmap as get_roadmap

router = APIRouter(prefix="/roadmap", tags=["roadmap"])


@router.get("/today", response_model=TodayPlanResponse)
async def today_plan(user: UserOut = Depends(get_current_user)):
    """Get today's study plan with scheduled topics and time estimates."""
    return await get_today_plan(user.id)


@router.get("", response_model=RoadmapResponse)
async def roadmap(user: UserOut = Depends(get_current_user)):
    """Get the complete study roadmap with all scheduled days and topics."""
    return await get_roadmap(user.id)


@router.post("/topics/{topic_id}/complete")
async def mark_topic_complete(topic_id: str, user: UserOut = Depends(get_current_user)):
    """Mark a topic as completed and return the updated study plan."""
    return await complete_topic(user.id, topic_id)
