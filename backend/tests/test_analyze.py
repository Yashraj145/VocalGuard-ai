import pytest
from httpx import AsyncClient
from main import app
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.database.db import Base, get_db
import io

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
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.mark.asyncio
async def test_analyze_endpoint_unauthorized():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        dummy_file = io.BytesIO(b"dummy audio data")
        response = await ac.post(
            "/api/analysis/",
            files={"file": ("test.webm", dummy_file, "audio/webm")}
        )
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_analyze_endpoint_authorized_dummy_audio():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # 1. Register and Login to get token
        await ac.post("/api/users/register", json={"name": "Test User", "email": "test@example.com", "password": "password"})
        login_res = await ac.post("/api/users/login", json={"name": "", "email": "test@example.com", "password": "password"})
        token = login_res.json()["access_token"]
        
        # 2. Mock audio payload
        dummy_file = io.BytesIO(b"dummy audio data")
        
        response = await ac.post(
            "/api/analysis/",
            files={"file": ("test.webm", dummy_file, "audio/webm")},
            headers={"Authorization": f"Bearer {token}"}
        )
        
    assert response.status_code == 200
    data = response.json()
    assert "parkinson_score" in data
    assert "id" in data
