from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base

from sqlalchemy import event
from geoalchemy2.types import Geometry

from app.core.config import settings

# Create async engine for FastAPI database operations
engine = create_async_engine(
    settings.DATABASE_ASYNC_URL,
    pool_pre_ping=True,
    echo=False,  # Set to True for debugging SQL queries
)

# Register mock functions for SpatiaLite on SQLite (needed when using standard SQLite)
if "sqlite" in settings.DATABASE_ASYNC_URL:
    @event.listens_for(engine.sync_engine, "connect")
    def register_sqlite_functions(dbapi_connection, connection_record):
        for func_name in ["GeomFromEWKT", "AsEWKB", "AsText", "ST_AsText", "ST_GeomFromText"]:
            dbapi_connection.create_function(func_name, -1, lambda *args: args[0] if args else None)

    # Override geoalchemy2 Geometry result_processor to allow plain string parsing in SQLite
    original_result_processor = Geometry.result_processor

    def new_result_processor(self, dialect, coltype):
        original_process = original_result_processor(self, dialect, coltype)
        def process(value):
            if value is None:
                return None
            if isinstance(value, str) and (value.startswith("SRID=") or value.startswith("POINT")):
                return value
            try:
                return original_process(value)
            except Exception:
                return value
        return process

    Geometry.result_processor = new_result_processor

# Async session factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

# Declarative base class for SQLAlchemy models
Base = declarative_base()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency for providing db sessions to endpoints/handlers.

    Ensures proper cleanup and closing of sessions after requests.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
