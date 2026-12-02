"""Teacher curation endpoints and extractor comparison."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import httpx

Auth = Callable[..., dict[str, str]]
TOPIC = "/api/v1/topics/legacy-proton"


async def _json(response: httpx.Response, status: int = 200) -> Any:
    assert response.status_code == status, response.text
    return response.json()


async def _approved_count(client: httpx.AsyncClient, auth: Auth) -> int:
    page = await _json(await client.get("/api/v1/topics?search=proton", headers=auth()))
    return int(page["items"][0]["approvedKeywordCount"])


async def test_teacher_approves_and_rejects_keywords(client: httpx.AsyncClient, auth: Auth) -> None:
    keywords = await _json(await client.get(f"{TOPIC}/curation/keywords", headers=auth("teacher")))
    pending = next(k for k in keywords if k["approved"] is not True)
    before = await _approved_count(client, auth)

    path = f"{TOPIC}/curation/keywords/{pending['id']}"
    approved = await _json(
        await client.patch(path, json={"approved": True}, headers=auth("teacher"))
    )
    assert approved["approved"] is True
    assert approved["term"] == pending["term"]
    assert await _approved_count(client, auth) == before + 1

    rejected = await _json(
        await client.patch(path, json={"approved": False}, headers=auth("admin"))
    )
    assert rejected["approved"] is False
    assert await _approved_count(client, auth) == before

    student = await client.patch(path, json={"approved": True}, headers=auth())
    assert student.status_code == 403
    wrong_topic = await client.patch(
        f"/api/v1/topics/legacy-black-hole/curation/keywords/{pending['id']}",
        json={"approved": True},
        headers=auth("teacher"),
    )
    assert wrong_topic.status_code == 404
    missing_body = await client.patch(path, json={}, headers=auth("teacher"))
    assert missing_body.status_code == 422


async def test_teacher_rewords_and_approves_questions(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    questions = await _json(await client.get(f"{TOPIC}/subjective-questions", headers=auth()))
    target = questions[0]
    path = f"{TOPIC}/curation/questions/{target['id']}"
    updated = await _json(
        await client.patch(
            path,
            json={"prompt": "  Explain what a proton is.  ", "approved": True},
            headers=auth("teacher"),
        )
    )
    assert updated["prompt"] == "Explain what a proton is."
    assert updated["approved"] is True

    student_view = await _json(await client.get(f"{TOPIC}/subjective-questions", headers=auth()))
    assert [q["id"] for q in student_view] == [target["id"]]

    kept_prompt = await _json(
        await client.patch(path, json={"approved": False}, headers=auth("teacher"))
    )
    assert kept_prompt["prompt"] == "Explain what a proton is."
    assert (
        await client.patch(
            f"{TOPIC}/curation/questions/nope", json={"approved": True}, headers=auth("teacher")
        )
    ).status_code == 404


async def test_extractor_comparison(client: httpx.AsyncClient, auth: Auth) -> None:
    body = await _json(await client.get(f"{TOPIC}/debug/extractors", headers=auth("teacher")))
    assert body["topicId"] == "legacy-proton"
    assert set(body["extractors"]) == {"tfidf", "textrank", "yake", "hybrid"}
    assert all(0 < len(terms) <= 15 for terms in body["extractors"].values())
    assert (await client.get(f"{TOPIC}/debug/extractors", headers=auth())).status_code == 403
