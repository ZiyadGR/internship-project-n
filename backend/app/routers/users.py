from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import models
from app.dependencies import get_current_user, require_admin
from app.auth import hash_password, verify_password, create_access_token
from app.database.db import get_async_session
from app.schemas.users import UserCreate, Token, UserResponse
from app.schemas.config import Settings


router_users = APIRouter()


@router_users.post("/signup", response_model=UserCreate, status_code=status.HTTP_201_CREATED)
async def create_user(
    user: UserCreate,
    db: Annotated[AsyncSession, Depends(get_async_session)],
):
    result = await db.execute(
        select(models.User).where(func.lower(models.User.email) == user.email.lower())
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        fullname=user.fullname,
        email=user.email.lower(),
        password_hash=hash_password(user.password),

    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    return new_user


@router_users.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[AsyncSession, Depends(get_async_session)],
):
    result = await db.execute(
        select(models.User).where(func.lower(models.User.email) == form_data.username.lower())
    )
    user = result.scalar_one_or_none()

    if user is None or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token({"sub": str(user.id)})
    return Token(access_token=token, token_type="bearer")


@router_users.get("/me", response_model=UserResponse)
async def read_me(current_user: Annotated[models.User, Depends(get_current_user)]):
    return current_user


@router_users.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: int, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalars().first()
    if user:
        return user
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")


@router_users.get("/", response_model=list[UserResponse])
async def get_users(db: Annotated [AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.User))
    users = result.scalars().all()
    return users


