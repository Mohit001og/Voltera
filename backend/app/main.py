import logging
import uuid
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.router import api_router
from app.core.config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s %(message)s",
)
logger = logging.getLogger("voltera.backend")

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


def _request_id(request: Request) -> str:
    existing = request.headers.get("x-request-id")
    return existing or str(uuid.uuid4())


def _correlation_id(request: Request) -> str:
    existing = request.headers.get("x-correlation-id")
    return existing or getattr(request.state, "request_id", str(uuid.uuid4()))


def _error_payload(request: Request, status_code: int, message: str, code: str, detail: Any | None = None) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "message": message,
        "code": code,
        "request_id": getattr(request.state, "request_id", None),
    }
    if detail is not None:
        payload["detail"] = detail
    return payload


def _validation_fields(errors: list[dict[str, Any]]) -> list[dict[str, str]]:
    fields: list[dict[str, str]] = []
    for err in errors:
        loc = ".".join(str(p) for p in err.get("loc", []) if p != "body")
        fields.append({"field": loc or "body", "message": err.get("msg", "Invalid value")})
    return fields


def _detail_fields(detail: Any | None) -> list[dict[str, str]] | None:
    if isinstance(detail, dict):
        fields = detail.get("fields")
        if isinstance(fields, list):
            return fields
    return None


@app.middleware("http")
async def request_context_middleware(request: Request, call_next):
    request.state.request_id = _request_id(request)
    request.state.correlation_id = _correlation_id(request)
    try:
        response = await call_next(request)
    except Exception:
        logger.exception(
            "Unhandled exception",
            extra={
                "request_id": request.state.request_id,
                "correlation_id": request.state.correlation_id,
                "path": request.url.path,
            },
        )
        response = JSONResponse(
            status_code=500,
            content=_error_payload(
                request,
                500,
                "The server encountered an unexpected error.",
                "INTERNAL_SERVER_ERROR",
            ),
        )
    response.headers["x-request-id"] = request.state.request_id
    response.headers["x-correlation-id"] = request.state.correlation_id
    return response


@app.on_event("startup")
async def on_startup():
    """Bootstrap schemas automatically on startup when falling back to SQLite."""
    from app.core.database import Base, engine
    if engine.url.drivername.startswith("sqlite") and settings.BOOTSTRAP_SQLITE_ON_STARTUP:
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


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    mapping = {
        400: ("BAD_REQUEST", "The request could not be processed."),
        401: ("UNAUTHORIZED", "Authentication is required."),
        403: ("FORBIDDEN", "You do not have permission to perform this action."),
        404: ("NOT_FOUND", "We could not find the requested resource."),
        409: ("CONFLICT", "That item conflicts with an existing record."),
        429: ("TOO_MANY_REQUESTS", "Too many requests. Please slow down."),
        500: ("INTERNAL_SERVER_ERROR", "The server encountered an unexpected error."),
        503: ("SERVICE_UNAVAILABLE", "The service is temporarily unavailable."),
    }
    code, message = mapping.get(exc.status_code, ("UNKNOWN_ERROR", "Something went wrong."))
    detail = exc.detail if isinstance(exc.detail, (str, list, dict)) else None
    fields = _detail_fields(detail)
    if isinstance(exc.detail, str) and exc.detail.strip():
        message = exc.detail
    elif fields:
        message = "Please review the highlighted fields and try again."
    logger.warning(
        "HTTP exception",
        extra={"request_id": request.state.request_id, "path": request.url.path, "status_code": exc.status_code},
    )
    payload_detail: Any | None = detail
    if fields is not None:
        payload_detail = {"fields": fields}
    return JSONResponse(
        status_code=exc.status_code,
        content=_error_payload(request, exc.status_code, message, code, detail=payload_detail),
        headers=getattr(exc, "headers", None),
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    fields = _validation_fields(exc.errors())
    return JSONResponse(
        status_code=422,
        content=_error_payload(
            request,
            422,
            "Please review the highlighted fields and try again.",
            "UNPROCESSABLE_ENTITY",
            detail={"fields": fields},
        ),
    )


# Mount main API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)


# Simple root redirect or welcome message
@app.get("/", tags=["root"])
async def root() -> dict:
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API. Access documentation at /docs"
    }
