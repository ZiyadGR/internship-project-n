from fastapi import APIRouter, Depends, HTTPException
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database.db import User, get_async_session
from app.schemas.user import UserLogin, UserOut

router_login = APIRouter()
hasher = PasswordHash.recommended()

@router_login.post("/login", response_model=UserOut)
async def login(data: UserLogin, session: AsyncSession = Depends(get_async_session)):
    user = await session.scalar(select(User).where(User.email == data.email))
    if not user or not hasher.verify(data.password, user.password):
        raise HTTPException(401, "Wrong email or password")
    return user