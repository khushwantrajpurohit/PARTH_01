from pydantic import BaseModel
from typing import List, Optional


class RoadmapTopic(BaseModel):
    id: str
    title: str
    subject: str
    estimated_minutes: int
    completed: bool = False


class RoadmapDay(BaseModel):
    date: str
    day_number: int
    topics: List[RoadmapTopic]
    status: str = "pending"


class TodayTopic(BaseModel):
    id: str
    title: str
    subject: str
    estimated_minutes: int
    completed: bool
    type: str


class TodayPlan(BaseModel):
    date: str
    topics: List[TodayTopic]
    total_study_time: int
    completed: bool = False


class RoadmapResponse(BaseModel):
    days: List[RoadmapDay]


class TodayPlanResponse(BaseModel):
    plan: TodayPlan
