import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_onboarding_submit(client: AsyncClient, test_user, test_token):
    response = await client.post(
        "/api/onboarding",
        headers={"Authorization": f"Bearer {test_token}"},
        json={
            "goals": ["learn_python", "build_projects"],
            "experience_level": "beginner",
            "time_commitment": "5-10 hours/week",
            "topics_of_interest": ["web development", "data science"],
        },
    )
    assert response.status_code == 200
