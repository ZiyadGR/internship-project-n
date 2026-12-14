from dotenv import load_dotenv
from datetime import datetime, timezone, timedelta
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import User, get_async_session

import os
import jwt

bearer = HTTPBearer()

load_dotenv()
SECRET_KEY = os.environ["SECRET_KEY"]

def create_token(user_id: int) -> str:
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(hours=1)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


async def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    session: AsyncSession = Depends(get_async_session),
) -> User:
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:  
        raise HTTPException(401, "Invalid or expired token")

    user = await session.get(User, int(payload["sub"]))
    if not user:
        raise HTTPException(401, "User not found")
    return user