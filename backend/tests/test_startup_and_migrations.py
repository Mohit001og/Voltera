import importlib
import importlib.util
from pathlib import Path

import pytest
from sqlalchemy import create_engine, text

from app.core.config import settings
from app.main import on_startup
from app.repositories.models import Base, ChargingConnectorModel


@pytest.mark.asyncio
async def test_startup_uses_explicit_config_flag(monkeypatch):
    class _DummyURL:
        drivername = "sqlite"

    class _DummyEngine:
        url = _DummyURL()

        def begin(self):
            raise AssertionError("startup should not bootstrap when disabled")

    monkeypatch.setattr("app.core.database.engine", _DummyEngine(), raising=False)
    monkeypatch.setattr(settings, "BOOTSTRAP_SQLITE_ON_STARTUP", False, raising=False)
    await on_startup()


def test_fresh_schema_uses_fixed_connector_enum():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(
            text(
                "INSERT INTO charging_stations (id, name, address, city, state, country, postal_code, location, status, is_public) "
                "VALUES (:id, :name, :address, :city, :state, :country, :postal_code, :location, :status, :is_public)"
            ),
            {
                "id": "22222222-2222-2222-2222-222222222222",
                "name": "Test Station",
                "address": "1 Main St",
                "city": "Test City",
                "state": "TS",
                "country": "US",
                "postal_code": "00000",
                "location": "SRID=4326;POINT(0 0)",
                "status": "AVAILABLE",
                "is_public": True,
            },
        )
        conn.execute(
            text(
                "INSERT INTO charging_connectors (id, station_id, identifier, connector_type, max_power_kw, current_type, status) "
                "VALUES (:id, :station_id, :identifier, :connector_type, :max_power_kw, :current_type, :status)"
            ),
            {
                "id": "11111111-1111-1111-1111-111111111111",
                "station_id": "22222222-2222-2222-2222-222222222222",
                "identifier": "Plug-1",
                "connector_type": "CHADEMO",
                "max_power_kw": 50,
                "current_type": "DC",
                "status": "AVAILABLE",
            },
        )

        value = conn.execute(
            text("SELECT connector_type FROM charging_connectors WHERE identifier = 'Plug-1'")
        ).scalar_one()

    assert value == "CHADEMO"


def test_enum_migration_rewrites_legacy_values(monkeypatch):
    migration_path = Path(__file__).resolve().parents[1] / "alembic" / "versions" / "0006_fix_connector_type_enum.py"
    spec = importlib.util.spec_from_file_location("migration_0006_fix_connector_type_enum", migration_path)
    migration = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(migration)
    engine = create_engine("sqlite:///:memory:")

    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE vehicles (connector_type TEXT NOT NULL)"))
        conn.execute(text("CREATE TABLE charging_connectors (connector_type TEXT NOT NULL)"))
        conn.execute(text("INSERT INTO vehicles (connector_type) VALUES ('CHAdeMO')"))
        conn.execute(text("INSERT INTO charging_connectors (connector_type) VALUES ('CHAdeMO')"))

        monkeypatch.setattr(migration.op, "get_bind", lambda: conn)
        monkeypatch.setattr(migration.op, "execute", lambda stmt: conn.execute(stmt))
        migration.upgrade()

        vehicle_value = conn.execute(text("SELECT connector_type FROM vehicles")).scalar_one()
        connector_value = conn.execute(text("SELECT connector_type FROM charging_connectors")).scalar_one()

    assert vehicle_value == "CHADEMO"
    assert connector_value == "CHADEMO"
