from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

router = APIRouter()


@router.get("", response_model=dict)
async def check_health(db: AsyncSession = Depends(get_db)) -> Any:
    """Check the health status of the application and database connectivity.

    Assumes PostGIS/PostgreSQL is healthy if connection succeeds and queries run.
    """
    try:
        # Check database connection
        await db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "healthy",
        "services": {
            "database": db_status,
            "api": "healthy"
        }
    }
