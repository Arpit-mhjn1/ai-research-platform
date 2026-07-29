import boto3
import redis.asyncio as aioredis
from typing import AsyncGenerator
from fastapi import Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.core.exceptions import UnauthorizedException, ForbiddenException
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    scheme_name="JWT Bearer Authentication"
)


async def get_redis_client() -> AsyncGenerator[aioredis.Redis, None]:
    """Dependency providing an async Redis connection client."""
    client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
    try:
        yield client
    finally:
        await client.aclose()


def get_s3_client():
    """Dependency providing a Boto3 S3 / MinIO client object with instant local fallback."""
    if settings.STORAGE_PROVIDER == "minio" and ("localhost" in settings.S3_ENDPOINT_URL or "127.0.0.1" in settings.S3_ENDPOINT_URL):
        import socket
        try:
            with socket.create_connection(("127.0.0.1", 9000), timeout=0.1):
                pass
        except Exception:
            return None

    from botocore.config import Config
    boto_config = Config(connect_timeout=1, read_timeout=1, retries={"max_attempts": 0})
    try:
        return boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT_URL if settings.STORAGE_PROVIDER == "minio" else None,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
            use_ssl=settings.USE_SSL if settings.STORAGE_PROVIDER == "minio" else True,
            config=boto_config
        )
    except Exception:
        return None


import uuid

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Validate JWT bearer token and inject the active User entity from PostgreSQL.
    """
    payload = decode_token(token)
    if not payload or not payload.get("sub"):
        raise UnauthorizedException(detail="Token missing or invalid subject claim.")
    try:
        user_uuid = uuid.UUID(str(payload.get("sub")))
    except ValueError:
        raise UnauthorizedException(detail="Invalid user ID format in token.")

    result = await db.execute(select(User).where(User.id == user_uuid))
    user = result.scalar_one_or_none()
    if not user:
        raise UnauthorizedException(detail="User account no longer exists.")
    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """Verify that the current user account is active."""
    if not current_user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user account.")
    return current_user


async def get_current_admin_user(
    current_user: User = Depends(get_current_active_user),
) -> User:
    """Role-Based Access Control enforcing ADMIN role."""
    if current_user.role != UserRole.ADMIN:
        raise ForbiddenException(detail="Admin privileges required for this endpoint.")
    return current_user
