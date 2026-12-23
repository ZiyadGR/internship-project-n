from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import (
    AnyHttpUrl,
    BaseModel,
    ConfigDict,
    StringConstraints,
    UrlConstraints,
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
