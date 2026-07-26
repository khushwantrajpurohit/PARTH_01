import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.services.auth import generate_token, hash_password
from app.database import memory_db

@pytest.fixture
def test_user():
    user_id = "test_user_123"
    memory_db.users[user_id] = {
        "id": user_id,
        "name": "Test User",
        "email": "test@example.com",
        "password_hash": hash_password("password123"),
        "onboarding_complete": False,
        "streak_count": 0,
        "created_at": "2026-01-01T00:00:00",
    }
    yield user_id
    memory_db.users.pop(user_id, None)

@pytest.fixture
def test_token(test_user):
    return generate_token(test_user)

@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
