from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import models
from auth import hash_password
from database.db import get_async_session
from schemas.user import UserCreate
from schemas.user_solutions import UserOut


