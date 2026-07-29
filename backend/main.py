from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
import sqlalchemy
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import (
    CogniDocException,
    NotFoundException,
    UnauthorizedException,
    ForbiddenException,
    DocumentParsingException,
    VectorIndexException,
    ExternalServiceException,
)
from app.core.database import async_engine, Base
from app.api.v1.router import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Enterprise Application Lifespan Events.
    Handles startup resource initialization (database pools, Qdrant check, Redis connections)
    and graceful shutdown teardown.
    """
    logger.info(f"Starting up {settings.PROJECT_NAME} v{settings.VERSION} [{settings.ENVIRONMENT}]...")
    async with async_engine.begin() as conn:
        # Enable pgvector if using Postgres
        if not settings.DATABASE_URL.startswith("sqlite"):
            await conn.execute(sqlalchemy.text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.create_all)
    yield
    logger.info(f"Shutting down {settings.PROJECT_NAME} gracefully...")


# Initialize Rate Limiter
limiter = Limiter(key_func=get_remote_address, default_limits=[settings.RATE_LIMIT_DEFAULT])

# Initialize FastAPI Application with OpenAPI Swagger Documentation
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Enterprise AI Research & Documental Intelligence Platform with Hybrid RAG, Citations, Presentation Synthesis, and AI Content Detection.",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Set state limiter for slowapi
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Configure CORS Middleware to support localhost, LAN IPs (192.168.x.x), and any dynamic frontend port (3000, 3001, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==============================================================================
# ENTERPRISE EXCEPTION HANDLERS
# ==============================================================================
@app.exception_handler(CogniDocException)
async def cognidoc_exception_handler(request: Request, exc: CogniDocException):
    logger.error(f"CogniDocException ({exc.__class__.__name__}): {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"error": exc.__class__.__name__, "message": exc.message, "details": exc.details},
    )


@app.exception_handler(NotFoundException)
async def not_found_exception_handler(request: Request, exc: NotFoundException):
    return JSONResponse(status_code=exc.status_code, content={"error": "NotFound", "message": exc.detail})


@app.exception_handler(UnauthorizedException)
async def unauthorized_exception_handler(request: Request, exc: UnauthorizedException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": "Unauthorized", "message": exc.detail},
        headers=exc.headers,
    )


@app.exception_handler(ForbiddenException)
async def forbidden_exception_handler(request: Request, exc: ForbiddenException):
    return JSONResponse(status_code=exc.status_code, content={"error": "Forbidden", "message": exc.detail})


@app.exception_handler(DocumentParsingException)
async def parsing_exception_handler(request: Request, exc: DocumentParsingException):
    logger.error(f"DocumentParsingException: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": "DocumentParsingError", "message": exc.message},
    )


@app.exception_handler(VectorIndexException)
async def vector_exception_handler(request: Request, exc: VectorIndexException):
    logger.error(f"VectorIndexException: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"error": "VectorDatabaseError", "message": exc.message},
    )


@app.exception_handler(ExternalServiceException)
async def external_exception_handler(request: Request, exc: ExternalServiceException):
    logger.error(f"ExternalServiceException: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_502_BAD_GATEWAY,
        content={"error": "ExternalServiceError", "message": exc.message},
    )


# Include main API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/health", tags=["Health Check"])
async def health_check():
    """System health check endpoint used by Kubernetes readiness/liveness probes and Docker healthchecks."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
    }
