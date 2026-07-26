from fastapi import APIRouter, Depends
from app.schemas.quiz import QuizGenerateRequest, Quiz, QuizSubmitRequest, QuizResult
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.quiz import generate_quiz, get_quiz, submit_quiz

router = APIRouter(prefix="/quiz", tags=["quiz"])


@router.post("/generate", response_model=Quiz)
async def generate(data: QuizGenerateRequest, user: UserOut = Depends(get_current_user)):
    """Generate a quiz on a given topic with a specified number of questions and difficulty."""
    return await generate_quiz(user.id, data)

@router.get("/{quiz_id}", response_model=Quiz)
async def get_generated_quiz(quiz_id: str, user: UserOut = Depends(get_current_user)):
    return await get_quiz(user.id, quiz_id)

@router.post("/{quiz_id}/submit", response_model=QuizResult)
async def submit(quiz_id: str, data: QuizSubmitRequest, user: UserOut = Depends(get_current_user)):
    """Submit quiz answers and receive scored results with per-question feedback."""
    return await submit_quiz(user.id, quiz_id, data)
