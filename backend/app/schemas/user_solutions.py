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
    
# Admin response
class Admin(UserOut):
    pass
