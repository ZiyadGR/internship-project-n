import re
import unicodedata
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.audit_writer import write_audit_event
from app.auth import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)
from app.database import models
from app.database.db import get_async_session
from app.dependencies import get_current_user, require_admin
from app.events import EventName
from app.limiter import limiter
from app.schemas.config import settings
from app.schemas.solutions import SolutionResponse
from app.schemas.users import UpdateProfile, UpdateRole, UserCreate, UserResponse


def slugify_name(fullname: str) -> str:
    text = unicodedata.normalize("NFKD", fullname)
    text = text.encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-z0-9]+", ".", text.lower()).strip(".")[:25].strip(".")
    return text or "user"


async def generate_nickname(db: AsyncSession, fullname: str) -> str:
    base = slugify_name(fullname)
    candidate = base
    number = 2
    while True:
        result = await db.execute(
            select(models.User.id).where(models.User.nickname == candidate)
        )
        if result.scalar_one_or_none() is None:
            return candidate
        candidate = f"{base}{number}"
        number += 1


async def get_user_by_nickname(db: AsyncSession, nickname: str) -> models.User | None:
    clean = nickname.lstrip("@").lower()
    result = await db.execute(
        select(models.User).where(models.User.nickname == clean)
    )
    return result.scalar_one_or_none()



router_users = APIRouter()



# Return current user
@router_users.get("/me", response_model=UserResponse)
async def read_me(current_user: Annotated[models.User, Depends(get_current_user)]):
    return current_user



# Create user in database
@router_users.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/hour")
async def create_user(request: Request, user: UserCreate, db: Annotated[AsyncSession, Depends(get_async_session)]):
    result = await db.execute(
        select(models.User).where(func.lower(models.User.email) == user.email.lower())
    )
    if result.scalar_one_or_none():
        await write_audit_event(
            event_name=EventName.AUTH_SIGNUP,
            result="failure",
            request_id=request.state.request_id,
            error_code="email_already_registered",
        )
        raise HTTPException(status_code=400, detail="Email already registered")


    new_user = models.User(
        fullname=user.fullname,
        email=user.email.lower(),
        department=user.department,
        nickname=await generate_nickname(db, user.fullname),
        password_hash=await run_in_threadpool(hash_password, user.password)
    )

    db.add(new_user)
    try:
        await db.commit()

    except IntegrityError:
        await db.rollback()
        await write_audit_event(
            event_name=EventName.AUTH_SIGNUP,
            result="failure",
            request_id=request.state.request_id,
            error_code="email_or_nickname_conflict",
        )
        raise HTTPException(
            status_code=409,
            detail="Email or nickname already taken, please try again"
        )

    await db.refresh(new_user)

    await write_audit_event(
        event_name=EventName.AUTH_SIGNUP,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=new_user.id,
        actor_role=new_user.role,
    )

    return new_user



# User logins
@router_users.post("/token", response_model=UserResponse)
@limiter.limit("5/minute")
async def login(request: Request, response: Response ,form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: Annotated[AsyncSession, Depends(get_async_session)]):
    
    result = await db.execute(
        select(models.User).where(func.lower(models.User.email) == form_data.username.lower())
    )

    user = result.scalar_one_or_none()

    if user is None or not await run_in_threadpool(verify_password, form_data.password, user.password_hash):

        await write_audit_event(
            event_name=EventName.AUTH_LOGIN,
            result="failure",
            request_id=request.state.request_id,
            target_type="user",
            target_id=user.id if user else None,
            error_code="invalid_credentials",
            ip_address=request.client.host if request.client else None,
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    token = create_access_token({"sub": str(user.id)})
    
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age=settings.access_token_expire_minutes * 60,
        path="/"
    )

    await write_audit_event(
        event_name=EventName.AUTH_LOGIN,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=user.id,
        actor_role=user.role,
        ip_address=request.client.host if request.client else None,
    )

    return user



# User log out 
@router_users.post("/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("access_token")
    subject = verify_access_token(token) if token else None

    actor_user_id = None

    if subject:
        try:
            actor_user_id = UUID(subject)

        except ValueError:
            pass


    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
    )

    if actor_user_id:
        await write_audit_event(
            event_name=EventName.AUTH_LOGOUT,
            result="success",
            request_id=request.state.request_id,
            actor_user_id=actor_user_id,
            ip_address=request.client.host if request.client else None
        )

    return {"message": "Logged out"}


# Shows user with the id 
@router_users.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalars().first()
    if user:
        return user
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")



# Return all users in database
@router_users.get("/", response_model=list[UserResponse])
async def get_users(db: Annotated [AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.User))
    users = result.scalars().all()
    return users



# Retrieving specific user's assigned solutions as an administrator
@router_users.get("/{user_id}/solutions", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def get_user_solution(user_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    user = await db.get(models.User, user_id)

    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    solutions = await db.execute(
        select(models.Solution)
        .join(models.UserSolutionAccess, models.Solution.id == models.UserSolutionAccess.solution_id)
        .where(models.UserSolutionAccess.user_id == user_id)
        )

    result = solutions.scalars().all()
    return result




# Admin only. Update user role to either Default or super_admin
@router_users.patch("/{user_id}/role", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def update_role(user_id: UUID, request: Request, data: UpdateRole, db: Annotated[AsyncSession, Depends(get_async_session)], admin: Annotated[models.User, Depends(require_admin)]):
    user = await db.get(models.User, user_id)

    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if user.id == admin.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot change your own role")

    old_role = user.role
    user.role = data.role

    await db.commit()
    await db.refresh(user)

    if old_role != user.role:
        await write_audit_event(
            event_name=EventName.USER_ROLE_CHANGED,
            result="success",
            request_id=request.state.request_id,
            actor_user_id=admin.id,
            actor_role=admin.role,
            target_type="user",
            target_id=user.id,
            details={
                "old_role": old_role,
                "new_role": user.role,
            },
        )

    return user



@router_users.patch("/me", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def update_profile(
    request: Request,
    data: UpdateProfile,
    db: Annotated[AsyncSession, Depends(get_async_session)],
    current_user: Annotated[models.User, Depends(get_current_user)]
):
    actor_user_id = current_user.id
    actor_role = current_user.role
    changes = data.model_dump(exclude_unset=True)
    changed_fields = [
        field for field, value in changes.items()
        if getattr(current_user, field) != value
    ]

    for field, value in changes.items():
        setattr(current_user, field, value)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        if "nickname" not in changes:
            raise

        await write_audit_event(
            event_name=EventName.USER_PROFILE_UPDATED,
            result="failure",
            request_id=request.state.request_id,
            actor_user_id=actor_user_id,
            actor_role=actor_role,
            error_code="nickname_conflict",
            details={"fields": changed_fields}
        )
        raise HTTPException(status_code=409, detail="That nickname is already in use.")

    await db.refresh(current_user)

    if changed_fields:
        await write_audit_event(
            event_name=EventName.USER_PROFILE_UPDATED,
            result="success",
            request_id=request.state.request_id,
            actor_user_id=actor_user_id,
            actor_role=actor_role,
            details={"fields": changed_fields}
        )

    return current_user


# Admin only. Delete user from database
@router_users.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(request: Request, user_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], admin: Annotated[models.User, Depends(require_admin)]):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")

    user = await db.get(models.User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    await db.execute(
        delete(models.UserSolutionAccess).where(models.UserSolutionAccess.user_id == user_id)
    )
    
    await db.delete(user)
    await db.commit()
    
    await write_audit_event(
        event_name=EventName.USER_DELETED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=admin.id,
        actor_role=admin.role,
        target_type="user",
        target_id=user_id,
    )
