import json
import logging
from typing import Literal
from uuid import UUID

from sqlalchemy.exc import SQLAlchemyError

from app.database.db import AsyncSessionLocal
from app.database.models import AuditEvent
from app.events import EventName

logger = logging.getLogger(__name__)

# The code is a reusable function for saving one audit event. 
# A route will call it after something happens, such as a login attempt or a role change.


async def write_audit_event(
    *,
    event_name: EventName,
    result: Literal["success", "failure"],
    request_id: UUID,
    actor_user_id: UUID | None = None,
    actor_role: str | None = None,
    target_type: str | None = None,
    target_id: UUID | None = None,
    error_code: str | None = None,
    ip_address: str | None = None,
    details: dict[str, object] | None = None
) -> bool:
    try:
        async with AsyncSessionLocal.begin() as session:
            session.add(
                AuditEvent(
                    action=event_name.value,
                    result=result,
                    request_id=request_id,
                    actor_user_id=actor_user_id,
                    actor_role=actor_role,
                    target_type=target_type,
                    target_id=target_id,
                    error_code=error_code,
                    ip_address=ip_address,
                    details=json.dumps(details) if details is not None else None
                )
            )
    except (SQLAlchemyError, TypeError, ValueError) as exc:
        logger.error(
            "Audit write failed for action=%s request_id=%s error=%s",
            event_name.value,
            request_id,
            type(exc).__name__,
        )
        return False

    return True