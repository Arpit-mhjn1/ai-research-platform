import os
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["DATABASE_SYNC_URL"] = "sqlite:///:memory:"

import pytest
import pytest_asyncio
import uuid
from typing import AsyncGenerator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

from main import app
from app.core.database import Base, get_db
from app.models.user import User, UserRole
from app.models.document import Document, DocumentStatus
from app.api.deps import get_redis_client, get_s3_client
from app.core.security import create_access_token

# Use fast in-memory SQLite for non-vector unit and endpoint tests
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine_test = create_async_engine(TEST_DATABASE_URL, echo=False)
TestingSessionLocal = async_sessionmaker(
    bind=engine_test,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)

@pytest_asyncio.fixture(scope="function", autouse=True)
async def prepare_db():
    """Create all tables in test SQLite DB, seed mock users & doc, drop after test."""
    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        user = User(
            id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
            email="researcher@cognidoc.ai",
            hashed_password="hashed_dummy_password",
            full_name="Dr. Elena Vance",
            role=UserRole.USER,
            is_active=True,
        )
        admin = User(
            id=uuid.UUID("99999999-9999-9999-9999-999999999999"),
            email="admin@cognidoc.ai",
            hashed_password="hashed_dummy_password",
            full_name="System Admin",
            role=UserRole.ADMIN,
            is_active=True,
        )
        doc = Document(
            id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
            user_id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
            title="Quantum Gravity Research",
            file_name="quantum_gravity.pdf",
            file_type="pdf",
            file_size=1048576,
            s3_key="users/11111111/docs/quantum.pdf",
            status=DocumentStatus.COMPLETED,
        )
        session.add(user)
        session.add(admin)
        session.add(doc)
        await session.commit()

    yield
    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with TestingSessionLocal() as session:
        yield session

@pytest.fixture
def mock_user() -> User:
    return User(
        id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
        email="researcher@cognidoc.ai",
        hashed_password="hashed_dummy_password",
        full_name="Dr. Elena Vance",
        role=UserRole.USER,
        is_active=True,
    )

@pytest.fixture
def mock_admin() -> User:
    return User(
        id=uuid.UUID("99999999-9999-9999-9999-999999999999"),
        email="admin@cognidoc.ai",
        hashed_password="hashed_dummy_password",
        full_name="System Admin",
        role=UserRole.ADMIN,
        is_active=True,
    )

@pytest.fixture
def normal_user_token_headers() -> dict:
    token = create_access_token(subject="11111111-1111-1111-1111-111111111111")
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
def admin_user_token_headers() -> dict:
    token = create_access_token(subject="99999999-9999-9999-9999-999999999999")
    return {"Authorization": f"Bearer {token}"}

@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Provide an HTTPX AsyncClient with dependency overrides targeting the test DB and mock clients."""
    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    async def override_get_redis_client():
        class MockRedis:
            async def get(self, key: str): return None
            async def set(self, key: str, value: str, ex: int = None): return True
            async def delete(self, key: str): return True
        return MockRedis()

    async def override_get_s3_client():
        class MockS3:
            def upload_fileobj(self, *args, **kwargs): return True
            def generate_presigned_url(self, *args, **kwargs): return "https://minio.cognidoc.ai/mock-presigned-url"
            def delete_object(self, *args, **kwargs): return True
        return MockS3()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_redis_client] = override_get_redis_client
    app.dependency_overrides[get_s3_client] = override_get_s3_client

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as ac:
        yield ac

    app.dependency_overrides.clear()
