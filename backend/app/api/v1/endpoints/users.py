from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.security import get_password_hash
from app.api.v1.schemas import UserUpdate, UserResponse
from app.repositories.models import UserModel

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_user_me(
    current_user: UserModel = Depends(get_current_active_user),
) -> Any:
    """Retrieve the current logged-in user profile details."""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_user_me(
    user_in: UserUpdate,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Update profile settings for the currently authenticated user."""
    # If updating email, check for uniqueness conflicts
    if user_in.email is not None and user_in.email != current_user.email:
        from sqlalchemy.future import select
        result = await db.execute(select(UserModel).where(UserModel.email == user_in.email))
        existing_user = result.scalars().first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use"
            )
        current_user.email = user_in.email

    if user_in.first_name is not None:
        current_user.first_name = user_in.first_name
        
    if user_in.last_name is not None:
        current_user.last_name = user_in.last_name

    if user_in.password is not None:
        current_user.hashed_password = get_password_hash(user_in.password)

    await db.commit()
    await db.refresh(current_user)
    return current_user
