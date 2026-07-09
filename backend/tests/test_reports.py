import pytest
from uuid import UUID
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.repositories.models import (
    UserModel,
    ChargingStationModel,
    CrowdsourcedReportModel,
)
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


@pytest.mark.asyncio
async def test_create_report_success_and_trust_score(client: TestClient, db_session: AsyncSession) -> None:
    """Test that a driver user can successfully create a report, duplicate checks work, and trust score is computed."""
    # 1. Register and verify driver user
    headers = get_auth_headers(client, "driver_reporter@voltera.com", "DRIVER")
    
    # Verify the driver user in the DB so they get the +20 verification trust bonus
    res_user = await db_session.execute(select(UserModel).where(UserModel.email == "driver_reporter@voltera.com"))
    user = res_user.scalars().first()
    assert user is not None
    user.is_verified = True
    await db_session.commit()

    # 2. Create a station to report
    res_station = client.post("/api/v1/stations", json={
        "name": "Mission District AC Plaza",
        "address": "1200 Valencia St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94110",
        "latitude": 37.7500,
        "longitude": -122.4200
    }, headers=get_auth_headers(client, "admin_for_reports@voltera.com", "ADMIN"))
    assert res_station.status_code == 201
    station_id = res_station.json()["id"]

    # 3. Create a Working report
    report_payload = {
        "report_type": "CHECK_IN",
        "description": "Charger is working fine",
        "rating": 5,
        "reported_status": "WORKING",
        "queue_length": 0,
        "photos": ["http://example.com/photo1.jpg"],
        "comments": "Nice clean station"
    }

    res_report = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json=report_payload,
        headers=headers,
    )
    assert res_report.status_code == 201
    report_data = res_report.json()
    assert report_data["reported_status"] == "WORKING"
    assert report_data["trust_score"] == 70.0  # Base (50) + Verified (20) = 70.0
    assert report_data["is_duplicate"] is False
    assert report_data["moderation_status"] == "PENDING"

    # Verify that the station's status was updated to AVAILABLE because trust score >= 70
    res_station_check = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.id == UUID(station_id)))
    station = res_station_check.scalars().first()
    assert station.status == "AVAILABLE"

    # 4. Create another report immediately (should be flagged as duplicate)
    res_duplicate = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={
            "report_type": "CHECK_IN",
            "reported_status": "BUSY",
            "queue_length": 1,
        },
        headers=headers,
    )
    assert res_duplicate.status_code == 201
    dup_data = res_duplicate.json()
    assert dup_data["is_duplicate"] is True
    # Trust Score: Base (50) + Verified (20) - Duplicate (30) = 40.0
    assert dup_data["trust_score"] == 40.0


@pytest.mark.asyncio
async def test_admin_trust_score_and_station_status_transition(client: TestClient, db_session: AsyncSession) -> None:
    """Test that reports by admins get maximum trust and transition station state immediately."""
    admin_headers = get_auth_headers(client, "admin_verifier@voltera.com", "ADMIN")

    # Create a station (default is AVAILABLE)
    res_station = client.post("/api/v1/stations", json={
        "name": "High Powered DC Plaza",
        "address": "500 Howard St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94105",
        "latitude": 37.7880,
        "longitude": -122.3990
    }, headers=admin_headers)
    station_id = res_station.json()["id"]

    # Submit report by Admin (broken status)
    res_report = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={
            "report_type": "STATION_OFFLINE",
            "reported_status": "BROKEN",
            "comments": "Cables are cut!"
        },
        headers=admin_headers
    )
    assert res_report.status_code == 201
    report_data = res_report.json()
    # Trust score: Base (50) + Admin (50) = 100.0 (capped at 100)
    assert report_data["trust_score"] == 100.0
    assert report_data["is_duplicate"] is False

    # Check that station status was auto-transitioned to OFFLINE (since trust score 100 >= 70)
    res_station_check = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.id == UUID(station_id)))
    station = res_station_check.scalars().first()
    assert station.status == "OFFLINE"


@pytest.mark.asyncio
async def test_list_reports_filter_visibility(client: TestClient, db_session: AsyncSession) -> None:
    """Test that normal users do not see duplicates or rejected/flagged reports, but admins do."""
    admin_headers = get_auth_headers(client, "report_admin@voltera.com", "ADMIN")
    driver_headers = get_auth_headers(client, "report_driver@voltera.com", "DRIVER")

    # Create station
    res_station = client.post("/api/v1/stations", json={
        "name": "Castro Street Plaza",
        "address": "400 Castro St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94114",
        "latitude": 37.7620,
        "longitude": -122.4350
    }, headers=admin_headers)
    station_id = res_station.json()["id"]

    # Create three reports:
    # 1. Standard report (Approved)
    res_rep1 = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={"report_type": "CHECK_IN", "reported_status": "WORKING"},
        headers=driver_headers
    )
    rep1_id = res_rep1.json()["id"]

    # 2. Duplicate report
    res_rep2 = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={"report_type": "CHECK_IN", "reported_status": "WORKING"},
        headers=driver_headers
    )
    rep2_id = res_rep2.json()["id"]

    # 3. Third report to be marked as REJECTED during moderation
    res_rep3 = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={"report_type": "INCORRECT_PRICING", "comments": "Wrong prices listed"},
        headers=driver_headers
    )
    rep3_id = res_rep3.json()["id"]

    # Moderate report 1 to APPROVED, and report 3 to REJECTED
    client.put(
        f"/api/v1/reports/{rep1_id}/moderate",
        json={"moderation_status": "APPROVED", "moderation_comment": "Valid check-in"},
        headers=admin_headers
    )
    client.put(
        f"/api/v1/reports/{rep3_id}/moderate",
        json={"moderation_status": "REJECTED", "moderation_comment": "Spam comments"},
        headers=admin_headers
    )

    # 1. Fetch as Driver (Non-moderator, not authenticated is same)
    res_driver_get = client.get(f"/api/v1/reports/stations/{station_id}/reports")
    assert res_driver_get.status_code == 200
    driver_data = res_driver_get.json()
    # Driver should only see standard approved or pending reports that are not duplicates.
    # In this case: Report 1 (Approved) is seen. Report 2 (duplicate) is hidden. Report 3 (Rejected) is hidden.
    # So length should be exactly 1.
    assert len(driver_data) == 1
    assert driver_data[0]["id"] == rep1_id

    # 2. Fetch as Admin (Moderator)
    res_admin_get = client.get(
        f"/api/v1/reports/stations/{station_id}/reports",
        headers=admin_headers
    )
    assert res_admin_get.status_code == 200
    admin_data = res_admin_get.json()
    # Admin sees all reports, regardless of duplicates or moderation status.
    assert len(admin_data) == 3


@pytest.mark.asyncio
async def test_moderation_workflow(client: TestClient, db_session: AsyncSession) -> None:
    """Test full listing and status transition moderation workflows by administrators/operators."""
    admin_headers = get_auth_headers(client, "mod_admin@voltera.com", "ADMIN")
    operator_headers = get_auth_headers(client, "mod_operator@voltera.com", "OPERATOR")
    driver_headers = get_auth_headers(client, "mod_driver@voltera.com", "DRIVER")

    # Create station
    res_station = client.post("/api/v1/stations", json={
        "name": "Soma Plaza",
        "address": "900 Folsom St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94107",
        "latitude": 37.7800,
        "longitude": -122.4000
    }, headers=admin_headers)
    station_id = res_station.json()["id"]

    # Submit report (status is PENDING by default)
    res_report = client.post(
        f"/api/v1/reports/stations/{station_id}/reports",
        json={"report_type": "CHECK_IN", "comments": "Needs clean up"},
        headers=driver_headers
    )
    report_id = res_report.json()["id"]

    # 1. Driver should not be allowed to moderate or fetch moderation queue
    res_mod_list_forbidden = client.get("/api/v1/reports/moderation", headers=driver_headers)
    assert res_mod_list_forbidden.status_code == 403

    res_moderate_forbidden = client.put(
        f"/api/v1/reports/{report_id}/moderate",
        json={"moderation_status": "APPROVED"},
        headers=driver_headers
    )
    assert res_moderate_forbidden.status_code == 403

    # 2. Operator gets moderation list and sees the pending report
    res_op_list = client.get("/api/v1/reports/moderation", headers=operator_headers)
    assert res_op_list.status_code == 200
    pending_list = res_op_list.json()
    assert any(r["id"] == report_id for r in pending_list)

    # 3. Operator approves the report
    res_approve = client.put(
        f"/api/v1/reports/{report_id}/moderate",
        json={"moderation_status": "APPROVED", "moderation_comment": "Approved by operator"},
        headers=operator_headers
    )
    assert res_approve.status_code == 200
    assert res_approve.json()["moderation_status"] == "APPROVED"
    assert res_approve.json()["moderation_comment"] == "Approved by operator"

    # 4. Check moderation list again (should be empty/no longer pending)
    res_op_list_after = client.get("/api/v1/reports/moderation", headers=operator_headers)
    assert res_op_list_after.status_code == 200
    assert not any(r["id"] == report_id for r in res_op_list_after.json())
