from pydantic import BaseModel


class AccessCreate(BaseModel):
    user_id: int 
    solution_id: int