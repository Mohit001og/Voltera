from fastapi import APIRouter

from app.api.v1.endpoints import health, auth, users, vehicles, stations, pricing, reports

api_router = APIRouter()

# Register endpoint sub-routers
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(vehicles.router, prefix="/vehicles", tags=["vehicles"])
api_router.include_router(stations.router, prefix="/stations", tags=["stations"])
api_router.include_router(pricing.router, prefix="/pricing", tags=["pricing"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
