from fastapi import APIRouter, Depends, HTTPException
from pwdlib import PasswordHash
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import User, get_async_session
from app.schemas.user import UserOut, UserSignUp

router_signup = APIRouter()
hasher = PasswordHash.recommended()

@router_signup.post("/signup", response_model=UserOut)
async def signup(data: UserSignUp, session: AsyncSession = Depends(get_async_session)):
    query = select(User).where(or_(User.email == data.email))
    if await session.scalar(query):
        raise HTTPException(400, "User already exists")

    user = User(
        matricule=data.matricule,
        fullname=data.fullname,
        email=data.email,
        password=hasher.hash(data.password),  # never save the real one
    )
    session.add(user)
    await session.commit()
    return user