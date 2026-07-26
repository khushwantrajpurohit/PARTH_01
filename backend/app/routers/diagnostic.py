from fastapi import APIRouter, Depends
from app.schemas.diagnostic import DiagnosticQuestionsResponse, DiagnosticSubmitRequest, DiagnosticResult
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.diagnostic import create_diagnostic_questions as get_diagnostic_questions, submit_diagnostic

router = APIRouter(prefix="/diagnostic", tags=["diagnostic"])


@router.get("/questions", response_model=DiagnosticQuestionsResponse)
async def get_questions(user: UserOut = Depends(get_current_user)):
    """Retrieve diagnostic test questions for initial assessment."""
    return get_diagnostic_questions()


@router.post("/submit", response_model=DiagnosticResult)
async def submit(data: DiagnosticSubmitRequest, user: UserOut = Depends(get_current_user)):
    """Submit diagnostic test answers and receive scored results with subject breakdown."""
    return await submit_diagnostic(user.id, data.answers)
