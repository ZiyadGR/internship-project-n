from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from uuid import UUID



class UserBase(BaseModel):
    fullname: str = Field(min_length=1, max_length=50)
    email: EmailStr = Field(max_length=120)



# Login Request
class UserLogin(BaseModel):
    email: EmailStr
    password: str



# Signup Request
class UserCreate(UserBase):
    password: str = Field(min_length=8)



# User Response
class UserResponse(BaseModel):
    model_config={"from_attributes": True}

    id: UUID
    fullname: str
    email: EmailStr
    created_at: datetime
    role: str



# Admin response
class Admin(UserResponse):
    pass



# Token JWT
class Token(BaseModel):
    access_token: str
    token_type: str
