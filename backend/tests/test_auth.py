import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.security import verify_password, hash_refresh_token, hash_token
from app.repositories.models import UserModel, RefreshTokenModel, SecurityTokenModel

# Use standard pytest-asyncio marker for async database checks in tests
pytestmark = pytest.mark.asyncio


async def test_register_user(client: TestClient, db_session: AsyncSession) -> None:
    """Test user registration hashes password, creates a record, and returns profile."""
    email = "newuser@voltera.com"
    payload = {
        "email": email,
        "password": "strongpassword123",
        "first_name": "Elon",
        "last_name": "Musk",
        "role": "DRIVER"
    }
    
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == email
    assert data["role"] == "DRIVER"
    assert data["is_verified"] is False
    assert "id" in data

    # Verify password was hashed and saved in DB
    result = await db_session.execute(select(UserModel).where(UserModel.email == email))
    db_user = result.scalars().first()
    assert db_user is not None
    assert db_user.first_name == "Elon"
    assert verify_password("strongpassword123", db_user.hashed_password) is True


async def test_register_duplicate_email(client: TestClient) -> None:
    """Test registering a duplicate email returns HTTP 400 error."""
    payload = {
        "email": "duplicate@voltera.com",
        "password": "strongpassword123",
        "first_name": "Duplicate",
        "last_name": "User",
        "role": "DRIVER"
    }
    
    # First creation
    res1 = client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201
    
    # Second creation (duplicate email)
    res2 = client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 400
    assert res2.json()["detail"] == "The user with this email already exists in the system."


async def test_login_success(client: TestClient) -> None:
    """Test successful login returns access and refresh tokens."""
    email = "login_success@voltera.com"
    # Register user
    client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword",
        "first_name": "Login",
        "last_name": "User"
    })
    
    # Login
    response = client.post("/api/v1/auth/login", data={
        "username": email,
        "password": "testpassword"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


async def test_login_incorrect_password(client: TestClient) -> None:
    """Test login with incorrect password returns HTTP 400 error."""
    email = "wrongpass@voltera.com"
    client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword"
    })
    
    # Login with wrong password
    response = client.post("/api/v1/auth/login", data={
        "username": email,
        "password": "wrongpassword"
    })
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"


async def test_token_refresh(client: TestClient, db_session: AsyncSession) -> None:
    """Test refreshing an access token using a valid refresh token."""
    email = "refresh@voltera.com"
    client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword"
    })
    
    login_res = client.post("/api/v1/auth/login", data={
        "username": email,
        "password": "testpassword"
    })
    tokens = login_res.json()
    refresh_token = tokens["refresh_token"]
    
    # Verify token exists in database
    result = await db_session.execute(
        select(RefreshTokenModel).where(RefreshTokenModel.token == hash_refresh_token(refresh_token))
    )
    db_token = result.scalars().first()
    assert db_token is not None
    assert db_token.is_revoked is False
    
    # Refresh
    refresh_res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert refresh_res.status_code == 200
    new_tokens = refresh_res.json()
    assert "access_token" in new_tokens
    assert "refresh_token" in new_tokens
    
    # Verify old token is now revoked
    await db_session.refresh(db_token)
    assert db_token.is_revoked is True


async def test_email_verification(client: TestClient, db_session: AsyncSession) -> None:
    """Test email verification succeeds only with the issued token."""
    email = "verify_me@voltera.com"
    reg_res = client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword"
    })
    user_id = reg_res.json()["id"]
    
    token_result = await db_session.execute(
        select(SecurityTokenModel).where(SecurityTokenModel.user_id == user_id)
    )
    security_token = token_result.scalars().first()
    assert security_token is not None
    issued_token = "test-verification-token"
    assert security_token.token_hash == hash_token(issued_token)

    verify_res = client.post(f"/api/v1/auth/verify-email?token={issued_token}")
    assert verify_res.status_code == 200
    assert verify_res.json()["detail"] == "Email verification successful"
    
    # Check DB
    result = await db_session.execute(select(UserModel).where(UserModel.id == user_id))
    db_user = result.scalars().first()
    assert db_user.is_verified is True


async def test_email_verification_rejects_wrong_token(client: TestClient) -> None:
    email = "verify_wrong_token@voltera.com"
    reg_res = client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword"
    })
    assert reg_res.status_code == 201

    verify_res = client.post("/api/v1/auth/verify-email?token=incorrect-token")
    assert verify_res.status_code == 400
    assert verify_res.json()["detail"] == "Invalid or expired verification token"
