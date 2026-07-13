from datetime import datetime, timedelta, timezone
import logging
import uuid
from typing import Any, Callable
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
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
    hash_refresh_token,
    create_one_time_token,
    hash_token,
    REFRESH_TOKEN_EXPIRE_DAYS,
)
from app.api.v1.schemas import Token, TokenRefreshRequest, UserCreate, UserResponse, SecurityTokenResponse
from app.repositories.models import UserModel, RefreshTokenModel, SecurityTokenModel, VehicleModel
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger("voltera.backend.auth")

_failed_login_attempts: dict[str, list[datetime]] = {}


def _verification_token_factory() -> str:
    return create_one_time_token()


def get_verification_token_factory() -> Callable[[], str]:
    return _verification_token_factory


def _normalize_refresh(refresh_token: str) -> str:
    return hash_refresh_token(refresh_token)


def _client_ip(request: Request | None) -> str:
    if request is None:
        return "unknown"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _register_failed_attempt(key: str) -> None:
    now = datetime.now(timezone.utc)
    attempts = [ts for ts in _failed_login_attempts.get(key, []) if ts > now - timedelta(minutes=settings.AUTH_LOCKOUT_MINUTES)]
    attempts.append(now)
    _failed_login_attempts[key] = attempts


def _is_locked_out(key: str) -> bool:
    now = datetime.now(timezone.utc)
    attempts = [ts for ts in _failed_login_attempts.get(key, []) if ts > now - timedelta(minutes=settings.AUTH_LOCKOUT_MINUTES)]
    _failed_login_attempts[key] = attempts
    return len(attempts) >= settings.AUTH_MAX_FAILED_ATTEMPTS


async def _issue_security_token(
    db: AsyncSession,
    user_id: uuid.UUID,
    token_type: str,
    expires_in_minutes: int,
    metadata: dict[str, Any] | None = None,
    token_factory: Callable[[], str] = get_verification_token_factory,
) -> str:
    token = token_factory()
    db.add(
        SecurityTokenModel(
            user_id=user_id,
            token_hash=hash_token(token),
            token_type=token_type,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=expires_in_minutes),
            token_metadata=metadata,
        )
    )
    await db.flush()
    return token


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_in: UserCreate,
    request: Request,
    token_factory: Callable[[], str] = Depends(get_verification_token_factory),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Register a new user and create a one-time verification token."""
    # Check if user already exists
    result = await db.execute(select(UserModel).where(UserModel.email == user_in.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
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

    # Seed a starter EV profile so brand-new accounts have a real vehicle
    # to inspect and edit inside the Garage experience.
    db.add(
        VehicleModel(
            user_id=db_user.id,
            make="Tata Nexon EV",
            model="Max",
            year=2024,
            battery_capacity_kwh=40.5,
            max_charge_power_kw=50.0,
            connector_type="CCS2",
            vin=None,
            license_plate=None,
        )
    )

    verification_token = await _issue_security_token(
        db,
        db_user.id,
        "EMAIL_VERIFICATION",
        expires_in_minutes=60 * 24,
        metadata={"email": db_user.email, "source_ip": _client_ip(request)},
        token_factory=token_factory,
    )
    logger.info("Issued email verification token", extra={"user_id": str(db_user.id), "request_id": getattr(request.state, "request_id", None)})
    
    await db.commit()
    await db.refresh(db_user)
    return db_user


@router.post("/login", response_model=Token)
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """OAuth2 password flow. Validates credentials and returns JWT access + refresh tokens."""
    ip = _client_ip(request)
    if _is_locked_out(ip):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many failed login attempts. Please wait and try again.")

    result = await db.execute(select(UserModel).where(UserModel.email == form_data.username))
    user = result.scalars().first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        _register_failed_attempt(ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive.",
        )
        
    # Generate tokens
    access_token = create_access_token(subject=user.id, role=user.role)
    refresh_token = create_refresh_token(subject=user.id)
    
    # Store refresh token in database for revocation capability
    expires_at = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db_refresh_token = RefreshTokenModel(
        user_id=user.id,
        token=_normalize_refresh(refresh_token),
        expires_at=expires_at,
        is_revoked=False,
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
            RefreshTokenModel.token == _normalize_refresh(token),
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
        token=_normalize_refresh(new_refresh_token),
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
    result = await db.execute(select(RefreshTokenModel).where(RefreshTokenModel.token == _normalize_refresh(token)))
    db_token = result.scalars().first()
    
    if db_token:
        db_token.is_revoked = True
        await db.commit()
        
    return {"detail": "Successfully logged out"}


@router.post("/verify-email", response_model=SecurityTokenResponse, status_code=status.HTTP_200_OK)
async def verify_email(token: str, db: AsyncSession = Depends(get_db)) -> Any:
    token_hash = hash_token(token)
    result = await db.execute(
        select(SecurityTokenModel).where(
            SecurityTokenModel.token_hash == token_hash,
            SecurityTokenModel.token_type == "EMAIL_VERIFICATION",
            SecurityTokenModel.consumed_at.is_(None),
        )
    )
    db_token = result.scalars().first()
    if not db_token or db_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired verification token")

    user_result = await db.execute(select(UserModel).where(UserModel.id == db_token.user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    user.is_verified = True
    db_token.consumed_at = datetime.now(timezone.utc)
    await db.commit()
    return {"detail": "Email verification successful"}


@router.post("/password-reset/request", response_model=SecurityTokenResponse)
async def request_password_reset(email: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(UserModel).where(UserModel.email == email))
    user = result.scalars().first()
    if not user:
        return {"detail": "If the account exists, a reset link has been generated."}
    token = await _issue_security_token(db, user.id, "PASSWORD_RESET", expires_in_minutes=30, metadata={"email": email})
    await db.commit()
    return {
        "detail": "If the account exists, a reset link has been generated.",
        "token": None,
    }


@router.post("/password-reset/confirm", response_model=SecurityTokenResponse)
async def confirm_password_reset(token: str, new_password: str, db: AsyncSession = Depends(get_db)) -> Any:
    token_hash = hash_token(token)
    result = await db.execute(
        select(SecurityTokenModel).where(
            SecurityTokenModel.token_hash == token_hash,
            SecurityTokenModel.token_type == "PASSWORD_RESET",
            SecurityTokenModel.consumed_at.is_(None),
        )
    )
    db_token = result.scalars().first()
    if not db_token or db_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired password reset token")

    user_result = await db.execute(select(UserModel).where(UserModel.id == db_token.user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    user.hashed_password = get_password_hash(new_password)
    db_token.consumed_at = datetime.now(timezone.utc)
    await db.commit()
    return {"detail": "Password reset successful"}
