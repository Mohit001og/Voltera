import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.services.ingestion import OpenChargeMapIngestor
from app.repositories.models import ChargingStationModel, ChargingNetworkModel, ChargingConnectorModel

pytestmark = pytest.mark.asyncio


# Mock OCM API Response
MOCK_OCM_RESPONSE = [
    {
        "ID": 10001,
        "UsageType": {"IsPayAtLocation": True},
        "StatusType": {"Title": "Operational"},
        "OperatorInfo": {
            "ID": 50,
            "Title": "ChargePoint Network",
            "WebsiteURL": "https://chargepoint.com"
        },
        "AddressInfo": {
            "Title": "Ingested Market Station",
            "AddressLine1": "456 Market St",
            "Town": "San Francisco",
            "StateOrProvince": "CA",
            "Postcode": "94103",
            "Latitude": 37.7749,
            "Longitude": -122.4194,
            "AccessComments": "Open 24/7"
        },
        "Connections": [
            {
                "ConnectionType": {"Title": "CCS (Type 1)", "ID": 2},
                "PowerKW": 150.0,
                "CurrentType": {"Title": "DC"},
                "Voltage": 400,
                "Amps": 375
            }
        ]
    },
    {
        "ID": 10002,
        "UsageType": {"IsPayAtLocation": True},
        "StatusType": {"Title": "Broken"}, # maps to OFFLINE
        "AddressInfo": {
            "Title": "Invalid Station Missing LatLong",
            "AddressLine1": "Void St",
            "Town": "San Francisco",
            "StateOrProvince": "CA",
            "Postcode": "94103"
            # Missing coordinates -> should trigger validation error
        }
    }
]


@patch("httpx.AsyncClient.get")
async def test_ingestion_success_and_validation(mock_get, db_session: AsyncSession) -> None:
    """Test OCM ingestion imports valid POIs, handles network creations, and skips validation failures."""
    # Configure HTTP Mock
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = MOCK_OCM_RESPONSE
    mock_get.return_value = mock_response

    ingestor = OpenChargeMapIngestor(db=db_session)
    stats = await ingestor.ingest(limit=10)

    assert stats["status"] == "success"
    assert stats["imported"] == 1  # 1 succeeded, 1 failed validation
    assert stats["failed"] == 1

    # Verify Charging Network was saved
    result_net = await db_session.execute(select(ChargingNetworkModel).where(ChargingNetworkModel.external_id == "50"))
    network = result_net.scalars().first()
    assert network is not None
    assert network.name == "ChargePoint Network"

    # Verify Charging Station was saved
    result_station = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.external_id == "10001"))
    station = result_station.scalars().first()
    assert station is not None
    assert station.name == "Ingested Market Station"
    assert station.status == "AVAILABLE"
    assert station.network_id == network.id

    # Verify Charging Connector was saved
    result_conn = await db_session.execute(select(ChargingConnectorModel).where(ChargingConnectorModel.station_id == station.id))
    connectors = result_conn.scalars().all()
    assert len(connectors) == 1
    assert connectors[0].connector_type == "CCS1"
    assert float(connectors[0].max_power_kw) == 150.0


@patch("httpx.AsyncClient.get")
async def test_ingestion_upsert_deduplication(mock_get, db_session: AsyncSession) -> None:
    """Test duplicate station IDs update attributes instead of creating multiple rows."""
    ingestor = OpenChargeMapIngestor(db=db_session)

    # 1. First Run (Original Station Name)
    poi_data = [MOCK_OCM_RESPONSE[0]]
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = poi_data
    mock_get.return_value = mock_response

    await ingestor.ingest(limit=10)

    # Verify created
    res1 = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.external_id == "10001"))
    st1 = res1.scalars().first()
    assert st1 is not None
    assert st1.name == "Ingested Market Station"

    # 2. Second Run (Same ID, updated name and status)
    updated_poi = dict(poi_data[0])
    updated_poi["AddressInfo"] = dict(updated_poi["AddressInfo"])
    updated_poi["AddressInfo"]["Title"] = "Ingested Market Station Updated"
    updated_poi["StatusType"] = {"Title": "Broken"} # changes status to OFFLINE
    
    mock_response.json.return_value = [updated_poi]
    await ingestor.ingest(limit=10)

    # Verify updated instead of duplicate
    res2 = await db_session.execute(select(ChargingStationModel).where(ChargingStationModel.external_id == "10001"))
    st2 = res2.scalars().all()
    assert len(st2) == 1  # Still exactly one station
    assert st2[0].name == "Ingested Market Station Updated"
    assert st2[0].status == "OFFLINE"


async def test_incremental_timestamp_getter(db_session: AsyncSession) -> None:
    """Test incremental timestamp returns the max updated_at date across stations."""
    ingestor = OpenChargeMapIngestor(db=db_session)
    
    # Init state (no stations -> returns None)
    t1 = await ingestor.get_last_update_timestamp()
    assert t1 is None

    # Insert mock station
    station = ChargingStationModel(
        external_id="temp_1",
        name="Temp",
        address="123 Temp",
        city="SF",
        state="CA",
        postal_code="94103",
        location="SRID=4326;POINT(-122.4 37.7)",
        status="AVAILABLE"
    )
    db_session.add(station)
    await db_session.commit()
    await db_session.refresh(station)

    # Should now return the station updated_at timestamp
    t2 = await ingestor.get_last_update_timestamp()
    assert t2 is not None
    assert t2.year == station.updated_at.year
