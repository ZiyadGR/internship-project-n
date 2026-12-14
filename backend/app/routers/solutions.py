from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import models
from app.auth import hash_password
from app.database.db import get_async_session
from app.schemas.solutions import SolutionResponse, CreateSolution
from app.schemas.access import AccessCreate
from app.dependencies import require_admin

router_solutions = APIRouter()

@router_solutions.get("/solutions", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def get_solutions(db: Annotated[AsyncSession, Depends(get_async_session)]):
    result = await db.execute(select(models.Solution))
    solution = result.scalars().all()
    return solution



@router_solutions.post("/solutions", response_model=CreateSolution, status_code=status.HTTP_201_CREATED)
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



@router_solutions.post("/solutions/access", status_code=status.HTTP_201_CREATED)
async def grant_access(data: AccessCreate, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):

    if not await db.get(models.User, data.user_id):
        raise HTTPException(status_code=404, detail="User not found")

    if not await db.get(models.Solution, data.solution_id):
        raise HTTPException(status_code=404, detail="Solution not found")


    result = await db.execute(
        select(models.UserSolutionAccess).where(
            models.UserSolutionAccess.user_id == data.user_id,
            models.UserSolutionAccess.solution_id == data.solution_id
        )
    )

    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Access already given")

    granted_access = models.UserSolutionAccess(
        user_id=data.user_id,
        solution_id=data.solution_id
    )
    db.add(granted_access)

    await db.commit()
    await db.refresh(granted_access)

    return granted_access


@router_solutions.get("/me")
async def user_solutions():
    pass