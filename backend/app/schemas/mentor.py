from pydantic import BaseModel
from typing import List, Optional


class ChatMessage(BaseModel):
    role: str
    content: str


class MentorChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None


class MentorChatResponse(BaseModel):
    reply: str
    conversation_id: str
