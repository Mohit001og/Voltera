from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.api.v1.schemas import VehicleCreate, VehicleUpdate, VehicleResponse, VehicleCatalogResponse
from app.repositories.models import UserModel, VehicleModel, VehicleCatalogModel

router = APIRouter()


@router.get("/catalog", response_model=List[VehicleCatalogResponse])
async def list_vehicle_catalog(db: AsyncSession = Depends(get_db)) -> Any:
    """Public list of the India EV catalog."""
    result = await db.execute(select(VehicleCatalogModel).order_by(VehicleCatalogModel.make, VehicleCatalogModel.model))
    return result.scalars().all()


@router.get("/catalog/{id}", response_model=VehicleCatalogResponse)
async def get_vehicle_catalog_item(id: UUID, db: AsyncSession = Depends(get_db)) -> Any:
    """Public detail view for a catalog vehicle."""
    result = await db.execute(select(VehicleCatalogModel).where(VehicleCatalogModel.id == id))
    vehicle = result.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    return vehicle


def _normalize_connector_type(value: str) -> str:
    normalized = value.strip().upper()
    if normalized == "CHADEMO":
        return "CHADEMO"
    return normalized


@router.post("", response_model=VehicleResponse, status_code=status.HTTP_201_CREATED)
async def create_vehicle(
    vehicle_in: VehicleCreate,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Create a new vehicle profile linked to the authenticated user."""
    # Check duplicate VIN if provided
    if vehicle_in.vin:
        result = await db.execute(select(VehicleModel).where(VehicleModel.vin == vehicle_in.vin))
        existing_vin = result.scalars().first()
        if existing_vin:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A vehicle with this VIN is already registered.",
            )
            
    db_vehicle = VehicleModel(
        user_id=current_user.id,
        make=vehicle_in.make,
        model=vehicle_in.model,
        year=vehicle_in.year,
        battery_capacity_kwh=vehicle_in.battery_capacity_kwh,
        max_charge_power_kw=vehicle_in.max_charge_power_kw,
        connector_type=_normalize_connector_type(vehicle_in.connector_type),
        vin=vehicle_in.vin,
        license_plate=vehicle_in.license_plate,
    )
    db.add(db_vehicle)
    await db.commit()
    await db.refresh(db_vehicle)
    return db_vehicle


@router.get("", response_model=List[VehicleResponse])
async def list_vehicles(
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """List all electric vehicles registered to the currently authenticated user."""
    result = await db.execute(select(VehicleModel).where(VehicleModel.user_id == current_user.id))
    vehicles = result.scalars().all()
    return vehicles


@router.get("/owned", response_model=List[VehicleResponse])
async def list_owned_vehicles(
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Compatibility endpoint for authenticated vehicle profiles."""
    result = await db.execute(select(VehicleModel).where(VehicleModel.user_id == current_user.id))
    return result.scalars().all()


@router.get("/{id}", response_model=VehicleResponse)
async def get_vehicle(
    id: UUID,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Retrieve details of a specific vehicle profile by ID."""
    result = await db.execute(select(VehicleModel).where(VehicleModel.id == id))
    vehicle = result.scalars().first()
    
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Vehicle not found"
        )
        
    # Security: Verify ownership or check if Admin
    if vehicle.user_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this vehicle.",
        )
        
    return vehicle


@router.put("/{id}", response_model=VehicleResponse)
async def update_vehicle(
    id: UUID,
    vehicle_in: VehicleUpdate,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Update details of a registered vehicle profile."""
    result = await db.execute(select(VehicleModel).where(VehicleModel.id == id))
    vehicle = result.scalars().first()
    
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Vehicle not found"
        )
        
    if vehicle.user_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to modify this vehicle.",
        )
        
    # Check duplicate VIN if updating to a new VIN
    if vehicle_in.vin is not None and vehicle_in.vin != vehicle.vin:
        vin_result = await db.execute(select(VehicleModel).where(VehicleModel.vin == vehicle_in.vin))
        existing_vin = vin_result.scalars().first()
        if existing_vin:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A vehicle with this VIN is already registered.",
            )
        vehicle.vin = vehicle_in.vin

    # Update other fields
    if vehicle_in.make is not None:
        vehicle.make = vehicle_in.make
    if vehicle_in.model is not None:
        vehicle.model = vehicle_in.model
    if vehicle_in.year is not None:
        vehicle.year = vehicle_in.year
    if vehicle_in.battery_capacity_kwh is not None:
        vehicle.battery_capacity_kwh = vehicle_in.battery_capacity_kwh
    if vehicle_in.max_charge_power_kw is not None:
        vehicle.max_charge_power_kw = vehicle_in.max_charge_power_kw
    if vehicle_in.connector_type is not None:
        vehicle.connector_type = _normalize_connector_type(vehicle_in.connector_type)
    if vehicle_in.license_plate is not None:
        vehicle.license_plate = vehicle_in.license_plate

    await db.commit()
    await db.refresh(vehicle)
    return vehicle


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vehicle(
    id: UUID,
    current_user: UserModel = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a registered vehicle profile by ID."""
    result = await db.execute(select(VehicleModel).where(VehicleModel.id == id))
    vehicle = result.scalars().first()
    
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Vehicle not found"
        )
        
    if vehicle.user_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this vehicle.",
        )
        
    await db.delete(vehicle)
    await db.commit()
    return None
