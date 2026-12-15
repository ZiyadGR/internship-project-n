from typing import Annotated

from fastapi import Depends, HTTPException, status, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import models
from app.auth import verify_access_token, oauth2_scheme
from app.database.db import get_async_session
from uuid import UUID

async def get_current_user(request: Request, token: Annotated[str, Depends(oauth2_scheme)], db: Annotated[AsyncSession, Depends(get_async_session)]):
    
    credentials_error = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Invalid or expired token",
    headers={"WWW-Authenticate": "Bearer"}
    )

    token = request.cookies.get("access_token") or token
    if token is None:
        raise credentials_error
    
    user_id = verify_access_token(token)

    if user_id is None:
        raise credentials_error
    try:
        user_uuid = UUID(user_id)
    except (TypeError, ValueError):
        raise credentials_error
    result = await db.execute(select(models.User).where(models.User.id == user_uuid))

    user = result.scalars().first()

    if not user:
        raise credentials_error
    return user



async def require_admin(current_user: Annotated[models.User, Depends(get_current_user)]) -> models.User:
    if (current_user.role != models.UserRole.SUPER_ADMIN):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Admins access only")
    return current_user