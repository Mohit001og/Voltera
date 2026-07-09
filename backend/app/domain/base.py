from datetime import datetime
from typing import Any, Dict
from pydantic import BaseModel, ConfigDict


class DomainEntity(BaseModel):
    """Base class for domain entities.

    Uses Pydantic v2. Domain entities are decoupled from database-specific representations.
    """
    id: Any = None
    created_at: datetime = datetime.utcnow()
    updated_at: datetime = datetime.utcnow()

    model_config = ConfigDict(from_attributes=True, validate_assignment=True)

    def to_dict(self) -> Dict[str, Any]:
        return self.model_dump()
