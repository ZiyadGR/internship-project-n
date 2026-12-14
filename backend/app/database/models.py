from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    String,
    Integer,
    ForeignKey,
    Text,
    UniqueConstraint
)
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    relationship
)
from sqlalchemy import (
    DateTime,
    String,
    Integer,
    ForeignKey,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    relationship,
)


class UserRole:
    DEFAULT = "Default"
    SUPER_ADMIN = "super_admin"


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    fullname: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    email: Mapped[str] = mapped_column(
        String(120), unique=True, nullable=False
    )
    password_hash: Mapped[str] = mapped_column(
        String(200), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
    role: Mapped[str] = mapped_column(
        String(20),
        default=UserRole.DEFAULT,
        nullable=False
    )

    # Access assignments belonging to this user
    solution_access: Mapped[list["UserSolutionAccess"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan"
    )


class Solution(Base):
    __tablename__ = "solutions"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    tags: Mapped[str] = mapped_column(
        String(25)
    )
    title: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    url: Mapped[str] = mapped_column(
        String(2048), nullable=False
    )
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


    # Employees who have access to this solution
    employee_access: Mapped[list["UserSolutionAccess"]] = relationship(
        back_populates="solution",
        cascade="all, delete-orphan"
    )


class UserSolutionAccess(Base):
    __tablename__ = "user_solution_access"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "solution_id",
            name="uq_user_solution_access"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )
    solution_id: Mapped[int] = mapped_column(
        ForeignKey("solutions.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    granted_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc) 
    )



    user: Mapped["User"] = relationship(back_populates="solution_access")
    solution: Mapped["Solution"] = relationship(back_populates="employee_access")
