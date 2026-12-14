from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class SolutionBase(BaseModel):
    title: str = Field(min_length=1, max_length=50)
    tags: str = Field(min_length=1, max_length=25)



class CreateSolution(SolutionBase):
    id: str
    url: str
    description: str = Field(min_length=1, max_length=2048)
    created_at: datetime



class SolutionResponse(SolutionBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    url: str
    description: str = Field(min_length=1, max_length=2048)
    created_at: datetime













