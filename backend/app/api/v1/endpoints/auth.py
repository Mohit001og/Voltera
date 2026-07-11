from datetime import datetime, timedelta, timezone
import uuid
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    decode_token,
    REFRESH_TOKEN_EXPIRE_DAYS,
)
from app.api.v1.schemas import Token, TokenRefreshRequest, UserCreate, UserResponse
from app.repositories.models import UserModel, RefreshTokenModel

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_in: UserCreate, db: AsyncSession = Depends(get_db)
) -> Any:
    """Register a new user, hash the password, and print mock verification link."""
    # Check if user already exists
    result = await db.execute(select(UserModel).where(UserModel.email == user_in.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system.",
        )
        
    # Map role Enum value safely
    db_user = UserModel(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        first_name=user_in.first_name,
        last_name=user_in.last_name,
        role=user_in.role.upper() if user_in.role else "DRIVER",
        is_active=True,
        is_verified=False,
    )
    db.add(db_user)
    await db.flush() # populate ID field
    
    # Print mock email verification placeholder as required
    try:
        mock_token = f"verify_{db_user.id}_{int(datetime.utcnow().timestamp())}"
        print(f"\n[EMAIL SYSTEM PLACEHOLDER] Verification mail sent to {db_user.email}!")
        print(f"[EMAIL SYSTEM PLACEHOLDER] Link: http://localhost:8000/api/v1/auth/verify-email?token={mock_token}\n")
    except Exception as e:
        import logging
        logging.getLogger("voltera.backend.auth").error(
            f"Failed to generate/display mock email verification parameters: {e}"
        )
    
    await db.commit()
    await db.refresh(db_user)
    return db_user


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)
) -> Any:
    """OAuth2 password flow. Validates credentials and returns JWT access + refresh tokens."""
    result = await db.execute(select(UserModel).where(UserModel.email == form_data.username))
    user = result.scalars().first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
        
    # Generate tokens
    access_token = create_access_token(subject=user.id, role=user.role)
    refresh_token = create_refresh_token(subject=user.id)
    
    # Store refresh token in database for revocation capability
    expires_at = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db_refresh_token = RefreshTokenModel(
        user_id=user.id,
        token=refresh_token,
        expires_at=expires_at,
        is_revoked=False
    )
    db.add(db_refresh_token)
    await db.commit()
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_in: TokenRefreshRequest, db: AsyncSession = Depends(get_db)
) -> Any:
    """Uses a valid refresh token to generate a new access token."""
    token = refresh_in.refresh_token
    payload = decode_token(token)
    
    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
        
    user_id_str = payload.get("sub", "")
    
    # Query token database to verify it is not revoked/expired
    result = await db.execute(
        select(RefreshTokenModel).where(
            RefreshTokenModel.token == token,
            RefreshTokenModel.is_revoked == False
        )
    )
    db_token = result.scalars().first()
    
    if not db_token or db_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Expired or revoked refresh token"
        )
        
    # Fetch user details
    import uuid
    try:
        user_id_uuid = uuid.UUID(user_id_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID in token"
        )
    user_result = await db.execute(select(UserModel).where(UserModel.id == user_id_uuid))
    user = user_result.scalars().first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is inactive or deleted"
        )
        
    # Generate new pair of tokens
    new_access_token = create_access_token(subject=user.id, role=user.role)
    new_refresh_token = create_refresh_token(subject=user.id)
    
    # Revoke old token and store new one
    db_token.is_revoked = True
    
    new_expires_at = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db_new_refresh = RefreshTokenModel(
        user_id=user.id,
        token=new_refresh_token,
        expires_at=new_expires_at,
        is_revoked=False
    )
    db.add(db_new_refresh)
    await db.commit()
    
    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(
    refresh_in: TokenRefreshRequest, db: AsyncSession = Depends(get_db)
) -> Any:
    """Revokes the provided refresh token in the database to end the session."""
    token = refresh_in.refresh_token
    result = await db.execute(select(RefreshTokenModel).where(RefreshTokenModel.token == token))
    db_token = result.scalars().first()
    
    if db_token:
        db_token.is_revoked = True
        await db.commit()
        
    return {"detail": "Successfully logged out"}


@router.post("/verify-email", status_code=status.HTTP_200_OK)
async def verify_email(
    token: str, db: AsyncSession = Depends(get_db)
) -> Any:
    """Verification placeholder. Checks the mock verification token layout to flag is_verified."""
    if not token.startswith("verify_"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification token format"
        )
        
    try:
        parts = token.split("_")
        user_id_str = parts[1]
    except IndexError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Malformed verification token"
        )
        
    try:
        user_id_uuid = uuid.UUID(user_id_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Malformed user ID in verification token"
        )
        
    result = await db.execute(select(UserModel).where(UserModel.id == user_id_uuid))
    user = result.scalars().first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    if user.is_verified:
        return {"detail": "Email already verified"}
        
    user.is_verified = True
    await db.commit()
    return {"detail": "Email verification successful"}
