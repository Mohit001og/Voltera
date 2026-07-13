from typing import List
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.repositories.models import UserModel

# OAuth2 scheme definition
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)


async def get_current_user(
    db: AsyncSession = Depends(get_db), token: str = Depends(oauth2_scheme)
) -> UserModel:
    """FastAPI dependency to extract and validate the JWT from the Authorization header.

    Queries the database to return the active UserModel instance.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_token(token)
    if payload is None:
        raise credentials_exception
        
    user_id_str: str = payload.get("sub", "")
    token_type: str = payload.get("type", "")
    
    if not user_id_str or token_type != "access":
        raise credentials_exception
        
    import uuid
    try:
        user_id_uuid = uuid.UUID(user_id_str)
    except ValueError:
        raise credentials_exception

    # Query database for user
    result = await db.execute(select(UserModel).where(UserModel.id == user_id_uuid))
    user = result.scalars().first()
    
    if user is None:
        raise credentials_exception
        
    return user


async def get_current_active_user(
    current_user: UserModel = Depends(get_current_user),
) -> UserModel:
    """Verifies that the authenticated user's account is active."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive.",
        )
    return current_user


class RoleChecker:
    """Custom callable dependency class to perform Role-Based Access Control (RBAC).

    Example: Depends(RoleChecker(["ADMIN", "OPERATOR"]))
    """
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(
        self, current_user: UserModel = Depends(get_current_active_user)
    ) -> UserModel:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this resource.",
            )
        return current_user
