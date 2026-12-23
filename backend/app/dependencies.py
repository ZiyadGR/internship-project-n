from typing import Annotated
from uuid import UUID

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import APIKeyCookie, HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.audit_writer import write_audit_event
from app.auth import verify_access_token
from app.database import models
from app.database.db import get_async_session
from app.events import EventName
from app.server_logging import get_route_template

cookie_scheme = APIKeyCookie(name="access_token", auto_error=False)
bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(cookie_token: Annotated[str | None, Depends(cookie_scheme)], bearer: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)], db: Annotated[AsyncSession, Depends(get_async_session)]):
    
    credentials_error = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Invalid or expired token",
    headers={"WWW-Authenticate": "Bearer"}
    )

    token = cookie_token or (bearer.credentials if bearer is not None else None)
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



async def require_admin(request: Request, current_user: Annotated[models.User, Depends(get_current_user)]) -> models.User:
    if current_user.role != models.UserRole.SUPER_ADMIN:
        await write_audit_event(
            event_name=EventName.AUTH_ADMIN_ACCESS_DENIED,
            result="failure",
            request_id=request.state.request_id,
            actor_user_id=current_user.id,
            actor_role=current_user.role,
            error_code="admin_required",
            details={
                "method": request.method,
                "route": get_route_template(request),
            },
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admins access only",
        )

    return current_user
