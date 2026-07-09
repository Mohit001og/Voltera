import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession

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


async def test_pricing_policy_creation_success(client: TestClient) -> None:
    """Test authenticated operator/admin can configure pricing policies."""
    headers = get_auth_headers(client, "pricing_admin@voltera.com", "ADMIN")

    payload = {
        "name": "Supercharger DC Peak Rate",
        "billing_type": "HYBRID",
        "currency": "USD",
        "price_per_kwh": 0.45,
        "price_per_minute": 0.15,
        "flat_fee": 2.50,
        "idle_fee_per_minute": 0.50,
        "rules": {"peak_hours_multiplier": 1.20}
    }

    response = client.post("/api/v1/pricing/policies", json=payload, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Supercharger DC Peak Rate"
    assert data["rules"]["peak_hours_multiplier"] == 1.20
    assert "id" in data


async def test_price_comparison_engine(client: TestClient, db_session: AsyncSession) -> None:
    """Test comparing estimated charging costs across AC and DC connectors with dynamic rules."""
    headers = get_auth_headers(client, "pricing_operator@voltera.com", "OPERATOR")

    # 1. Create AC Pricing Policy (Flat $1.00 + $0.30/kWh, no idle or time fees)
    res_ac_policy = client.post("/api/v1/pricing/policies", json={
        "name": "Standard AC Tariff",
        "billing_type": "PER_KWH",
        "currency": "USD",
        "price_per_kwh": 0.30,
        "flat_fee": 1.00,
    }, headers=headers)
    ac_policy_id = res_ac_policy.json()["id"]

    # 2. Create DC Pricing Policy (Flat $2.00 + $0.40/kWh + $0.10/min, idle fee $0.50/min, 1.25x peak multiplier)
    res_dc_policy = client.post("/api/v1/pricing/policies", json={
        "name": "Super Fast DC Tariff",
        "billing_type": "HYBRID",
        "currency": "USD",
        "price_per_kwh": 0.40,
        "price_per_minute": 0.10,
        "flat_fee": 2.00,
        "idle_fee_per_minute": 0.50,
        "rules": {"peak_hours_multiplier": 1.25}
    }, headers=headers)
    dc_policy_id = res_dc_policy.json()["id"]

    # 3. Create Station A (AC Station)
    res_station_a = client.post("/api/v1/stations", json={
        "name": "Downtown AC Plaza",
        "address": "100 Market St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94103",
        "latitude": 37.7749,
        "longitude": -122.4194
    }, headers=headers)
    station_a_id = res_station_a.json()["id"]

    # 4. Create Station B (DC Station)
    res_station_b = client.post("/api/v1/stations", json={
        "name": "Highway DC Terminal",
        "address": "200 Mission St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94110",
        "latitude": 37.7600,
        "longitude": -122.4200
    }, headers=headers)
    station_b_id = res_station_b.json()["id"]

    # 5. Insert Connectors manually or simulate link (using database context)
    # We can write helper queries, but since we created station routes,
    # let's insert connectors using raw models or endpoints if available.
    # Since we didn't write connector endpoints, we can save models via the db_session:
    from app.repositories.models import ChargingConnectorModel
    
    conn_ac = ChargingConnectorModel(
        station_id=station_a_id,
        pricing_id=ac_policy_id,
        identifier="Plug-1A",
        connector_type="CCS1",
        max_power_kw=22.0,
        current_type="AC",
        status="AVAILABLE"
    )
    conn_dc = ChargingConnectorModel(
        station_id=station_b_id,
        pricing_id=dc_policy_id,
        identifier="Plug-2B",
        connector_type="CCS1",
        max_power_kw=150.0,
        current_type="DC",
        status="AVAILABLE"
    )
    db_session.add_all([conn_ac, conn_dc])
    await db_session.commit()

    # 6. Execute Price Comparison API
    # Scenario: Driver needs 50 kWh, stays plugged in for 30 minutes, and leaves it idle for 10 minutes.
    compare_payload = {
        "latitude": 37.7749,
        "longitude": -122.4194,
        "radius_meters": 5000,
        "kwh_needed": 50.0,
        "duration_minutes": 30,
        "idle_minutes": 10,
        "connector_type": "CCS1"
    }
    
    from app.api.v1.endpoints.pricing import compare_prices
    from app.api.v1.schemas import PriceComparisonRequest
    
    req_obj = PriceComparisonRequest(**compare_payload)
    data = await compare_prices(req=req_obj, db=db_session)
    
    # Assert we got comparisons back for both stations
    assert len(data) == 2

    # Expected Cost calculations:
    # --------------------------------------------------------------------------
    # Station A (AC Standard):
    # connection = 1.00
    # energy = 0.30 * 50 = 15.00
    # time = 0
    # idle = 0
    # Total = 1.00 + 15.00 = 16.00
    # --------------------------------------------------------------------------
    # Station B (DC Fast Hybrid + 1.25x Peak Multiplier):
    # connection = 2.00
    # energy = (0.40 * 50) * 1.25 = 25.00
    # time = (0.10 * 30) * 1.25 = 3.75
    # idle = 0.50 * 10 = 5.00
    # Total = 2.00 + 25.00 + 3.75 + 5.00 = 35.75
    # --------------------------------------------------------------------------
    # The list must be ordered cheapest first:
    # 1. Downtown AC Plaza (Total: $16.00)
    # 2. Highway DC Terminal (Total: $35.75)
    
    # First item: AC Station
    assert data[0]["station_name"] == "Downtown AC Plaza"
    assert data[0]["estimated_cost"]["connection_fee"] == 1.00
    assert data[0]["estimated_cost"]["energy_cost"] == 15.00
    assert data[0]["estimated_cost"]["total_cost"] == 16.00
    
    # Second item: DC Station
    assert data[1]["station_name"] == "Highway DC Terminal"
    assert data[1]["estimated_cost"]["connection_fee"] == 2.00
    assert data[1]["estimated_cost"]["energy_cost"] == 25.00
    assert data[1]["estimated_cost"]["time_cost"] == 3.75
    assert data[1]["estimated_cost"]["idle_fee"] == 5.00
    assert data[1]["estimated_cost"]["total_cost"] == 35.75
