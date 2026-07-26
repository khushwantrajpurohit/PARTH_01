from pydantic import BaseModel
from typing import List


class WeakTopic(BaseModel):
    topic: str
    score: float


class ScoreTrend(BaseModel):
    date: str
    score: float


class SubjectBreakdown(BaseModel):
    subject: str
    percentage: float
    hours: float


class StreakHistory(BaseModel):
    date: str
    completed: bool


class ProgressSummary(BaseModel):
    total_study_hours: float
    total_quizzes_taken: int
    average_quiz_score: float
    current_streak: int
    longest_streak: int
    weak_topics: List[WeakTopic]
    score_trend: List[ScoreTrend]
    subject_breakdown: List[SubjectBreakdown]
    streak_history: List[StreakHistory]


class ExamSummary(BaseModel):
    exam: str
    exam_date: str
    days_remaining: int
    total_study_hours: float
    topics_covered: int
    total_topics: int
    coverage_percentage: float
    average_quiz_score: float
    readiness_score: float
    weak_areas: List[str]
    strong_areas: List[str]
    recommendations: List[str]


class DashboardResponse(BaseModel):
    message: str
    stats: dict
