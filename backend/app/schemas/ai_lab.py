from pydantic import BaseModel, Field
from typing import List, Optional


class KnowledgeQuery(BaseModel):
    query: str = Field(min_length=3, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=10)


class EvidenceQuestion(BaseModel):
    id: str
    subject: str
    topic: str
    difficulty: str
    question_text: str
    relevance: float


class KnowledgeAnswer(BaseModel):
    query: str
    predicted_subject: str
    subject_confidence: float
    study_guidance: str
    evidence: List[EvidenceQuestion]
    retrieval_engine: str


class AIStatus(BaseModel):
    classifier_available: bool
    classifier_accuracy: Optional[float] = None
    question_count: int
    retrieval_engine: str
