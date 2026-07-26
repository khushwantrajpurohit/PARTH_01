from pydantic import BaseModel
from typing import List, Optional


class GateTestQuestion(BaseModel):
    id: str
    question_text: str
    options: List[str]
    topic: str
    subject: str
    difficulty: str


class GateTestGenerateRequest(BaseModel):
    num_questions: int = 25
    easy_percent: int = 30
    medium_percent: int = 40
    hard_percent: int = 30
    subjects: Optional[List[str]] = None


class GateTestGenerateResponse(BaseModel):
    test_id: str
    questions: List[GateTestQuestion]
    total_questions: int
    difficulty_breakdown: dict


class GateTestAnswer(BaseModel):
    question_id: str
    selected_option: int


class GateTestSubmitRequest(BaseModel):
    test_id: str
    answers: List[GateTestAnswer]


class GateTestResultQuestion(BaseModel):
    question_id: str
    question_text: str
    options: List[str]
    correct_option: int
    selected_option: int
    is_correct: bool
    topic: str
    subject: str
    difficulty: str
    explanation: Optional[str] = None


class GateTestSubmitResponse(BaseModel):
    test_id: str
    score: int
    total: int
    percentage: float
    correct_count: int
    incorrect_count: int
    unanswered_count: int
    subject_breakdown: dict
    difficulty_breakdown: dict
    questions: List[GateTestResultQuestion]
