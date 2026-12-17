from collections.abc import AsyncIterator
from pathlib import Path

from sqlalchemy import event, inspect
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import (AsyncSession, async_sessionmaker, create_async_engine)

from app.database.models import Base
from app.schemas.config import settings

BASE_DIR = Path(__file__).resolve().parent.parent
DATABASE_URL = settings.database_url or f"sqlite+aiosqlite:///{BASE_DIR / 'database.db'}"

engine = create_async_engine(DATABASE_URL)


@event.listens_for(engine.sync_engine, "connect")
def enable_sqlite_foreign_keys(dbapi_conn, _record):
    if engine.url.get_backend_name() != "sqlite":
        return
    cursor = dbapi_conn.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def init_db() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        if engine.url.get_backend_name() == "sqlite":
            # create_all does not add columns to existing tables. Preserve all
            # existing accounts when upgrading the original SQLite schema.
            await conn.run_sync(ensure_department_column)


def ensure_department_column(conn: Connection) -> None:
    columns = {column["name"] for column in inspect(conn).get_columns("users")}
    if "department" not in columns:
        conn.exec_driver_sql(
            "ALTER TABLE users ADD COLUMN department VARCHAR(100) "
            "NOT NULL DEFAULT 'Unspecified'"
        )


async def get_async_session() -> AsyncIterator[AsyncSession]:
    async with AsyncSessionLocal() as session:
        yield session
