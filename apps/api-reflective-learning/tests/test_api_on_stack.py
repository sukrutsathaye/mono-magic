"""End-to-end API checks against the local Supabase stack (Postgres + Auth).

Skipped unless ``MM_SUPABASE_URL`` is set; see ``test_supabase_stack.py``.
"""

from __future__ import annotations

import asyncio
import os
import uuid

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


async def test_quiz_and_ingestion_round_trip_on_postgres() -> None:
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

        session = await client.post(
            "/api/v1/topics/legacy-proton/quizzes/mcq",
            json={"maxParagraphIndex": 20, "count": 3},
            headers=student,
        )
        assert session.status_code == 201, session.text
        questions = session.json()["questions"]
        answers = [{"questionId": q["id"], "selectedAnswer": q["keyword"]} for q in questions]
        result = await client.post(
            f"/api/v1/quizzes/mcq/{session.json()['sessionId']}/submit",
            json={"answers": answers},
            headers=student,
        )
        assert result.status_code == 200, result.text
        assert result.json()["totalCount"] == len(questions)

        title = f"Tides {uuid.uuid4().hex[:6]}"
        body = (
            "Tides are the rise and fall of sea levels caused by the Moon's gravity.\n\n"
            "Spring tides happen when the Sun and Moon line up and pull together."
        )
        accepted = await client.post(
            "/api/v1/topics/ingest",
            json={"title": title, "sourceKind": "raw_text", "rawContent": body},
            headers=teacher,
        )
        assert accepted.status_code == 202, accepted.text
        topic_id = accepted.json()["topicId"]
        status = "pending"
        for _ in range(100):
            page = await client.get(f"/api/v1/topics?search={title}", headers=student)
            status = page.json()["items"][0]["status"]
            if status in ("ready", "failed"):
                break
            await asyncio.sleep(0.1)
        assert status == "ready"
        chapter = await client.get(f"/api/v1/topics/{topic_id}/chapters", headers=student)
        assert chapter.json()["totalParagraphs"] == 2
