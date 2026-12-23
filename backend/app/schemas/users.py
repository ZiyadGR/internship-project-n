from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    field_validator,
)

# Strips spaces first, so "   " is refused
FullName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
Department = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class UserBase(BaseModel):
    fullname: FullName
    email: EmailStr = Field(max_length=120)



# Login Request
class UserLogin(BaseModel):
    email: EmailStr
    password: str



# Signup Request
class UserCreate(UserBase):
    department: Department
    password: str = Field(min_length=8, max_length=128)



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
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    fullname: str | None = Field(default=None, min_length=1, max_length=50)
    department: str | None = Field(default=None, min_length=1, max_length=100)
    nickname: str | None = Field(default=None, min_length=1, max_length=30, pattern=r"^[a-z0-9]+(?:\.[a-z0-9]+)*$")

    @field_validator("fullname", "department", "nickname")
    @classmethod
    def reject_null(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("Profile fields cannot be null")
        return value


# Token JWT
class Token(BaseModel):
    access_token: str
    token_type: str