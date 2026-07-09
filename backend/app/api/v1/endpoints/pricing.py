from typing import Any, List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, cast
from geoalchemy2.shape import to_shape
from geoalchemy2 import Geometry

from app.core.database import get_db
from app.core.dependencies import get_current_active_user, RoleChecker
from app.api.v1.schemas import (
    PricingPolicyCreate,
    PricingPolicyUpdate,
    PricingPolicyResponse,
    PriceComparisonRequest,
    PriceComparisonResponse,
    CostBreakdown,
)
from app.repositories.models import (
    UserModel,
    ChargingStationModel,
    ChargingConnectorModel,
    PricingPolicyModel,
)

router = APIRouter()


def _get_coords(location_geom: Any) -> tuple[float, float]:
    """Helper to extract (longitude, latitude) from GeoAlchemy2 geometry object."""
    if not location_geom:
        return 0.0, 0.0
    if isinstance(location_geom, str):
        import re
        match = re.search(r"POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)", location_geom)
        if match:
            return float(match.group(1)), float(match.group(2))
    try:
        shape = to_shape(location_geom)
        return float(shape.x), float(shape.y)
    except Exception:
        return 0.0, 0.0


@router.post("/policies", response_model=PricingPolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy(
    policy_in: PricingPolicyCreate,
    _: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Create a new pricing policy (Restricted: ADMIN, OPERATOR)."""
    db_policy = PricingPolicyModel(
        name=policy_in.name,
        billing_type=policy_in.billing_type.upper(),
        currency=policy_in.currency.upper(),
        price_per_kwh=policy_in.price_per_kwh,
        price_per_minute=policy_in.price_per_minute,
        flat_fee=policy_in.flat_fee,
        idle_fee_per_minute=policy_in.idle_fee_per_minute,
        rules=policy_in.rules,
    )
    db.add(db_policy)
    await db.commit()
    await db.refresh(db_policy)
    return db_policy


@router.get("/policies", response_model=List[PricingPolicyResponse])
async def list_policies(
    db: AsyncSession = Depends(get_db),
) -> Any:
    """List all configured pricing policies."""
    result = await db.execute(select(PricingPolicyModel).order_by(PricingPolicyModel.name))
    return result.scalars().all()


@router.post("/compare", response_model=List[PriceComparisonResponse])
async def compare_prices(
    req: PriceComparisonRequest,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Compare estimated charging costs across nearby stations and connectors.

    Estimates prices considering energy consumption, time limits, idle fees, and custom JSON rules.
    """
    is_sqlite = db.bind.dialect.name == "sqlite"
    
    # 1. Base Query joining Station, Connector, and Pricing Policy
    query = (
        select(ChargingStationModel, ChargingConnectorModel, PricingPolicyModel)
        .join(ChargingConnectorModel, ChargingConnectorModel.station_id == ChargingStationModel.id)
        .join(PricingPolicyModel, PricingPolicyModel.id == ChargingConnectorModel.pricing_id)
    )

    # 2. Filter by Connector Compatibility if specified
    if req.connector_type:
        query = query.where(ChargingConnectorModel.connector_type == req.connector_type.upper())

    # 3. Geospatial filter & distance calculation
    ref_geom = func.ST_SetSRID(func.ST_MakePoint(req.longitude, req.latitude), 4326)
    distance_label = None

    if not is_sqlite:
        # Postgres PostGIS radius filter & distance selection
        distance_label = func.ST_Distance(ChargingStationModel.location, ref_geom).label("distance_meters")
        query = query.add_columns(distance_label)
        query = query.where(func.ST_DWithin(ChargingStationModel.location, ref_geom, req.radius_meters))
    else:
        # SQLite: fetch all matching rows and calculate distances/filters post-query
        pass

    db_result = await db.execute(query)
    
    comparisons = []
    
    for row in db_result.all():
        # Unpack columns
        station = row[0]
        connector = row[1]
        policy = row[2]
        distance = float(row[3]) if len(row) > 3 and row[3] is not None else None

        final_lon, final_lat = _get_coords(station.location)

        # SQLite haversine fallback for unit testing
        if is_sqlite:
            from math import radians, cos, sin, asin, sqrt
            lon1, lat1, lon2, lat2 = map(radians, [req.longitude, req.latitude, final_lon, final_lat])
            dlon = lon2 - lon1
            dlat = lat2 - lat1
            a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
            c = 2 * asin(sqrt(a))
            distance = c * 6371000.0  # meters
            
            # Apply radius threshold
            if distance > req.radius_meters:
                continue

        # 4. Estimate charging costs
        connection_fee = float(policy.flat_fee) if policy.flat_fee is not None else 0.0
        
        # Calculate raw costs
        price_kwh = float(policy.price_per_kwh) if policy.price_per_kwh is not None else 0.0
        energy_cost = price_kwh * req.kwh_needed
        
        price_min = float(policy.price_per_minute) if policy.price_per_minute is not None else 0.0
        time_cost = price_min * req.duration_minutes
        
        price_idle = float(policy.idle_fee_per_minute) if policy.idle_fee_per_minute is not None else 0.0
        idle_fee = price_idle * req.idle_minutes

        # Apply extensible custom JSON rules if present
        # Example 1: peak hours multiplier (e.g. {"peak_hours_multiplier": 1.25})
        # Example 2: discount for specific networks (e.g. {"network_discount": 0.10})
        rules = policy.rules or {}
        if "peak_hours_multiplier" in rules:
            multiplier = float(rules["peak_hours_multiplier"])
            energy_cost *= multiplier
            time_cost *= multiplier
            
        if "network_discount" in rules:
            discount = float(rules["network_discount"])
            energy_cost *= (1.0 - discount)
            time_cost *= (1.0 - discount)

        total_cost = connection_fee + energy_cost + time_cost + idle_fee

        comparisons.append({
            "station_id": station.id,
            "station_name": station.name,
            "address": station.address,
            "connector_id": connector.id,
            "connector_type": connector.connector_type,
            "max_power_kw": float(connector.max_power_kw),
            "current_type": connector.current_type,
            "distance_meters": distance,
            "currency": policy.currency,
            "estimated_cost": {
                "connection_fee": round(connection_fee, 2),
                "energy_cost": round(energy_cost, 2),
                "time_cost": round(time_cost, 2),
                "idle_fee": round(idle_fee, 2),
                "total_cost": round(total_cost, 2),
            }
        })

    # 5. Sort by total estimated cost (cheapest first)
    comparisons.sort(key=lambda x: x["estimated_cost"]["total_cost"])
    
    return comparisons
