import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_list_documents_empty(client: AsyncClient, normal_user_token_headers: dict):
    response = await client.get("/api/v1/documents", headers=normal_user_token_headers)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)
    assert "items" in data and isinstance(data["items"], list)

@pytest.mark.asyncio
async def test_get_document_not_found(client: AsyncClient, normal_user_token_headers: dict):
    response = await client.get("/api/v1/documents/00000000-0000-0000-0000-000000000000", headers=normal_user_token_headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_document_not_found(client: AsyncClient, normal_user_token_headers: dict):
    response = await client.delete("/api/v1/documents/00000000-0000-0000-0000-000000000000", headers=normal_user_token_headers)
    assert response.status_code == 404
