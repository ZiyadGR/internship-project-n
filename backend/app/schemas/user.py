from pydantic import BaseModel, EmailStr, Field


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


# Token JWT
class Token(BaseModel):
    access_token: str
    token_type: str






