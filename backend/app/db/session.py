import logging
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.config import settings

logger = logging.getLogger("interloc.db")

# Convert standard postgresql:// to postgresql+asyncpg:// if needed
db_url = settings.DATABASE_URL
if db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)

# Ensure sslmode=require is properly handled for asyncpg if present
# asyncpg expects ssl=True or ssl='require' in connect_args or query params
connect_args = {}
if "sslmode=require" in db_url:
    # Strip sslmode from query string to avoid asyncpg unrecognized parameter error
    db_url = db_url.replace("?sslmode=require", "").replace("&sslmode=require", "")
    connect_args["ssl"] = "require"

engine = create_async_engine(
    db_url,
    echo=settings.ENV == "development" and settings.LOG_LEVEL == "debug",
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    connect_args=connect_args
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency that yields an async database session per request."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception as exc:
            await session.rollback()
            logger.error("Database transaction rolled back due to error: %s", str(exc))
            raise
        finally:
            await session.close()
