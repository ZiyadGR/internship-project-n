from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import models
from app.database.db import get_async_session
from app.schemas.solutions import SolutionResponse, CreateSolution, UpdateSolution
from app.schemas.access import AccessCreate, AccessResponse
from app.dependencies import require_admin, get_current_user
from sqlalchemy.exc import IntegrityError


router_solutions = APIRouter()


@router_solutions.get("/access", response_model=list[AccessResponse])
async def list_access(db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.UserSolutionAccess))
    return result.scalars().all()



# Admin only. Returns ALL solutions. Used by the admin pages.
@router_solutions.get("/", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def get_solutions(db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.Solution))
    solutions = result.scalars().all()
    return solutions



# To retrieve all solution access assignements
@router_solutions.get("/access", response_model=list[AccessResponse], status_code=status.HTTP_200_OK)
async def get_assignments_access(db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.UserSolutionAccess))
    solutions = result.scalars().all()
    return solutions




# Admin only. Creates a new solution (title, url, description).
# Refuses if a solution with the same url already exists.
@router_solutions.post("/", response_model=SolutionResponse, status_code=status.HTTP_201_CREATED)
async def create_solution(solutions: CreateSolution, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(select(models.Solution).where(models.Solution.url == str(solutions.url)))

    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Solution already exists")

    new_solution = models.Solution(
        title = solutions.title,
        url = str(solutions.url),
        description =  solutions.description,
    )

    db.add(new_solution)
    try:
        await db.commit()

    except IntegrityError:
        
        await db.rollback()
        raise HTTPException(status_code=400, detail="Solution already exists")
    
    await db.refresh(new_solution)
    return new_solution



# Admin only. Gives one user access to one solution.
# Returns 404 if the user or solution doesn't exist,
# and 400 if the user already has that access.
@router_solutions.post("/access", response_model=AccessResponse,status_code=status.HTTP_201_CREATED)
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

    try:   
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Could not grant access due to a database contraint conflict")
    
    await db.refresh(granted_access)

    return granted_access



# Returns only the solutions that the logged-in user was given.
@router_solutions.get("/mine", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def user_access_solutions(db: Annotated[AsyncSession, Depends(get_async_session)], current_user: Annotated[models.User, Depends(get_current_user)]):
    if current_user.role == models.UserRole.SUPER_ADMIN:
        result = await db.execute(select(models.Solution))
        return result.scalars().all()

    result = await db.execute(
        select(models.Solution)
        .join(models.UserSolutionAccess, models.UserSolutionAccess.solution_id == models.Solution.id)
        .where(models.UserSolutionAccess.user_id == current_user.id)
    )
    return result.scalars().all()



@router_solutions.patch("/{solution_id}", response_model=SolutionResponse ,status_code=status.HTTP_200_OK)
async def edit_solution(solution_id: UUID, data: UpdateSolution, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    solution = await db.get(models.Solution, solution_id)

    if solution is None:
        raise HTTPException(status_code=404, detail="Solution doesn't exist")

    updates = data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        if value is None:
            raise HTTPException(
                status_code=422,
                detail=f"{key} cannot be null"
            )

        if key == "url":
            value = str(value)

        setattr(solution, key, value)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Solution URL already exists"
        )

    await db.refresh(solution)
    return solution




# Delete solution
@router_solutions.delete("/{solution_id}", status_code=status.HTTP_200_OK)
async def delete_solution(solution_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    
    result = await db.get(models.Solution, solution_id)
    
    if result is None:
        raise HTTPException(status_code=404, detail="Solution not found")

    await db.execute(
        delete(models.UserSolutionAccess).where(models.UserSolutionAccess.solution_id == solution_id)
    )
    await db.delete(result)
    await db.commit()



# Delete user's solution access
@router_solutions.delete("/access/{user_id}/{solution_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_solution(user_id: UUID, solution_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], _admin: Annotated[models.User, Depends(require_admin)]):
    result = await db.execute(
        select(models.UserSolutionAccess).where(
            models.UserSolutionAccess.user_id == user_id,
            models.UserSolutionAccess.solution_id == solution_id
        )
    )
    access = result.scalar_one_or_none()

    if access is None:
        raise HTTPException(status_code=404, detail="Access not found")

    await db.delete(access)
    await db.commit()