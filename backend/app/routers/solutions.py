from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.audit_writer import write_audit_event
from app.database import models
from app.database.db import get_async_session
from app.dependencies import get_current_user, require_admin
from app.events import EventName
from app.schemas.access import AccessCreate, AccessResponse
from app.schemas.solutions import CreateSolution, SolutionResponse, UpdateSolution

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



# Admin only. Creates a new solution (title, url, description).
# Refuses if a solution with the same url already exists.
@router_solutions.post("/", response_model=SolutionResponse, status_code=status.HTTP_201_CREATED)
async def create_solution(
    request: Request,
    solutions: CreateSolution,
    db: Annotated[AsyncSession, Depends(get_async_session)],
    admin: Annotated[models.User, Depends(require_admin)],
):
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

    await write_audit_event(
        event_name=EventName.SOLUTION_CREATED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=admin.id,
        actor_role=admin.role,
        target_type="solution",
        target_id=new_solution.id,
    )

    return new_solution



# Admin only. Gives one user access to one solution.
# Returns 404 if the user or solution doesn't exist,
# and 400 if the user already has that access.
@router_solutions.post("/access", response_model=AccessResponse,status_code=status.HTTP_201_CREATED)
async def grant_access(request: Request, data: AccessCreate, db: Annotated[AsyncSession, Depends(get_async_session)], admin: Annotated[models.User, Depends(require_admin)]):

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
        raise HTTPException(status_code=409, detail="Could not grant access due to a database constraint conflict")
    
    await db.refresh(granted_access)

    await write_audit_event(
        event_name=EventName.ACCESS_GRANTED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=admin.id,
        actor_role=admin.role,
        target_type="solution",
        target_id=granted_access.solution_id,
        details={"user_id": str(granted_access.user_id)},
    )

    return granted_access



# Returns assigned solutions for employees and the full catalogue for super admins.
@router_solutions.get("/mine", response_model=list[SolutionResponse], status_code=status.HTTP_200_OK)
async def user_access_solutions(db: Annotated[AsyncSession, Depends(get_async_session)], current_user: Annotated[models.User, Depends(get_current_user)]):
    
    if current_user.role == models.UserRole.SUPER_ADMIN:
        result = await db.execute(select(models.Solution))
        return result.scalars().all()

    launch_counts = (
        select(
            models.UsageEvent.solution_id,
            func.count(models.UsageEvent.id).label("launch_count"),
        )
        .where(models.UsageEvent.user_id == current_user.id)
        .group_by(models.UsageEvent.solution_id)
        .subquery()
    )

    result = await db.execute(
        select(models.Solution)
        .join(
            models.UserSolutionAccess,
            models.UserSolutionAccess.solution_id == models.Solution.id,
        )
        .outerjoin(
            launch_counts,
            launch_counts.c.solution_id == models.Solution.id,
        )
        .where(models.UserSolutionAccess.user_id == current_user.id)
        .order_by(
            func.coalesce(launch_counts.c.launch_count, 0).desc(),
            func.lower(models.Solution.title).asc(),
            models.Solution.id.asc(),
        )
    )
    return result.scalars().all()



@router_solutions.post("/{solution_id}/launch", status_code=status.HTTP_204_NO_CONTENT)
async def launch_solution(request: Request, solution_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], current_user: Annotated[models.User, Depends(get_current_user)]):
    solution = await db.get(models.Solution, solution_id)
    if solution is None:
        raise HTTPException(status_code=404, detail="Solution not found")

    if current_user.role != models.UserRole.SUPER_ADMIN:
        assignment_id = await db.scalar(
            select(models.UserSolutionAccess.id).where(
                models.UserSolutionAccess.user_id == current_user.id,
                models.UserSolutionAccess.solution_id == solution_id
            )
        )
        if assignment_id is None:
            # Record the blocked launch before raising the error
            await write_audit_event(
                event_name=EventName.AUTH_SOLUTION_ACCESS_DENIED,
                result="failure",
                request_id=request.state.request_id,
                actor_user_id=current_user.id,
                actor_role=current_user.role,
                target_type="solution",
                target_id=solution_id,
                error_code="access_not_granted",
                ip_address=request.client.host if request.client else None,
            )
            raise HTTPException(status_code=403, detail="You do not have access to this solution")

    # Read these before the commit, which may expire the loaded user
    user_id, role = current_user.id, current_user.role

    db.add(
        models.UsageEvent(
            user_id=current_user.id,
            solution_id=solution_id,
            request_id=request.state.request_id
        )
    )
    await db.commit()

    await write_audit_event(
        event_name=EventName.SOLUTION_LAUNCHED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=user_id,
        actor_role=role,
        target_type="solution",
        target_id=solution_id,
        ip_address=request.client.host if request.client else None,
    )



@router_solutions.patch("/{solution_id}", response_model=SolutionResponse, status_code=status.HTTP_200_OK)
async def edit_solution(request: Request, solution_id: UUID, data: UpdateSolution, db: Annotated[AsyncSession, Depends(get_async_session)], admin: Annotated[models.User, Depends(require_admin)]):
    solution = await db.get(models.Solution, solution_id)

    if solution is None:
        raise HTTPException(status_code=404, detail="Solution doesn't exist")

    updates = data.model_dump(exclude_unset=True)
    changed_fields: list[str] = []

    for key, value in updates.items():
        if value is None:
            raise HTTPException(status_code=422, detail=f"{key} cannot be null")

        if key == "url":
            value = str(value)

        if getattr(solution, key) != value:
            changed_fields.append(key)

        setattr(solution, key, value)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Solution URL already exists")

    await db.refresh(solution)

    if changed_fields:
        await write_audit_event(
            event_name=EventName.SOLUTION_UPDATED,
            result="success",
            request_id=request.state.request_id,
            actor_user_id=admin.id,
            actor_role=admin.role,
            target_type="solution",
            target_id=solution_id,
            details={"fields": changed_fields},
        )

    return solution




# Delete solution
@router_solutions.delete("/{solution_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_solution(
    request: Request,
    solution_id: UUID,
    db: Annotated[AsyncSession, Depends(get_async_session)],
    admin: Annotated[models.User, Depends(require_admin)],
):
    solution = await db.get(models.Solution, solution_id)

    if solution is None:
        raise HTTPException(status_code=404, detail="Solution not found")

    await db.execute(
        delete(models.UserSolutionAccess).where(
            models.UserSolutionAccess.solution_id == solution_id
        )
    )
    await db.delete(solution)
    await db.commit()

    await write_audit_event(
        event_name=EventName.SOLUTION_DELETED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=admin.id,
        actor_role=admin.role,
        target_type="solution",
        target_id=solution_id,
    )


# Delete user's solution access
@router_solutions.delete("/access/{user_id}/{solution_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_solution(request: Request, user_id: UUID, solution_id: UUID, db: Annotated[AsyncSession, Depends(get_async_session)], admin: Annotated[models.User, Depends(require_admin)]):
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

    await write_audit_event(
        event_name=EventName.ACCESS_REVOKED,
        result="success",
        request_id=request.state.request_id,
        actor_user_id=admin.id,
        actor_role=admin.role,
        target_type="solution",
        target_id=solution_id,
        details={"user_id": str(user_id)},
    )