import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_and_list_annotations(client: AsyncClient, normal_user_token_headers: dict):
    # Create an annotation note on the seeded document
    ann_payload = {
        "document_id": "22222222-2222-2222-2222-222222222222",
        "page_number": 5,
        "comment": "Crucial attention weight calculation derivation on this page.",
        "color": "#FFEB3B"
    }
    create_res = await client.post("/api/v1/annotations", json=ann_payload, headers=normal_user_token_headers)
    assert create_res.status_code == 201
    ann_data = create_res.json()
    assert ann_data["page_number"] == 5
    assert ann_data["color"] == "#FFEB3B"
    assert "id" in ann_data

    # List annotations by document
    list_res = await client.get("/api/v1/annotations/22222222-2222-2222-2222-222222222222", headers=normal_user_token_headers)
    assert list_res.status_code == 200
    annotations = list_res.json()
    assert len(annotations) == 1
    assert annotations[0]["id"] == ann_data["id"]

@pytest.mark.asyncio
async def test_admin_metrics_access_as_admin(client: AsyncClient, admin_user_token_headers: dict):
    response = await client.get("/api/v1/admin/metrics", headers=admin_user_token_headers)
    assert response.status_code == 200
    metrics = response.json()
    assert "system_stats" in metrics
    assert "total_users" in metrics["system_stats"]
    assert "total_documents" in metrics["system_stats"]

@pytest.mark.asyncio
async def test_admin_metrics_access_denied_for_normal_user(client: AsyncClient, normal_user_token_headers: dict):
    response = await client.get("/api/v1/admin/metrics", headers=normal_user_token_headers)
    assert response.status_code == 403

@pytest.mark.asyncio
async def test_list_users_as_admin(client: AsyncClient, admin_user_token_headers: dict):
    response = await client.get("/api/v1/admin/users", headers=admin_user_token_headers)
    assert response.status_code == 200
    users = response.json()
    assert isinstance(users, list)
