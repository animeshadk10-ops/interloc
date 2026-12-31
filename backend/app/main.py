import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy import text

from app.config import settings
from app.db.session import engine
from app.routes import auth, scan, community, intercept, manifest, metrics

# Configure structured logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("interloc.gateway")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle: handles database connection verification on startup."""
    logger.info("Initializing Interloc Intelligence Gateway on port %d...", settings.PORT)
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        logger.info("Database connectivity established with Neon PostgreSQL.")

        # Ensure active manifest and threat indicators exist
        from app.db.seed import seed_database
        await seed_database()
    except Exception as exc:
        logger.warning("Database connection check failed on startup: %s. Running in graceful degradation mode.", str(exc))

    yield

    logger.info("Shutting down Interloc Intelligence Gateway...")
    await engine.dispose()
    logger.info("Database connection pool disposed cleanly.")


app = FastAPI(
    title="Interloc Payment Defense Gateway",
    description="Dual-sided digital payment fraud detection: Consumer ScamShield & Bank Switch In-Flight Defense",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if settings.CORS_ORIGINS else ["*"],
    allow_origin_regex=r"^https://.*(vercel\.app|eclipseindia\.xyz)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Formats validation errors into clean, structured JSON."""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "VALIDATION_ERROR",
            "message": "Invalid request parameters.",
            "details": exc.errors()
        }
    )


# Health & Probes
@app.get("/healthz", tags=["Health"])
async def healthz():
    """Liveness probe for container orchestrators."""
    return {"status": "ok", "service": "interloc-gateway", "version": "1.0.0"}


@app.get("/readyz", tags=["Health"])
async def readyz():
    """Readiness probe verifying database connectivity."""
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        return {"status": "ready", "database": "connected"}
    except Exception as exc:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "not_ready", "error": str(exc)}
        )


@app.get("/", tags=["Health"])
async def root():
    """API Gateway root payload."""
    return {
        "service": "Interloc Payment Defense Ecosystem",
        "documentation": "/docs",
        "endpoints": {
            "auth": "/api/v1/auth",
            "scan": "/api/v1/scan",
            "community": "/api/v1/community",
            "intercept": "/api/v1/intercept",
            "client": "/api/v1/client",
            "metrics": "/api/v1/metrics"
        }
    }


# Mount API Routers
API_V1_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_V1_PREFIX)
app.include_router(scan.router, prefix=API_V1_PREFIX)
app.include_router(community.router, prefix=API_V1_PREFIX)
app.include_router(intercept.router, prefix=API_V1_PREFIX)
app.include_router(manifest.router, prefix=API_V1_PREFIX)
app.include_router(metrics.router)
app.include_router(metrics.router, prefix=API_V1_PREFIX)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=settings.ENV == "development")
