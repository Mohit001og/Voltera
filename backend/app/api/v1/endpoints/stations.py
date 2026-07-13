from typing import Any, List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_, or_, cast
from geoalchemy2.shape import to_shape
from geoalchemy2 import Geometry

from app.core.database import get_db
from app.core.dependencies import get_current_active_user, RoleChecker
from app.api.v1.schemas import (
    ChargingStationCreate,
    ChargingStationUpdate,
    ChargingStationResponse,
    ChargingStationSearchResponse,
)
from app.repositories.models import UserModel, ChargingStationModel, ChargingConnectorModel

router = APIRouter()


def _get_coords(location_geom: Any) -> tuple[float, float]:
    """Helper to extract (longitude, latitude) from GeoAlchemy2 geometry object."""
    if not location_geom:
        return 0.0, 0.0
    try:
        if isinstance(location_geom, str):
            import re
            match = re.search(r'POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)', location_geom, re.IGNORECASE)
            if match:
                return float(match.group(1)), float(match.group(2))
        shape = to_shape(location_geom)
        return float(shape.x), float(shape.y)
    except Exception:
        return 0.0, 0.0


@router.post("", response_model=ChargingStationResponse, status_code=status.HTTP_201_CREATED)
async def create_station(
    station_in: ChargingStationCreate,
    _: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Create a new charging station (Restricted: ADMIN, OPERATOR).

    Initializes coordinates in PostGIS geographic format.
    """
    # Coordinates formatted as EWKT Point (EPSG:4326 is standard GPS coordinates)
    wkt_point = f"SRID=4326;POINT({station_in.longitude} {station_in.latitude})"
    
    db_station = ChargingStationModel(
        network_id=station_in.network_id,
        name=station_in.name,
        address=station_in.address,
        city=station_in.city,
        state=station_in.state,
        country=station_in.country,
        postal_code=station_in.postal_code,
        location=wkt_point,
        status=station_in.status.upper(),
        is_public=station_in.is_public,
        access_hours=station_in.access_hours,
    )
    db.add(db_station)
    await db.commit()
    await db.refresh(db_station)
    
    # Retrieve coordinates back for schema response
    lon, lat = _get_coords(db_station.location)
    return {
        **db_station.__dict__,
        "longitude": lon,
        "latitude": lat
    }


@router.put("/{id}", response_model=ChargingStationResponse)
async def update_station(
    id: UUID,
    station_in: ChargingStationUpdate,
    _: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Update a charging station's attributes (Restricted: ADMIN, OPERATOR)."""
    result = await db.execute(select(ChargingStationModel).where(ChargingStationModel.id == id))
    station = result.scalars().first()
    
    if not station:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charging station not found.")

    # Keep track of updated coordinates
    lon, lat = _get_coords(station.location)
    new_lon = station_in.longitude if station_in.longitude is not None else lon
    new_lat = station_in.latitude if station_in.latitude is not None else lat

    if station_in.longitude is not None or station_in.latitude is not None:
        station.location = f"SRID=4326;POINT({new_lon} {new_lat})"

    # Update other parameters
    if station_in.name is not None:
        station.name = station_in.name
    if station_in.address is not None:
        station.address = station_in.address
    if station_in.city is not None:
        station.city = station_in.city
    if station_in.state is not None:
        station.state = station_in.state
    if station_in.country is not None:
        station.country = station_in.country
    if station_in.postal_code is not None:
        station.postal_code = station_in.postal_code
    if station_in.status is not None:
        station.status = station_in.status.upper()
    if station_in.is_public is not None:
        station.is_public = station_in.is_public
    if station_in.access_hours is not None:
        station.access_hours = station_in.access_hours
    if station_in.network_id is not None:
        station.network_id = station_in.network_id

    await db.commit()
    await db.refresh(station)
    
    final_lon, final_lat = _get_coords(station.location)
    return {
        **station.__dict__,
        "longitude": final_lon,
        "latitude": final_lat
    }


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_station(
    id: UUID,
    _: UserModel = Depends(RoleChecker(["ADMIN", "OPERATOR"])),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a charging station (Restricted: ADMIN, OPERATOR)."""
    result = await db.execute(select(ChargingStationModel).where(ChargingStationModel.id == id))
    station = result.scalars().first()
    
    if not station:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charging station not found.")
        
    await db.delete(station)
    await db.commit()
    return None


@router.get("/search", response_model=List[ChargingStationSearchResponse])
async def search_stations(
    lat: Optional[float] = Query(None, description="Latitude of center point"),
    lon: Optional[float] = Query(None, description="Longitude of center point"),
    radius: Optional[float] = Query(None, description="Search radius in meters"),
    connector: Optional[str] = Query(None, description="Connector standard (e.g. CCS1, NACS)"),
    min_speed: Optional[float] = Query(None, description="Minimum charging power in kW"),
    status_filter: Optional[str] = Query(None, alias="status", description="Station status (e.g. AVAILABLE)"),
    sort_by: str = Query("created_at", description="Sort by: distance, name, created_at"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Search and filter charging stations. Support radius/nearby searches via PostGIS."""
    is_sqlite = db.bind.dialect.name == "sqlite"
    
    # 1. Base Query
    # Group by ChargingStationModel.id to support joins on connectors without duplicate station rows
    query = select(ChargingStationModel).group_by(ChargingStationModel.id)
    
    # Check if we need to join connectors
    if connector is not None or min_speed is not None:
        query = query.join(
            ChargingConnectorModel, 
            ChargingConnectorModel.station_id == ChargingStationModel.id
        )

    # 2. Apply Filters
    if connector:
        query = query.where(ChargingConnectorModel.connector_type == connector.upper())
    if min_speed is not None:
        query = query.where(ChargingConnectorModel.max_power_kw >= min_speed)
    if status_filter:
        query = query.where(ChargingStationModel.status == status_filter.upper())

    # 3. Geospatial filters & calculations
    distance_label = None
    has_geo = lat is not None and lon is not None
    
    if has_geo:
        # Lon first, Lat second for PostGIS points
        ref_geom = func.ST_SetSRID(func.ST_MakePoint(lon, lat), 4326)
        
        if not is_sqlite:
            # PostgreSQL PostGIS queries
            distance_label = func.ST_Distance(ChargingStationModel.location, ref_geom).label("distance_meters")
            query = query.add_columns(distance_label)
            
            if radius is not None:
                query = query.where(func.ST_DWithin(ChargingStationModel.location, ref_geom, radius))
        else:
            # SQLite fallback: calculate distance and filter in memory after fetching
            pass

    # 4. Sorting
    if sort_by == "distance" and has_geo and not is_sqlite:
        query = query.order_by(distance_label)
    elif sort_by == "name":
        query = query.order_by(ChargingStationModel.name)
    else:
        # Default fallback
        query = query.order_by(ChargingStationModel.created_at.desc())

    query = query.offset(skip).limit(limit)
    db_result = await db.execute(query)
    
    # 5. Format results
    stations_out = []
    
    # On Postgres, each result is a tuple if we added columns (station, distance_meters)
    # On SQLite or queries without distance, result is just the station model scalar
    for row in db_result.all():
        if len(row) > 1:
            station = row[0]
            distance = float(row[1]) if row[1] is not None else None
        else:
            station = row[0]
            distance = None
            
        final_lon, final_lat = _get_coords(station.location)
        
        # SQLite in-memory distance estimation (Haversine fallback for tests)
        if is_sqlite and has_geo:
            from math import radians, cos, sin, asin, sqrt
            # Simple Haversine helper
            lon1, lat1, lon2, lat2 = map(radians, [lon, lat, final_lon, final_lat])
            dlon = lon2 - lon1
            dlat = lat2 - lat1
            a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
            c = 2 * asin(sqrt(a))
            # 6371000m is earth radius
            distance = c * 6371000.0
            
            # Apply radius filter post-query if SQLite
            if radius is not None and distance > radius:
                continue

        stations_out.append({
            **station.__dict__,
            "longitude": final_lon,
            "latitude": final_lat,
            "distance_meters": distance
        })

    # If sorted by distance in SQLite fallback:
    if is_sqlite and sort_by == "distance" and has_geo:
        stations_out.sort(key=lambda x: x["distance_meters"] or 0.0)

    return stations_out


@router.get("/{id}", response_model=ChargingStationResponse)
async def get_station(id: UUID, db: AsyncSession = Depends(get_db)) -> Any:
    """Retrieve details of a single charging station by ID."""
    result = await db.execute(select(ChargingStationModel).where(ChargingStationModel.id == id))
    station = result.scalars().first()
    
    if not station:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charging station not found.")
        
    lon, lat = _get_coords(station.location)
    return {
        **station.__dict__,
        "longitude": lon,
        "latitude": lat
    }
