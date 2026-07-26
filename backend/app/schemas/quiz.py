from pydantic import BaseModel
from typing import List, Optional


class QuizQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    correct_answer: Optional[int] = None
    explanation: Optional[str] = None
    topic: str
    difficulty: str = "medium"


class Quiz(BaseModel):
    id: str
    title: str
    topic_id: str
    questions: List[QuizQuestion]
    time_limit_minutes: int


class QuizSubmitRequest(BaseModel):
    answers: List[dict]


class AnswerDetail(BaseModel):
    question_id: str
    user_answer: int
    correct_answer: int
    is_correct: bool


class TopicBreakdown(BaseModel):
    topic: str
    score: int
    total: int


class QuizResult(BaseModel):
    quiz_id: str
    score: int
    total: int
    percentage: float
    questions: List[QuizQuestion]
    answers: List[AnswerDetail]
    topic_breakdown: List[TopicBreakdown]


class QuizGenerateRequest(BaseModel):
    topic: str
    subject: str
    num_questions: int = 5
    difficulty: str = "medium"
