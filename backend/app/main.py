from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import settings

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Scalable EV Charging Intelligence Platform Backend",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Apply CORS middleware config
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


import logging

# Setup structured logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("voltera.backend")


@app.on_event("startup")
async def on_startup():
    """Bootstrap schemas automatically on startup when falling back to SQLite."""
    from app.core.database import Base, engine
    if engine.url.drivername.startswith("sqlite"):
        logger.info("Local environment: bootstrapping SQLite tables and indices.")
        from sqlalchemy import event
        from sqlalchemy.schema import Table
        from app.repositories import models  # load models to trigger listener registration
        
        # Remove geoalchemy2 listeners that try to run SpatiaLite queries on tables creation
        for event_name in ["after_create", "before_drop", "after_drop"]:
            dp = getattr(Table.dispatch, event_name)
            for key, listeners in list(dp._clslevel.items()):
                for listener in list(listeners):
                    if "geoalchemy2" in str(getattr(listener, "__module__", "")):
                        event.remove(key, event_name, listener)

        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("SQLite database initialized successfully.")


# Global exception handler for uncaught exceptions
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception(f"Unhandled server error on request path: {request.url.path}")
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal server error occurred.",
            "error": str(exc),
            "path": request.url.path,
        },
    )


# Mount main API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)


# Simple root redirect or welcome message
@app.get("/", tags=["root"])
async def root() -> dict:
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API. Access documentation at /docs"
    }
