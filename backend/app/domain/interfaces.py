from abc import ABC, abstractmethod
from typing import Generic, TypeVar, Optional, List, Any

T = TypeVar("T")


class IRepository(ABC, Generic[T]):
    """Generic interface for repositories. All concrete repositories inherit from this."""

    @abstractmethod
    async def get_by_id(self, id: Any) -> Optional[T]:
        """Retrieve an entity by its identifier."""
        pass

    @abstractmethod
    async def list_all(self, skip: int = 0, limit: int = 100) -> List[T]:
        """List entities with pagination."""
        pass

    @abstractmethod
    async def create(self, entity: T) -> T:
        """Create and save a new entity."""
        pass

    @abstractmethod
    async def update(self, id: Any, entity: T) -> T:
        """Update an existing entity."""
        pass

    @abstractmethod
    async def delete(self, id: Any) -> bool:
        """Delete an entity by its identifier."""
        pass
