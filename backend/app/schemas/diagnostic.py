from pydantic import BaseModel
from typing import List


class DiagnosticQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    subject: str
    topic: str


class DiagnosticSubmitRequest(BaseModel):
    answers: List[dict]


class SubjectBreakdown(BaseModel):
    subject: str
    score: int
    total: int


class DiagnosticResult(BaseModel):
    score: int
    total: int
    percentage: float
    subject_breakdown: List[SubjectBreakdown]


class DiagnosticQuestionsResponse(BaseModel):
    questions: List[DiagnosticQuestion]
