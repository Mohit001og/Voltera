from datetime import datetime, timedelta, timezone
from typing import Any, List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.core.dependencies import get_current_active_user, RoleChecker
from app.api.v1.schemas import (
    CrowdsourcedReportCreate,
    CrowdsourcedReportResponse,
    ReportModerate,
)
from app.repositories.models import (
    UserModel,
    ChargingStationModel,
    CrowdsourcedReportModel,
)

router = APIRouter()

# Optional authentication support
oauth2_scheme_opt = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    auto_error=False
)

async def get_optional_active_user(
    db: AsyncSession = Depends(get_db),
    token: Optional[str] = Depends(oauth2_scheme_opt)
) -> Optional[UserModel]:
    if not token:
        return None
    try:
        payload = decode_token(token)
        if payload is None:
            return None
        user_id_str = payload.get("sub", "")
        token_type = payload.get("type", "")
        if not user_id_str or token_type != "access":
            return None
        import uuid
        user_uuid = uuid.UUID(user_id_str)
        result = await db.execute(select(UserModel).where(UserModel.id == user_uuid))
        user = result.scalars().first()
        if user and user.is_active:
            return user
    except Exception:
        pass
    return None


@router.post(
    "/stations/{station_id}/reports",
    response_model=CrowdsourcedReportResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_station_report(
    station_id: UUID,
    report_in: CrowdsourcedReportCreate,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Submit a new crowdsourced check-in / station report.

    Calculates trust score, checks duplicate submission constraints, and
    automatically transitions the station's operational status if verified.
    """
    # 1. Verify station exists
    station_res = await db.execute(
        select(ChargingStationModel).where(ChargingStationModel.id == station_id)
    )
    station = station_res.scalars().first()
    if not station:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Charging station not found.",
        )

    # 2. Check duplicate submission (same user & station within last 15 minutes)
    fifteen_mins_ago = datetime.now(timezone.utc) - timedelta(minutes=15)
    
    # For SQLite compatibility when comparing timezone-aware vs naive datetimes
    dup_query = select(CrowdsourcedReportModel).where(
        CrowdsourcedReportModel.user_id == current_user.id,
        CrowdsourcedReportModel.station_id == station_id,
        CrowdsourcedReportModel.created_at >= fifteen_mins_ago,
    )
    dup_res = await db.execute(dup_query)
    is_dup = dup_res.scalars().first() is not None

    # 3. Calculate Trust Score
    trust_score = 50.0  # Base score
    if current_user.is_verified:
        trust_score += 20.0
    
    if current_user.role == "OPERATOR":
        trust_score += 30.0
    elif current_user.role == "ADMIN":
        trust_score += 50.0
        
    if is_dup:
        trust_score -= 30.0
        
    # Cap trust score between 0.0 and 100.0
    trust_score = max(0.0, min(100.0, trust_score))

    # 4. Insert report
    new_report = CrowdsourcedReportModel(
        user_id=current_user.id,
        station_id=station_id,
        report_type=report_in.report_type,
        description=report_in.description,
        rating=report_in.rating,
        is_verified=current_user.is_verified,
        reported_status=report_in.reported_status,
        queue_length=report_in.queue_length,
        photos=report_in.photos,
        comments=report_in.comments,
        trust_score=trust_score,
        is_duplicate=is_dup,
        moderation_status="PENDING",
    )
    
    db.add(new_report)
    await db.flush()

    # 5. Automatically transition station status if trust score is high enough (>= 70.0)
    if trust_score >= 70.0 and report_in.reported_status:
        status_map = {
            "WORKING": "AVAILABLE",
            "BROKEN": "OFFLINE",
            "BUSY": "IN_USE",
        }
        mapped_status = status_map.get(report_in.reported_status)
        if mapped_status:
            station.status = mapped_status
            await db.flush()

    await db.commit()
    await db.refresh(new_report)
    return new_report


@router.get(
    "/stations/{station_id}/reports",
    response_model=List[CrowdsourcedReportResponse],
)
async def list_station_reports(
    station_id: UUID,
    current_user: Optional[UserModel] = Depends(get_optional_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Fetch all crowdsourced reports / check-ins submitted for a station.

    Non-moderators (Drivers and anonymous visitors) only see non-duplicate,
    approved or pending reports. Administrators and operators see all.
    """
    # Verify station exists
    station_res = await db.execute(
        select(ChargingStationModel).where(ChargingStationModel.id == station_id)
    )
    station = station_res.scalars().first()
    if not station:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Charging station not found.",
        )

    # Base query
    query = select(CrowdsourcedReportModel).where(
        CrowdsourcedReportModel.station_id == station_id
    )

    # Filter visibility based on role
    is_moderator = current_user is not None and current_user.role in ["ADMIN", "OPERATOR"]
    if not is_moderator:
        query = query.where(
            CrowdsourcedReportModel.is_duplicate == False,
            CrowdsourcedReportModel.moderation_status.in_(["APPROVED", "PENDING"]),
        )

    # Order newest first
    query = query.order_by(CrowdsourcedReportModel.created_at.desc())
    
    res = await db.execute(query)
    return res.scalars().all()


@router.get(
    "/moderation",
    response_model=List[CrowdsourcedReportResponse],
)
async def list_pending_moderation_reports(
    current_user: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """List all crowdsourced reports pending moderation review."""
    query = (
        select(CrowdsourcedReportModel)
        .where(CrowdsourcedReportModel.moderation_status == "PENDING")
        .order_by(CrowdsourcedReportModel.created_at.asc())
    )
    res = await db.execute(query)
    return res.scalars().all()


@router.put(
    "/{report_id}/moderate",
    response_model=CrowdsourcedReportResponse,
)
async def moderate_report(
    report_id: UUID,
    mod_in: ReportModerate,
    current_user: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Approve, reject, or flag a user-submitted report."""
    res = await db.execute(
        select(CrowdsourcedReportModel).where(CrowdsourcedReportModel.id == report_id)
    )
    report = res.scalars().first()
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Crowdsourced report not found.",
        )

    report.moderation_status = mod_in.moderation_status
    report.moderation_comment = mod_in.moderation_comment
    
    await db.commit()
    await db.refresh(report)
    return report
