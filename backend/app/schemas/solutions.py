from pydantic import BaseModel, Field, ConfigDict, AnyHttpUrl
from datetime import datetime
from uuid import UUID



class SolutionBase(BaseModel):
    title: str = Field(min_length=1, max_length=50)



# Server sends
class CreateSolution(SolutionBase):
    url: AnyHttpUrl
    description: str = Field(min_length=1, max_length=2048)



# 
class UpdateSolution(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=50)
    url: AnyHttpUrl | None = None
    title: str | None = Field(default=None, min_length=1, max_length=2048)




# Server receive
class SolutionResponse(SolutionBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    url: str
    description: str | None
    created_at: datetime