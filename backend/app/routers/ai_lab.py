from fastapi import APIRouter, Depends

from app.dependencies import get_current_user
from app.schemas.ai_lab import AIStatus, KnowledgeAnswer, KnowledgeQuery
from app.schemas.auth import UserOut
from app.services.ai_lab import answer_knowledge_query, get_ai_status

router = APIRouter(prefix="/ai", tags=["AI Knowledge Lab"])


@router.get("/status", response_model=AIStatus)
async def status(user: UserOut = Depends(get_current_user)):
    return await get_ai_status()


@router.post("/ask", response_model=KnowledgeAnswer)
async def ask(data: KnowledgeQuery, user: UserOut = Depends(get_current_user)):
    return await answer_knowledge_query(data.query, data.top_k)
