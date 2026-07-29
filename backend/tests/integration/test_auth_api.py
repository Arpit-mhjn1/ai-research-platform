import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_signup_user(client: AsyncClient):
    payload = {
        "email": "new.scientist@cognidoc.ai",
        "password": "StrongPassword2026!",
        "full_name": "Dr. Marie Curie"
    }
    response = await client.post("/api/v1/auth/signup", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "new.scientist@cognidoc.ai"
    assert data["full_name"] == "Dr. Marie Curie"
    assert "id" in data

@pytest.mark.asyncio
async def test_login_for_access_token(client: AsyncClient):
    # First sign up the user
    signup_payload = {
        "email": "login.test@cognidoc.ai",
        "password": "LoginPassword123!",
        "full_name": "Dr. Richard Feynman"
    }
    await client.post("/api/v1/auth/signup", json=signup_payload)

    # Now login with OAuth2 form data
    login_data = {
        "username": "login.test@cognidoc.ai",
        "password": "LoginPassword123!"
    }
    response = await client.post("/api/v1/auth/login", data=login_data)
    assert response.status_code == 200
    token_data = response.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_get_current_user_me(client: AsyncClient, normal_user_token_headers: dict):
    response = await client.get("/api/v1/auth/me", headers=normal_user_token_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "researcher@cognidoc.ai"
    assert data["role"] == "user"

@pytest.mark.asyncio
async def test_unauthorized_access(client: AsyncClient):
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401
