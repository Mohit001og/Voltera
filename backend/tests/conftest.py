import asyncio
from typing import AsyncGenerator, Generator
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

# Patch SQLAlchemy UUID type to support string parameters in SQLite tests
from sqlalchemy.sql.sqltypes import UUID
import uuid
original_bind_processor = UUID.bind_processor

def new_bind_processor(self, dialect):
    original_process = original_bind_processor(self, dialect)
    def process(value):
        if value is None:
            return None
        if isinstance(value, str):
            try:
                value = uuid.UUID(value)
            except ValueError:
                pass
        return original_process(value)
    return process

UUID.bind_processor = new_bind_processor

from app.main import app
from app.api.v1.endpoints.auth import get_verification_token_factory
from app.core.config import settings
from app.core.database import get_db, Base

# SQLite in-memory test database for fast, isolated test runs
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

# Create async engine for test SQLite database
engine = create_async_engine(TEST_DATABASE_URL, echo=False)
TestingSessionLocal = async_sessionmaker(
    bind=engine,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

from sqlalchemy import event

# Register mock functions for SpatiaLite on SQLite
@event.listens_for(engine.sync_engine, "connect")
def register_sqlite_functions(dbapi_connection, connection_record):
    for func_name in ["GeomFromEWKT", "AsEWKB", "AsText", "ST_AsText", "ST_GeomFromText"]:
        dbapi_connection.create_function(func_name, 1, lambda x: x)


# Override geoalchemy2 Geometry result_processor to allow plain string parsing in SQLite tests
from geoalchemy2.types import Geometry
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


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    """Create an instance of the default event loop for each test case."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


import pytest_asyncio


@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_test_db() -> AsyncGenerator[None, None]:
    """Initializes the test SQLite database, creating all schemas."""
    # Disabling GeoAlchemy2 DDL event listeners for SQLite test database
    from sqlalchemy.schema import Table
    from app.repositories import models  # load models to trigger listener registration
    
    # Remove geoalchemy2 listeners that try to run SpatiaLite queries on tables creation/deletion
    for event_name in ["after_create", "before_drop", "after_drop"]:
        dp = getattr(Table.dispatch, event_name)
        for key, listeners in list(dp._clslevel.items()):
            for listener in list(listeners):
                if "geoalchemy2" in str(getattr(listener, "__module__", "")):
                    event.remove(key, event_name, listener)

    async with engine.begin() as conn:
        # Create all tables in memory (SQLite ignores dialect-specific PostGIS tags)
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    """Provides a clean, transactional database session for each test case."""
    async with TestingSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


@pytest_asyncio.fixture(autouse=True)
async def override_db_dependency(db_session: AsyncSession) -> AsyncGenerator[None, None]:
    """Overrides the FastAPI database provider with the test session."""
    async def _override_get_db() -> AsyncSession:
        return db_session

    app.dependency_overrides[get_db] = _override_get_db
    app.dependency_overrides[get_verification_token_factory] = lambda: (lambda: "test-verification-token")
    settings.BOOTSTRAP_SQLITE_ON_STARTUP = False
    yield
    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_verification_token_factory, None)
    settings.BOOTSTRAP_SQLITE_ON_STARTUP = True
@pytest_asyncio.fixture(autouse=True)
async def clean_database_after_test() -> AsyncGenerator[None, None]:
    """Ensures each test starts with a clean database by truncating all tables afterwards."""
    yield
    async with engine.begin() as conn:
        for table in reversed(Base.metadata.sorted_tables):
            await conn.execute(table.delete())


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    """Provides a TestClient wrapper around the FastAPI application."""
    with TestClient(app) as test_client:
        yield test_client
