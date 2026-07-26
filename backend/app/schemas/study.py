from pydantic import BaseModel
from typing import List, Optional


class StudyTopicSummary(BaseModel):
    subject: str
    topic: str
    weightage: float
    mastery: Optional[float] = None


class RelatedQuestion(BaseModel):
    id: str
    question_text: str
    difficulty: str


class StudyTopicDetail(BaseModel):
    subject: str
    topic: str
    weightage: float
    mastery: Optional[float] = None
    explanation: Optional[str] = None  # LLM-generated, only if a provider is configured
    related_questions: List[RelatedQuestion] = []
