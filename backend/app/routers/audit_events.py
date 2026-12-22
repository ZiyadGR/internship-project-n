from datetime import timezone
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import AwareDatetime
from sqlalchemy import and_, case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import models
from app.database.db import get_async_session
from app.dependencies import require_admin
from app.events import EventName
from app.schemas.audit_events import AuditEventPage

router_audit_events = APIRouter()


@router_audit_events.get("/audit-events", response_model=AuditEventPage)
async def list_audit_events(
    db: Annotated[AsyncSession, Depends(get_async_session)],
    _admin: Annotated[models.User, Depends(require_admin)],
    user_id: UUID | None = None,
    action: EventName | None = None,
    solution_id: UUID | None = None,
    start_at: AwareDatetime | None = None,
    end_at: AwareDatetime | None = None,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0, le=1000000)
    ):
    
    if start_at is not None and end_at is not None and start_at >= end_at:
        raise HTTPException(status_code=422, detail="start_at must be before end_at")

    event = models.AuditEvent
    filters = []

    if user_id is not None:
        access_recipient = case(
            (
                func.json_valid(event.details),
                func.json_extract(event.details, "$.user_id"),
            ),
            else_=None,
        )
        filters.append(
            or_(
                event.actor_user_id == user_id,
                and_(event.target_type == "user", event.target_id == user_id),
                access_recipient == str(user_id),
            )
        )

    if action is not None:
        filters.append(event.action == action.value)

    if solution_id is not None:
        filters.extend(
            [event.target_type == "solution", event.target_id == solution_id]
        )

    if start_at is not None:
        filters.append(event.timestamp >= start_at.astimezone(timezone.utc))

    if end_at is not None:
        filters.append(event.timestamp < end_at.astimezone(timezone.utc))

    total = await db.scalar(select(func.count()).select_from(event).where(*filters))

    rows = await db.scalars(
        select(event)
        .where(*filters)
        .order_by(event.timestamp.desc(), event.id.desc())
        .offset(offset)
        .limit(limit)
    )

    return {
        "items": rows.all(),
        "total": total,
        "limit": limit,
        "offset": offset,
    }