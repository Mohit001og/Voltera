import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.repositories.models import VehicleModel

pytestmark = pytest.mark.asyncio


def get_headers(client: TestClient, email: str) -> dict:
    """Helper to register, login, and return authorization headers for a given user email."""
    client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "testpassword",
        "first_name": "Test",
        "last_name": "User"
    })
    login_res = client.post("/api/v1/auth/login", data={
        "username": email,
        "password": "testpassword"
    })
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


async def test_create_vehicle_success(client: TestClient, db_session: AsyncSession) -> None:
    """Test authenticated user can create a vehicle profile."""
    headers = get_headers(client, "vehicle_create@voltera.com")
    
    payload = {
        "make": "Tesla",
        "model": "Model Y",
        "year": 2023,
        "battery_capacity_kwh": 75.0,
        "max_charge_power_kw": 250.0,
        "connector_type": "NACS",
        "vin": "11111111111111111",
        "license_plate": "EV-RULES"
    }
    
    response = client.post("/api/v1/vehicles", json=payload, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["make"] == "Tesla"
    assert data["model"] == "Model Y"
    assert data["connector_type"] == "NACS"
    assert "id" in data

    # Verify vehicle was persisted
    vehicle_id = data["id"]
    result = await db_session.execute(select(VehicleModel).where(VehicleModel.id == vehicle_id))
    db_vehicle = result.scalars().first()
    assert db_vehicle is not None
    assert db_vehicle.model == "Model Y"
    assert float(db_vehicle.battery_capacity_kwh) == 75.0


async def test_create_vehicle_duplicate_vin(client: TestClient) -> None:
    """Test registering a vehicle with an already registered VIN returns HTTP 400."""
    headers = get_headers(client, "vehicle_vin@voltera.com")
    
    payload = {
        "make": "Nissan",
        "model": "Leaf",
        "year": 2022,
        "battery_capacity_kwh": 40.0,
        "max_charge_power_kw": 50.0,
        "connector_type": "CHAdeMO",
        "vin": "22222222222222222",
    }
    
    # First registration
    res1 = client.post("/api/v1/vehicles", json=payload, headers=headers)
    assert res1.status_code == 201
    
    # Second registration with same VIN
    res2 = client.post("/api/v1/vehicles", json=payload, headers=headers)
    assert res2.status_code == 400
    assert res2.json()["detail"] == "A vehicle with this VIN is already registered."


async def test_list_vehicles_only_returns_owned(client: TestClient) -> None:
    """Test listing vehicles returns only the vehicles owned by the logged-in user."""
    headers_user1 = get_headers(client, "user1@voltera.com")
    headers_user2 = get_headers(client, "user2@voltera.com")
    
    # Create vehicle for User 1
    client.post("/api/v1/vehicles", json={
        "make": "Hyundai",
        "model": "Ioniq 5",
        "year": 2023,
        "battery_capacity_kwh": 77.4,
        "max_charge_power_kw": 233.0,
        "connector_type": "CCS2",
        "vin": "33333333333333333",
    }, headers=headers_user1)
    
    # List vehicles as User 2
    res_user2 = client.get("/api/v1/vehicles", headers=headers_user2)
    assert res_user2.status_code == 200
    assert len(res_user2.json()) == 0
    
    # List vehicles as User 1
    res_user1 = client.get("/api/v1/vehicles", headers=headers_user1)
    assert res_user1.status_code == 200
    assert len(res_user1.json()) == 1
    assert res_user1.json()[0]["model"] == "Ioniq 5"


async def test_get_vehicle_auth_ownership(client: TestClient) -> None:
    """Test retrieving details of a vehicle is guarded by ownership permissions."""
    headers_user1 = get_headers(client, "u1@voltera.com")
    headers_user2 = get_headers(client, "u2@voltera.com")
    
    # Create vehicle as User 1
    res_create = client.post("/api/v1/vehicles", json={
        "make": "BMW",
        "model": "i4",
        "year": 2023,
        "battery_capacity_kwh": 83.9,
        "max_charge_power_kw": 200.0,
        "connector_type": "CCS2",
        "vin": "44444444444444444",
    }, headers=headers_user1)
    vehicle_id = res_create.json()["id"]
    
    # Retrieve as User 2 (Should fail)
    res_get_unauthorized = client.get(f"/api/v1/vehicles/{vehicle_id}", headers=headers_user2)
    assert res_get_unauthorized.status_code == 403
    
    # Retrieve as User 1 (Should succeed)
    res_get_authorized = client.get(f"/api/v1/vehicles/{vehicle_id}", headers=headers_user1)
    assert res_get_authorized.status_code == 200
    assert res_get_authorized.json()["model"] == "i4"


async def test_update_vehicle_success(client: TestClient) -> None:
    """Test updating details of a vehicle checks authorization and updates DB attributes."""
    headers = get_headers(client, "update_veh@voltera.com")
    
    res_create = client.post("/api/v1/vehicles", json={
        "make": "Ford",
        "model": "Mustang Mach-E",
        "year": 2021,
        "battery_capacity_kwh": 88.0,
        "max_charge_power_kw": 150.0,
        "connector_type": "CCS1",
        "vin": "55555555555555555",
    }, headers=headers)
    vehicle_id = res_create.json()["id"]
    
    # Update make/model
    res_update = client.put(f"/api/v1/vehicles/{vehicle_id}", json={
        "model": "Mach-E GT",
        "max_charge_power_kw": 170.0
    }, headers=headers)
    assert res_update.status_code == 200
    data = res_update.json()
    assert data["model"] == "Mach-E GT"
    assert data["max_charge_power_kw"] == 170.0


async def test_delete_vehicle_success(client: TestClient, db_session: AsyncSession) -> None:
    """Test deleting a vehicle profile deletes it from database."""
    headers = get_headers(client, "delete_veh@voltera.com")
    
    res_create = client.post("/api/v1/vehicles", json={
        "make": "Audi",
        "model": "e-tron",
        "year": 2022,
        "battery_capacity_kwh": 95.0,
        "max_charge_power_kw": 150.0,
        "connector_type": "CCS2",
        "vin": "66666666666666666",
    }, headers=headers)
    vehicle_id = res_create.json()["id"]
    
    # Delete
    res_delete = client.delete(f"/api/v1/vehicles/{vehicle_id}", headers=headers)
    assert res_delete.status_code == 204
    
    # Verify deleted from DB
    result = await db_session.execute(select(VehicleModel).where(VehicleModel.id == vehicle_id))
    db_vehicle = result.scalars().first()
    assert db_vehicle is None
