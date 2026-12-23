from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


# Access request
class AccessCreate(BaseModel):
    user_id: UUID 
    solution_id: UUID



# Access response
class AccessResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    solution_id: UUID
    granted_at: datetime