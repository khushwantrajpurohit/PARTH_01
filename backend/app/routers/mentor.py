from fastapi import APIRouter, Depends
from app.schemas.mentor import MentorChatRequest, MentorChatResponse
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.mentor import chat_with_mentor

router = APIRouter(prefix="/mentor", tags=["mentor"])


@router.post("/chat", response_model=MentorChatResponse)
async def chat(data: MentorChatRequest, user: UserOut = Depends(get_current_user)):
    """Send a message to the AI mentor and receive a contextual response."""
    return await chat_with_mentor(user.id, data)
