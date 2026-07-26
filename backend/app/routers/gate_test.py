from fastapi import APIRouter, HTTPException, Depends, status
from app.schemas.gate_test import (
    GateTestGenerateRequest, GateTestGenerateResponse,
    GateTestSubmitRequest, GateTestSubmitResponse,
)
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services import gate_test as gate_test_service

router = APIRouter(prefix="/gate-test", tags=["gate-test"])


@router.post("/generate", response_model=GateTestGenerateResponse)
async def generate_test(
    data: GateTestGenerateRequest,
    user: UserOut = Depends(get_current_user),
):
    result = gate_test_service.generate_test(
        num_questions=data.num_questions,
        easy_percent=data.easy_percent,
        medium_percent=data.medium_percent,
        hard_percent=data.hard_percent,
        subjects=data.subjects,
    )
    if not result["questions"]:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No questions available to generate test",
        )
    return result


@router.post("/submit", response_model=GateTestSubmitResponse)
async def submit_test(
    data: GateTestSubmitRequest,
    user: UserOut = Depends(get_current_user),
):
    result = gate_test_service.submit_test(
        test_id=data.test_id,
        answers=[a.dict() for a in data.answers],
    )
    if result["total"] == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found",
        )
    return result
