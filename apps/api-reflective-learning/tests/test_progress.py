"""Per-topic progress: chapters completed and the overall MCQ score."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import httpx

Auth = Callable[..., dict[str, str]]
TOPIC = "/api/v1/topics/legacy-proton"


async def _json(response: httpx.Response, status: int = 200) -> Any:
    assert response.status_code == status, response.text
    return response.json()


async def test_progress_starts_empty(client: httpx.AsyncClient, auth: Auth) -> None:
    progress = await _json(await client.get(f"{TOPIC}/progress", headers=auth()))
    assert progress == {
        "topicId": "legacy-proton",
        "chaptersCompleted": [],
        "quizzesTaken": 0,
        "correctCount": 0,
        "answeredCount": 0,
        "scorePercent": 0.0,
    }
    assert await _json(await client.get("/api/v1/progress", headers=auth())) == []


async def test_completing_chapters_is_idempotent_and_per_student(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    for chapter in (2, 0, 2):
        progress = await _json(
            await client.put(f"{TOPIC}/progress/chapters/{chapter}", headers=auth())
        )
    assert progress["chaptersCompleted"] == [0, 2]
    assert progress["updatedAt"]
    fetched = await _json(await client.get(f"{TOPIC}/progress", headers=auth()))
    assert fetched["chaptersCompleted"] == [0, 2]
    other = await _json(await client.get(f"{TOPIC}/progress", headers=auth(sub="user-2")))
    assert other["chaptersCompleted"] == []


async def test_score_sums_every_submitted_quiz(client: httpx.AsyncClient, auth: Auth) -> None:
    quiz = f"{TOPIC}/quizzes/mcq"
    for correct in (True, False):
        session = await _json(
            await client.post(quiz, json={"maxParagraphIndex": 48, "count": 2}, headers=auth()),
            201,
        )
        answers = [
            {"questionId": q["id"], "selectedAnswer": q["keyword"] if correct else "nope"}
            for q in session["questions"]
        ]
        submit = f"/api/v1/quizzes/mcq/{session['sessionId']}/submit"
        await _json(await client.post(submit, json={"answers": answers}, headers=auth()))
    await _json(await client.post(quiz, json={"maxParagraphIndex": 48}, headers=auth()), 201)

    progress = await _json(await client.get(f"{TOPIC}/progress", headers=auth()))
    assert progress["quizzesTaken"] == 2  # the unsubmitted quiz does not count
    assert progress["correctCount"] == 2
    assert progress["answeredCount"] == 4
    assert progress["scorePercent"] == 50.0
    listed = await _json(await client.get("/api/v1/progress", headers=auth()))
    assert [p["topicId"] for p in listed] == ["legacy-proton"]


async def test_progress_lists_topics_with_chapters_or_quizzes(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    await client.put("/api/v1/topics/legacy-black-hole/progress/chapters/1", headers=auth())
    listed = await _json(await client.get("/api/v1/progress", headers=auth()))
    assert listed[0]["topicId"] == "legacy-black-hole"
    assert listed[0]["chaptersCompleted"] == [1]


async def test_progress_errors(client: httpx.AsyncClient, auth: Auth) -> None:
    assert (await client.get("/api/v1/topics/nope/progress", headers=auth())).status_code == 404
    missing = await client.put("/api/v1/topics/nope/progress/chapters/0", headers=auth())
    assert missing.status_code == 404
    negative = await client.put(f"{TOPIC}/progress/chapters/-1", headers=auth())
    assert negative.status_code == 422
    assert (await client.get(f"{TOPIC}/progress")).status_code == 401
