from fastapi import APIRouter, Depends
from app.schemas.progress import DashboardResponse
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.progress import get_dashboard_stats as get_dashboard_data

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
async def dashboard(user: UserOut = Depends(get_current_user)):
    """Retrieve dashboard overview with key statistics and progress indicators."""
    return await get_dashboard_data(user.id)
