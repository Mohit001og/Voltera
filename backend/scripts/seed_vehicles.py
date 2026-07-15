import asyncio
import csv
import os
from pathlib import Path
from typing import Any

from sqlalchemy import insert, select

from app.core.database import AsyncSessionLocal
from app.repositories.models import VehicleCatalogModel


CSV_CANDIDATES = [
    Path(__file__).resolve().parent / "EV_cars_India_2023.csv",
    Path(__file__).resolve().parents[1] / "EV_cars_India_2023.csv",
    Path(os.environ.get("VEHICLE_CSV_PATH", "")).expanduser() if os.environ.get("VEHICLE_CSV_PATH") else None,
]


def _first_existing_csv() -> Path | None:
    for candidate in CSV_CANDIDATES:
      if candidate and candidate.exists():
        return candidate
    return None


def _to_float(value: Any) -> float | None:
    if value is None:
        return None
    text = str(value).strip()
    if not text:
        return None
    cleaned = text.replace("₹", "").replace(",", "").replace("km", "").replace("kW", "").strip()
    try:
        return float(cleaned)
    except ValueError:
        return None


def _to_int(value: Any) -> int | None:
    numeric = _to_float(value)
    if numeric is None:
        return None
    return int(round(numeric))


def _pick(row: dict[str, str], *keys: str) -> str | None:
    for key in keys:
        value = row.get(key)
        if value is not None and str(value).strip():
            return str(value).strip()
    return None


def _normalize_connector(value: str | None) -> str:
    if not value:
        return "CCS2"
    normalized = value.strip().upper()
    if normalized in {"CHADEMO", "CHADEMO "}:
        return "CHADEMO"
    if normalized in {"CCS", "CCS2"}:
        return "CCS2"
    if normalized in {"TYPE 2", "TYPE2"}:
        return "TYPE2"
    if normalized in {"NACS", "TESLA"}:
        return "NACS"
    return normalized


async def main() -> None:
    csv_path = _first_existing_csv()
    if not csv_path:
        print("No EV_cars_India_2023.csv found. Set VEHICLE_CSV_PATH or place the file under backend/scripts/ or backend/.")
        return

    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = list(reader)

    records: list[dict[str, Any]] = []
    for idx, row in enumerate(rows):
        make = _pick(row, "make", "Make", "brand", "Brand")
        model = _pick(row, "model", "Model", "variant", "Variant")
        if not make or not model:
            continue

        records.append(
            {
                "make": make,
                "model": model,
                "variant": _pick(row, "variant", "Variant"),
                "body_type": _pick(row, "body_type", "Body Type", "type"),
                "battery_capacity_kwh": _to_float(_pick(row, "battery_capacity_kwh", "Battery Capacity (kWh)", "battery_kwh")),
                "usable_battery_kwh": _to_float(_pick(row, "usable_battery_kwh", "Usable Battery (kWh)")),
                "range_km": _to_float(_pick(row, "range_km", "Range (km)", "range")),
                "real_world_range_km": _to_float(_pick(row, "real_world_range_km", "Real World Range (km)")),
                "efficiency_wh_per_km": _to_float(_pick(row, "efficiency_wh_per_km", "Efficiency (Wh/km)")),
                "ac_charging_kw": _to_float(_pick(row, "ac_charging_kw", "AC Charging (kW)")),
                "dc_charging_kw": _to_float(_pick(row, "dc_charging_kw", "DC Charging (kW)")),
                "dc_charging_time_hours": _to_float(_pick(row, "dc_charging_time_hours", "DC Charging Time (hours)")),
                "connector_type": _normalize_connector(_pick(row, "connector_type", "Connector", "Charging Standard")),
                "price_inr_lakh": _to_float(_pick(row, "price_inr_lakh", "Price (INR Lakh)", "price")),
                "top_speed_kmph": _to_float(_pick(row, "top_speed_kmph", "Top Speed (kmph)", "top_speed")),
                "boot_space_litres": _to_float(_pick(row, "boot_space_litres", "Boot Space (litres)", "boot_space")),
                "power_kw": _to_float(_pick(row, "power_kw", "Power (kW)", "motor_power_kw")),
                "year": _to_int(_pick(row, "year", "Year")),
                "raw_source": row,
                "parse_notes": None,
            }
        )

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(VehicleCatalogModel.id))
        existing_count = len(existing.scalars().all())
        if existing_count:
            print(f"vehicle_catalog already has {existing_count} rows; skipping seed.")
            return

        if not records:
            print(f"No importable rows found in {csv_path}.")
            return

        await db.execute(insert(VehicleCatalogModel), records)
        await db.commit()

    print(f"Seeded {len(records)} vehicle catalog rows from {csv_path}.")


if __name__ == "__main__":
    asyncio.run(main())
