import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.repositories.models import ChargingStationModel

pytestmark = pytest.mark.asyncio


def get_auth_headers(client: TestClient, email: str, role: str) -> dict:
    """Helper to register and login user with specific roles, returning request headers."""
    client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "strongpassword123",
        "first_name": "Auth",
        "last_name": "Tester",
        "role": role
    })
    login_res = client.post("/api/v1/auth/login", data={
        "username": email,
        "password": "strongpassword123"
    })
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


async def test_create_station_auth_gates(client: TestClient) -> None:
    """Test creating a station checks authorization limits (Drivers forbidden, Admin allowed)."""
    headers_driver = get_auth_headers(client, "driver@stations.com", "DRIVER")
    headers_admin = get_auth_headers(client, "admin@stations.com", "ADMIN")

    payload = {
        "name": "Supercharger Market Street",
        "address": "123 Market St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94103",
        "country": "United States",
        "latitude": 37.7749,
        "longitude": -122.4194,
        "status": "AVAILABLE",
        "is_public": True
    }

    # 1. Driver tries to create (forbidden)
    res_driver = client.post("/api/v1/stations", json=payload, headers=headers_driver)
    assert res_driver.status_code == 403

    # 2. Admin creates (succeeds)
    res_admin = client.post("/api/v1/stations", json=payload, headers=headers_admin)
    assert res_admin.status_code == 201
    data = res_admin.json()
    assert data["name"] == "Supercharger Market Street"
    assert data["latitude"] == 37.7749
    assert data["longitude"] == -122.4194
    assert "id" in data


async def test_update_station_success(client: TestClient) -> None:
    """Test modifying station attributes (like updating status or coordinates)."""
    headers = get_auth_headers(client, "operator@stations.com", "OPERATOR")
    
    # Create station
    res_create = client.post("/api/v1/stations", json={
        "name": "Mission Dist Plaza",
        "address": "2000 Mission St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94110",
        "latitude": 37.7600,
        "longitude": -122.4200
    }, headers=headers)
    station_id = res_create.json()["id"]

    # Update status to OFFLINE and coordinate latitude
    res_update = client.put(f"/api/v1/stations/{station_id}", json={
        "status": "OFFLINE",
        "latitude": 37.7605
    }, headers=headers)
    
    assert res_update.status_code == 200
    data = res_update.json()
    assert data["status"] == "OFFLINE"
    assert data["latitude"] == 37.7605
    assert data["longitude"] == -122.4200 # unchanged


async def test_delete_station_success(client: TestClient, db_session: AsyncSession) -> None:
    """Test station deletion registers correctly in database."""
    headers = get_auth_headers(client, "admin_del@stations.com", "ADMIN")
    
    # Create
    res_create = client.post("/api/v1/stations", json={
        "name": "Delete Me Station",
        "address": "Void Lane",
        "city": "San Jose",
        "state": "CA",
        "postal_code": "95112",
        "latitude": 37.3382,
        "longitude": -121.8863
    }, headers=headers)
    station_id = res_create.json()["id"]

    # Delete
    res_delete = client.delete(f"/api/v1/stations/{station_id}", headers=headers)
    assert res_delete.status_code == 204

    # Verify deleted
    result = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.id == station_id))
    assert result.scalars().first() is None


async def test_geospatial_radius_search(client: TestClient) -> None:
    """Test querying stations using spatial filters and distance calculations."""
    headers = get_auth_headers(client, "search_admin@stations.com", "ADMIN")
    
    # Station A: San Francisco (37.7749, -122.4194)
    client.post("/api/v1/stations", json={
        "name": "SF Station",
        "address": "SF Downtown",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94103",
        "latitude": 37.7749,
        "longitude": -122.4194
    }, headers=headers)
    
    # Station B: San Jose (37.3382, -121.8863) ~ 72km away
    client.post("/api/v1/stations", json={
        "name": "San Jose Station",
        "address": "SJ Center",
        "city": "San Jose",
        "state": "CA",
        "postal_code": "95112",
        "latitude": 37.3382,
        "longitude": -121.8863
    }, headers=headers)

    # 1. Search from SF within 10km (10000m)
    # Expected: returns only SF Station
    res_sf = client.get("/api/v1/stations/search?lat=37.7749&lon=-122.4194&radius=10000")
    assert res_sf.status_code == 200
    data_sf = res_sf.json()
    assert len(data_sf) == 1
    assert data_sf[0]["name"] == "SF Station"
    assert data_sf[0]["distance_meters"] is not None
    assert data_sf[0]["distance_meters"] < 100.0 # very close since we query the exact lat/long

    # 2. Search from SF within 100km (100000m) with distance sorting
    # Expected: returns both stations, with SF first (distance ~0) and SJ second (distance ~72km)
    res_all = client.get("/api/v1/stations/search?lat=37.7749&lon=-122.4194&radius=100000&sort_by=distance")
    assert res_all.status_code == 200
    data_all = res_all.json()
    assert len(data_all) == 2
    assert data_all[0]["name"] == "SF Station"
    assert data_all[1]["name"] == "San Jose Station"
    assert data_all[1]["distance_meters"] > 60000.0 # at least 60km away
