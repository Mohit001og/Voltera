import asyncio

from sqlalchemy import select, func

from app.core.database import AsyncSessionLocal
from app.repositories.models import VehicleCatalogModel


async def main() -> None:
    async with AsyncSessionLocal() as db:
      count_result = await db.execute(select(func.count()).select_from(VehicleCatalogModel))
      count = count_result.scalar_one()
      print(f"vehicle_catalog row count: {count}")

      sample_result = await db.execute(
          select(VehicleCatalogModel)
          .order_by(VehicleCatalogModel.make, VehicleCatalogModel.model)
          .limit(5)
      )
      rows = sample_result.scalars().all()
      for row in rows:
          print(
              {
                  "id": str(row.id),
                  "make": row.make,
                  "model": row.model,
                  "battery_capacity_kwh": float(row.battery_capacity_kwh) if row.battery_capacity_kwh is not None else None,
                  "range_km": float(row.range_km) if row.range_km is not None else None,
                  "price_inr_lakh": float(row.price_inr_lakh) if row.price_inr_lakh is not None else None,
                  "connector_type": row.connector_type,
              }
          )


if __name__ == "__main__":
    asyncio.run(main())
