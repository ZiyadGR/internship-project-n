from datetime import datetime, timezone
from uuid import UUID

from pydantic import BaseModel, ConfigDict, field_validator


class AuditEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    timestamp: datetime
    actor_user_id: UUID | None
    actor_role: str | None
    action: str
    target_type: str | None
    target_id: UUID | None
    result: str
    error_code: str | None
    request_id: UUID
    ip_address: str | None
    details: str | None

    @field_validator("timestamp")
    @classmethod
    def serialize_timestamp_in_utc(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class AuditEventPage(BaseModel):
    items: list[AuditEventResponse]
    total: int
    limit: int
    offset: int