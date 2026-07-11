import os
import logging
from datetime import datetime, timezone
from uuid import UUID
from typing import Any, Dict, List, Optional
import httpx
from sqlalchemy import func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.repositories.models import (
    ChargingNetworkModel,
    ChargingStationModel,
    ChargingConnectorModel,
)

# Setup dedicated logger for Ingestion failures & statistics
logger = logging.getLogger("ingestion")
logger.setLevel(logging.INFO)

# Prevent duplicate handlers if log is run multiple times
if not logger.handlers:
    # Logger to file
    file_handler = logging.FileHandler("ingestion.log")
    file_handler.setFormatter(
        logging.Formatter("%(asctime)s [%(levelname)s] Ingestion: %(message)s")
    )
    logger.addHandler(file_handler)
    
    # Logger to console
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(
        logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
    )
    logger.addHandler(console_handler)


class OpenChargeMapIngestor:
    """Ingestion module client that polls POIs from Open Charge Map API, transforms them,

    validates parameters, filters duplicates, and upserts them into PostgreSQL.
    """
    API_URL = "https://api.openchargemap.io/v3/poi/"
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.api_key = os.getenv("OPEN_CHARGE_MAP_API_KEY", "")

    async def get_last_update_timestamp(self) -> Optional[datetime]:
        """Finds the maximum updated_at timestamp across stations to support incremental syncing."""
        result = await self.db.execute(
            select(func.max(ChargingStationModel.updated_at))
        )
        max_time = result.scalar()
        if max_time:
            # Ensure it is timezone-aware UTC
            return max_time.replace(tzinfo=timezone.utc)
        return None

    async def fetch_pois(
        self, modified_since: Optional[datetime], limit: int = 100
    ) -> List[dict]:
        """Downloads POIs modified since the last check from OCM API."""
        params: Dict[str, Any] = {
            "output": "json",
            "maxresults": limit,
            "countrycode": "US", # Target US bounds for consistency
            "compact": "false",  # Retrieve detailed connectors configuration
            "verbose": "false",
        }
        
        if self.api_key:
            params["key"] = self.api_key
            
        if modified_since:
            # format as ISO 8601 string
            params["modifiedsince"] = modified_since.isoformat()

        logger.info(f"Querying Open Charge Map POIs (modified since: {modified_since})...")
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.get(self.API_URL, params=params)
                if response.status_code != 200:
                    logger.error(f"OCM API error: status {response.status_code}, body: {response.text}")
                    response.raise_for_status()
                return response.json()
            except Exception as e:
                logger.error(f"Failed to fetch data from Open Charge Map API: {str(e)}")
                raise

    def transform_and_validate(self, poi: dict) -> tuple[dict, List[dict]]:
        """Maps OCM JSON properties to our schema models and asserts constraint rules."""
        poi_id = str(poi.get("ID", ""))
        if not poi_id:
            raise ValueError("POI missing external ID")

        # 1. Address Info
        addr = poi.get("AddressInfo")
        if not addr:
            raise ValueError(f"POI {poi_id} missing AddressInfo block")

        name = addr.get("Title", "").strip()
        address = addr.get("AddressLine1", "").strip()
        city = addr.get("Town", "").strip()
        state = addr.get("StateOrProvince", "").strip()
        postal_code = addr.get("Postcode", "").strip()
        lat = addr.get("Latitude")
        lon = addr.get("Longitude")

        if not (name and address and city and state and postal_code and lat is not None and lon is not None):
            raise ValueError(f"POI {poi_id} failed mandatory address/coordinates check")

        # Get country from AddressInfo
        country = "United States"
        if addr.get("Country") and isinstance(addr["Country"], dict):
            country = addr["Country"].get("Title", "United States")

        # 2. Status Mapping
        status_info = poi.get("StatusType")
        status_str = "AVAILABLE"
        if status_info:
            status_title = status_info.get("Title", "").upper()
            if "FAIL" in status_title or "BROKEN" in status_title:
                status_str = "OFFLINE"
            elif "USE" in status_str or "OCCUPIED" in status_title:
                status_str = "IN_USE"

        # 3. Operator/Network Mapping
        operator = poi.get("OperatorInfo")
        network_data = {}
        if operator and operator.get("Title"):
            op_title = operator.get("Title").strip()
            op_id = str(operator.get("ID", ""))
            network_data = {
                "external_id": op_id,
                "name": op_title,
                "code": f"NET_{op_id}",
                "website": operator.get("WebsiteURL"),
            }

        station_data = {
            "external_id": poi_id,
            "name": name,
            "address": address,
            "city": city,
            "state": state,
            "country": country,
            "postal_code": postal_code,
            "latitude": float(lat),
            "longitude": float(lon),
            "status": status_str,
            "is_public": poi.get("UsageType", {}).get("IsPayAtLocation", True) is not False,
            "access_hours": addr.get("AccessComments"),
        }

        # 4. Connectors
        connectors_in = poi.get("Connections", [])
        connectors_data = []
        for idx, conn in enumerate(connectors_in):
            conn_type_info = conn.get("ConnectionType", {})
            conn_type_title = conn_type_info.get("Title", "").upper()
            
            # Map connector enums
            connector_str = "TYPE2"
            if "NACS" in conn_type_title or "TESLA" in conn_type_title:
                connector_str = "NACS"
            elif "CCS" in conn_type_title:
                connector_str = "CCS1" if "1" in conn_type_title or "US" in conn_type_title else "CCS2"
            elif "CHA" in conn_type_title:
                connector_str = "CHAdeMO"
                
            max_power = conn.get("PowerKW")
            if max_power is not None:
                max_power = float(max_power)
            else:
                max_power = 50.0  # Safe default speed fallback

            # Current Type mapping (AC / DC)
            current_type_info = conn.get("CurrentType", {})
            current_title = current_type_info.get("Title", "").upper()
            current_str = "DC" if "DC" in current_title or max_power > 22.0 else "AC"

            connectors_data.append({
                "identifier": f"Plug_{idx + 1}",
                "connector_type": connector_str,
                "max_power_kw": max_power,
                "current_type": current_str,
                "voltage_v": conn.get("Voltage"),
                "amperage_a": conn.get("Amps"),
                "status": "AVAILABLE",
            })

        return {**station_data, "network": network_data}, connectors_data

    async def _upsert_network(self, net_data: dict) -> Optional[UUID]:
        """Lookup or create network model based on external identifier code."""
        if not net_data:
            return None
            
        ext_id = net_data["external_id"]
        res = await self.db.execute(
            select(ChargingNetworkModel).where(ChargingNetworkModel.external_id == ext_id)
        )
        network = res.scalars().first()
        
        if network:
            # Update network metadata
            network.name = net_data["name"]
            network.website = net_data["website"]
            return network.id
            
        # Check name uniqueness fallback
        name_res = await self.db.execute(
            select(ChargingNetworkModel).where(ChargingNetworkModel.name == net_data["name"])
        )
        network_name = name_res.scalars().first()
        if network_name:
            network_name.external_id = ext_id
            return network_name.id

        new_network = ChargingNetworkModel(
            external_id=ext_id,
            name=net_data["name"],
            code=net_data["code"],
            website=net_data["website"],
        )
        self.db.add(new_network)
        await self.db.flush()
        return new_network.id

    async def _save_poi_record(self, station_data: dict, connectors_data: List[dict]):
        """Upsert station record and overwrite connectors grid setup."""
        net_data = station_data.pop("network", {})
        network_id = await self._upsert_network(net_data)

        ext_id = station_data["external_id"]
        res = await self.db.execute(
            select(ChargingStationModel).where(ChargingStationModel.external_id == ext_id)
        )
        station = res.scalars().first()

        wkt_point = f"SRID=4326;POINT({station_data['longitude']} {station_data['latitude']})"

        if station:
            # Update attributes
            station.name = station_data["name"]
            station.address = station_data["address"]
            station.city = station_data["city"]
            station.state = station_data["state"]
            station.postal_code = station_data["postal_code"]
            station.location = wkt_point
            station.status = station_data["status"]
            station.is_public = station_data["is_public"]
            station.access_hours = station_data["access_hours"]
            station.network_id = network_id
            station_id = station.id
            
            # To clean stale connectors, delete existing connectors associated with station
            from sqlalchemy import delete
            await self.db.execute(
                delete(ChargingConnectorModel).where(ChargingConnectorModel.station_id == station_id)
            )
        else:
            # Create new station
            new_station = ChargingStationModel(
                external_id=ext_id,
                network_id=network_id,
                name=station_data["name"],
                address=station_data["address"],
                city=station_data["city"],
                state=station_data["state"],
                country=station_data["country"],
                postal_code=station_data["postal_code"],
                location=wkt_point,
                status=station_data["status"],
                is_public=station_data["is_public"],
                access_hours=station_data["access_hours"],
            )
            self.db.add(new_station)
            await self.db.flush()
            station_id = new_station.id

        # Insert new connectors
        for conn_data in connectors_data:
            db_conn = ChargingConnectorModel(
                station_id=station_id,
                identifier=conn_data["identifier"],
                connector_type=conn_data["connector_type"],
                max_power_kw=conn_data["max_power_kw"],
                current_type=conn_data["current_type"],
                voltage_v=conn_data["voltage_v"],
                amperage_a=conn_data["amperage_a"],
                status=conn_data["status"],
            )
            self.db.add(db_conn)

    async def ingest(self, limit: int = 100) -> dict:
        """Fetch POIs, validate properties, and commit database ingestion transaction."""
        success_count = 0
        failed_count = 0
        
        last_update = await self.get_last_update_timestamp()
        
        try:
            raw_pois = await self.fetch_pois(modified_since=last_update, limit=limit)
        except Exception as e:
            logger.critical(f"Ingestion aborted due to API query failure: {str(e)}")
            return {"status": "error", "error": str(e)}

        logger.info(f"Retrieved {len(raw_pois)} items from OCM API. Processing...")

        for poi in raw_pois:
            try:
                station_data, connectors_data = self.transform_and_validate(poi)
                await self._save_poi_record(station_data, connectors_data)
                success_count += 1
            except Exception as e:
                failed_count += 1
                logger.warning(f"Failed to ingest POI record: {str(e)}")

        await self.db.commit()
        
        summary = {
            "status": "success",
            "imported": success_count,
            "failed": failed_count,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        logger.info(f"Ingestion completed. Summary: {summary}")
        return summary
