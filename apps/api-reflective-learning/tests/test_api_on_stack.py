"""End-to-end API checks against the local Supabase stack (Postgres + Auth).

Skipped unless ``MM_SUPABASE_URL`` is set; see ``test_supabase_stack.py``.
"""

from __future__ import annotations

import os

import httpx
import pytest
from api_reflective_learning.main import create_app
from api_reflective_learning.settings import Settings

SUPABASE_URL = os.environ.get("MM_SUPABASE_URL", "")
PUBLISHABLE_KEY = os.environ.get(
    "MM_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
)

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(not SUPABASE_URL, reason="MM_SUPABASE_URL is not set"),
]


async def _token(email: str) -> str:
    async with httpx.AsyncClient(base_url=SUPABASE_URL) as auth:
        response = await auth.post(
            "/auth/v1/token",
            params={"grant_type": "password"},
            headers={"apikey": PUBLISHABLE_KEY},
            json={"email": email, "password": "password123"},
        )
    response.raise_for_status()
    return str(response.json()["access_token"])


async def test_seeded_api_serves_topics_from_postgres() -> None:
    settings = Settings(supabase_url=SUPABASE_URL, seed_legacy_topics=True)
    app = create_app(settings)
    async with (
        app.router.lifespan_context(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://testserver"
        ) as client,
    ):
        student = {"Authorization": f"Bearer {await _token('student@reflective.local')}"}
        teacher = {"Authorization": f"Bearer {await _token('teacher@reflective.local')}"}

        me = await client.get("/api/v1/me", headers=student)
        assert me.json()["roles"] == ["student"]

        topics = await client.get("/api/v1/topics?search=hole", headers=student)
        assert topics.status_code == 200, topics.text
        assert [t["slug"] for t in topics.json()["items"]] == ["black-hole"]

        chapter = await client.get(
            "/api/v1/topics/legacy-black-hole/chapters?page=2", headers=student
        )
        assert [p["index"] for p in chapter.json()["paragraphs"]] == list(range(10, 20))

        assert (
            await client.get("/api/v1/topics/legacy-black-hole/curation/keywords", headers=student)
        ).status_code == 403
        keywords = await client.get(
            "/api/v1/topics/legacy-black-hole/curation/keywords", headers=teacher
        )
        assert keywords.status_code == 200
        assert any(k["approved"] for k in keywords.json())
