from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import models
from app.auth import hash_password
from app.database.db import get_async_session
from app.schemas.solutions import SolutionResponse, CreateSolution
from app.dependencies import require_admin

router_solutions = APIRouter()

@router_solutions.get("/solutions", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def get_solutions(db: Annotated[AsyncSession, Depends(get_async_session)]):
    result = await db.execute(select(models.Solution))
    solution = result.scalars().all()
    return solution



@router_solutions.post("/solutions", response_model=CreateSolution, status_code= status.HTTP_201_CREATED)
async def create_solution(solutions: CreateSolution, db: Annotated[AsyncSession, Depends(get_async_session)]):
    result = await db.execute(
        select(models.Solution).where(models.Solution.url == solutions.url)
    )

    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Solution already exists")

    new_solution = models.Solution(
        title = solutions.title,
        url = solutions.url,
        description =  solutions.description,
    )


    db.add(new_solution)
    await db.commit()
    await db.refresh(new_solution)

    return new_solution
