from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime


# User Response
class UserOut(BaseModel):
    model_config={"from_attributes": True}

    id: int
    fullname: str
    email: EmailStr
    created_at: datetime
    role: str

# Solution Response
class SolutionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    solution_name: str
    description: str | None = None

# Admin response
class Admin(UserOut):
    pass
