from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from pydantic import (
    AnyHttpUrl,
    BaseModel,
    ConfigDict,
    StringConstraints,
    UrlConstraints,
    field_validator
)

SolutionUrl = Annotated[AnyHttpUrl, UrlConstraints(max_length=2048)]



Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2048)]


class SolutionBase(BaseModel):
    title: str



# Server sends
class CreateSolution(SolutionBase):
    title: Title
    url: SolutionUrl
    description: Description



class UpdateSolution(BaseModel):
    title: Title | None = None
    url: SolutionUrl | None = None
    description: Description | None = None




# Server receive
class SolutionResponse(SolutionBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    url: str
    description: str | None
    created_at: datetime
    icon_version: datetime | None = None

    

class SolutionStats(BaseModel):
    solution_id: UUID
    opens: int = 0
    unique_users: int = 0
    assigned: int = 0
    last_opened: datetime | None = None

    # SQLite drops the timezone, and the stored times are UTC
    @field_validator("last_opened")
    @classmethod
    def mark_as_utc(cls, value: datetime | None) -> datetime | None:
        if value is not None and value.tzinfo is None:
            return value.replace(tzinfo=UTC)
        return value
