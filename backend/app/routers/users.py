from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import models
from auth import hash_password
from database.db import get_async_session
from schemas.user import UserCreate
from schemas.user_solutions import UserOut

router = APIRouter()


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def create_user(
    data: UserCreate,
    db: Annotated[AsyncSession, Depends(get_async_session)],
):
    result = await db.execute(
        select(models.User).where(models.User.email == data.email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        fullname=data.fullname,
        email=data.email,
        password_hash=hash_password(data.password),

    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user