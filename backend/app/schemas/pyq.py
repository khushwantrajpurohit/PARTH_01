from pydantic import BaseModel
from typing import List, Optional


class PYQTopicSummary(BaseModel):
    subject: str
    topic: str
    question_count: int


class PYQQuestionOut(BaseModel):
    id: str
    subject: str
    topic: str
    difficulty: str
    question_text: str
    # No `answer` field here on purpose -- the dataset has no answer key, so
    # this is served as self-assessed practice, not auto-graded. See
    # PYQAttemptRequest below.


class PYQTopicQuestionsResponse(BaseModel):
    topic: str
    questions: List[PYQQuestionOut]


class PYQAttemptRequest(BaseModel):
    self_marked_correct: bool


class PYQAttemptResponse(BaseModel):
    success: bool
    updated_mastery: Optional[float] = None
