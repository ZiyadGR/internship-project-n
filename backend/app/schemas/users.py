from pydantic import BaseModel, EmailStr, Field 
from datetime import datetime
from uuid import UUID
from typing import Literal



class UserBase(BaseModel):
    fullname: str = Field(min_length=1, max_length=50)
    email: EmailStr = Field(max_length=120)



# Login Request
class UserLogin(BaseModel):
    email: EmailStr
    password: str



# Signup Request
class UserCreate(UserBase):
    department: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8)



# User Response
class UserResponse(BaseModel):
    model_config={"from_attributes": True}

    id: UUID
    fullname: str
    email: EmailStr
    department: str
    nickname: str
    created_at: datetime
    role: str



# Admin response
class Admin(UserResponse):
    pass



# Update role
class UpdateRole(BaseModel):
    role: Literal["Default", "super_admin"]



class UpdateProfile(BaseModel):
    fullname: str = Field(min_length=1, max_length=50)


# Token JWT
class Token(BaseModel):
    access_token: str
    token_type: str