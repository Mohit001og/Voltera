import os
import secrets
from typing import List, Union
from pydantic import AnyHttpUrl, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Voltera EV Charging Intelligence Platform"
    ENVIRONMENT: str = "development"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = ""
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    JWT_ALGORITHM: str = "HS256"
    REFRESH_TOKEN_COOKIE_NAME: str = "voltera_refresh_token"
    ACCESS_TOKEN_COOKIE_NAME: str = "voltera_access_token"
    CSRF_COOKIE_NAME: str = "voltera_csrf_token"
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: str = "lax"
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 60
    AUTH_MAX_FAILED_ATTEMPTS: int = 5
    AUTH_LOCKOUT_MINUTES: int = 15
    ENABLE_RATE_LIMITING: bool = True
    ENABLE_DEV_TOKEN_OUTPUT: bool = False
    TRUSTED_PROXY_HEADERS: bool = False
    BOOTSTRAP_SQLITE_ON_STARTUP: bool = True

    # CORS Configuration
    # Accepts JSON-serialized list of strings or actual Python list via pydantic parsing
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> Union[List[str], str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            import json
            if isinstance(v, str):
                return json.loads(v)
            return v
        raise ValueError(v)

    # Database Configuration
    DATABASE_SYNC_URL: str = "sqlite:///voltera.db"
    DATABASE_ASYNC_URL: str = "sqlite+aiosqlite:///voltera.db"

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def normalize_security(self) -> "Settings":
        if self.ENVIRONMENT.lower() in {"production", "staging"}:
            self.COOKIE_SECURE = True
            self.COOKIE_SAMESITE = "strict"
        if not os.getenv("SECRET_KEY"):
            if self.ENVIRONMENT.lower() == "development":
                # Development fallback only; production must override via env.
                self.SECRET_KEY = secrets.token_urlsafe(48)
            else:
                raise ValueError("SECRET_KEY must be set in non-development environments")
        if self.ENVIRONMENT.lower() in {"production", "staging"} and "sqlite" in self.DATABASE_ASYNC_URL:
            raise ValueError("SQLite is not allowed in production or staging")
        if self.ENVIRONMENT.lower() in {"production", "staging"}:
            self.ENABLE_DEV_TOKEN_OUTPUT = False
        return self


settings = Settings()

