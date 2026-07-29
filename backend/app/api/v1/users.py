from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_password_hash
from app.api.deps import get_current_active_user
from app.models.user import User
from app.schemas.user import UserUpdate, UserResponse

router = APIRouter()


@router.patch("/profile", response_model=UserResponse)
async def update_user_profile(
    update_data: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user profile info, preferences, or password."""
    if update_data.full_name is not None:
        current_user.full_name = update_data.full_name
    if update_data.password is not None:
        current_user.hashed_password = get_password_hash(update_data.password)
    if update_data.preferences is not None:
        merged_prefs = dict(current_user.preferences)
        merged_prefs.update(update_data.preferences)
        current_user.preferences = merged_prefs

    await db.commit()
    await db.refresh(current_user)
    return current_user
