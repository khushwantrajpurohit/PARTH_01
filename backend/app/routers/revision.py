from fastapi import APIRouter, Depends
from app.schemas.auth import UserOut
from app.dependencies import get_current_user
from app.services.revision import get_due_items, review_item

router = APIRouter(prefix="/revision", tags=["revision"])


@router.get("/due")
async def due_items(user: UserOut = Depends(get_current_user)):
    """Retrieve a list of items due for revision based on the spaced repetition schedule."""
    return get_due_items(user.id)


@router.post("/{item_id}/review")
async def review(item_id: str, user: UserOut = Depends(get_current_user)):
    """Mark a revision item as reviewed and return the updated review schedule."""
    return await review_item(user.id, item_id)
