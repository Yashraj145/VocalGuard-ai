import pytest
from httpx import AsyncClient
from main import app
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.database.db import Base, get_db

# Use an in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=engine, class_=AsyncSession
)

async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(autouse=True)
async def prepare_database():
    # Setup test DB tables before each test
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Teardown test DB tables after each test
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.mark.asyncio
async def test_register_user():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.post(
            "/api/users/register",
            json={"name": "Test User", "email": "test@example.com", "password": "testpassword123"}
        )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["name"] == "Test User"
    assert "id" in data

@pytest.mark.asyncio
async def test_register_existing_user():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Register first time
        await ac.post(
            "/api/users/register",
            json={"name": "Test User", "email": "test@example.com", "password": "testpassword123"}
        )
        # Register second time
        response = await ac.post(
            "/api/users/register",
            json={"name": "Test User 2", "email": "test@example.com", "password": "differentpassword"}
        )
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"

@pytest.mark.asyncio
async def test_login_user():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Register user first
        await ac.post(
            "/api/users/register",
            json={"name": "Test User", "email": "test@example.com", "password": "testpassword123"}
        )
        # Login
        response = await ac.post(
            "/api/users/login",
            json={"name": "", "email": "test@example.com", "password": "testpassword123"}
        )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_login_invalid_credentials():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.post(
            "/api/users/login",
            json={"name": "", "email": "nonexistent@example.com", "password": "wrongpassword"}
        )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid credentials"
