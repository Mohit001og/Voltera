from typing import Any, List, Union
import socket
from urllib.parse import urlparse
from pydantic import AnyHttpUrl, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Voltera EV Charging Intelligence Platform"
    ENVIRONMENT: str = "development"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "supersecretkeyreplaceinproduction1234567890123"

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
    DATABASE_SYNC_URL: str = "postgresql://postgres:postgrespassword_change_me@db:5432/voltera"
    DATABASE_ASYNC_URL: str = "postgresql+asyncpg://postgres:postgrespassword_change_me@db:5432/voltera"

    @model_validator(mode="after")
    def validate_database_urls(self) -> "Settings":
        def is_host_resolvable(url: str) -> bool:
            try:
                parsed = urlparse(url)
                hostname = parsed.hostname
                if not hostname:
                    return False
                if hostname in ("localhost", "127.0.0.1"):
                    return True
                # Resolve host
                socket.getaddrinfo(hostname, parsed.port or 5432, proto=socket.IPPROTO_TCP)
                return True
            except Exception:
                return False

        if not is_host_resolvable(self.DATABASE_ASYNC_URL):
            # Check if local postgres is running on 127.0.0.1
            local_postgres_running = False
            try:
                s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                s.settimeout(0.2)
                s.connect(("127.0.0.1", 5432))
                s.close()
                local_postgres_running = True
            except Exception:
                pass

            if local_postgres_running:
                self.DATABASE_SYNC_URL = self.DATABASE_SYNC_URL.replace("@db:", "@127.0.0.1:")
                self.DATABASE_ASYNC_URL = self.DATABASE_ASYNC_URL.replace("@db:", "@127.0.0.1:")
            else:
                self.DATABASE_SYNC_URL = "sqlite:///voltera.db"
                self.DATABASE_ASYNC_URL = "sqlite+aiosqlite:///voltera.db"

        return self

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

