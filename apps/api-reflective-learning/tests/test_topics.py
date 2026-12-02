"""Topic, chapter, keyword and subjective-question read endpoints."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import httpx
import pytest

Auth = Callable[..., dict[str, str]]


async def _json(response: httpx.Response, status: int = 200) -> Any:
    assert response.status_code == status, response.text
    return response.json()


async def test_requires_a_valid_token(client: httpx.AsyncClient, auth: Auth) -> None:
    missing = await _json(await client.get("/api/v1/topics"), 401)
    assert missing == {
        "code": "UNAUTHORIZED",
        "message": "Missing bearer token.",
        "retryable": False,
    }
    bad = await client.get("/api/v1/topics", headers={"Authorization": "Bearer nope"})
    assert bad.status_code == 401
    assert bad.headers["www-authenticate"] == "Bearer"
    expired = await client.get("/api/v1/topics", headers=auth(exp=1))
    assert (await _json(expired, 401))["message"] == "Access token has expired."


async def test_me_reports_roles_from_app_metadata(client: httpx.AsyncClient, auth: Auth) -> None:
    body = await _json(await client.get("/api/v1/me", headers=auth("teacher", sub="t-1")))
    assert body == {
        "userId": "t-1",
        "email": "t-1@example.com",
        "displayName": "Test User",
        "roles": ["teacher"],
    }


async def test_list_topics_returns_camel_case_summaries(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    page = await _json(await client.get("/api/v1/topics", headers=auth()))
    assert page["total"] == 2
    assert page["hasMore"] is False
    assert [t["slug"] for t in page["items"]] == ["black-hole", "proton"]
    black_hole = page["items"][0]
    assert black_hole["id"] == "legacy-black-hole"
    assert black_hole["sourceKind"] == "wikipedia"
    assert black_hole["status"] == "ready"
    assert black_hole["paragraphCount"] == 94
    assert black_hole["approvedKeywordCount"] > 0
    assert {"keywordCount", "updatedAt"} <= black_hole.keys()


async def test_list_topics_pages_searches_and_sorts(client: httpx.AsyncClient, auth: Auth) -> None:
    first = await _json(await client.get("/api/v1/topics?limit=1&sortDir=desc", headers=auth()))
    assert [t["slug"] for t in first["items"]] == ["proton"]
    assert first["hasMore"] is True
    second = await _json(
        await client.get(
            f"/api/v1/topics?limit=1&sortDir=desc&cursor={first['nextCursor']}", headers=auth()
        )
    )
    assert [t["slug"] for t in second["items"]] == ["black-hole"]
    found = await _json(await client.get("/api/v1/topics?search=HOLE", headers=auth()))
    assert [t["slug"] for t in found["items"]] == ["black-hole"]
    by_size = await _json(await client.get("/api/v1/topics?sortBy=paragraphCount", headers=auth()))
    assert [t["slug"] for t in by_size["items"]] == ["proton", "black-hole"]
    none_pending = await _json(await client.get("/api/v1/topics?status=pending", headers=auth()))
    assert none_pending["items"] == []


@pytest.mark.parametrize(
    ("query", "field"),
    [("limit=0", "limit"), ("sortBy=secret", "sortBy"), ("cursor=abc", "cursor")],
)
async def test_list_topics_rejects_bad_queries(
    client: httpx.AsyncClient, auth: Auth, query: str, field: str
) -> None:
    body = await _json(await client.get(f"/api/v1/topics?{query}", headers=auth()), 422)
    assert body["code"] == "VALIDATION"
    assert field in body["message"]


async def test_chapters_page_through_paragraphs(client: httpx.AsyncClient, auth: Auth) -> None:
    first = await _json(
        await client.get("/api/v1/topics/legacy-proton/chapters?pageSize=20", headers=auth())
    )
    assert first["topicId"] == "legacy-proton"
    assert first["totalParagraphs"] == 49
    assert first["totalChapters"] == 3
    assert [p["index"] for p in first["paragraphs"]] == list(range(20))
    last = await _json(
        await client.get("/api/v1/topics/legacy-proton/chapters?page=3&pageSize=20", headers=auth())
    )
    assert [p["index"] for p in last["paragraphs"]] == list(range(40, 49))
    default = await _json(await client.get("/api/v1/topics/legacy-proton/chapters", headers=auth()))
    assert default["pageSize"] == 10
    assert len(default["paragraphs"]) == 10


async def test_unknown_topic_is_not_found(client: httpx.AsyncClient, auth: Auth) -> None:
    for path in ("chapters", "subjective-questions"):
        body = await _json(await client.get(f"/api/v1/topics/nope/{path}", headers=auth()), 404)
        assert body["code"] == "NOT_FOUND"


async def test_students_see_approved_questions_or_generated_fallback(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    curated = await _json(
        await client.get("/api/v1/topics/legacy-black-hole/subjective-questions", headers=auth())
    )
    assert len(curated) == 9
    assert all(q["approved"] for q in curated)
    assert all(q["referenceSentences"] for q in curated)
    teacher_view = await _json(
        await client.get(
            "/api/v1/topics/legacy-black-hole/subjective-questions", headers=auth("teacher")
        )
    )
    assert len(teacher_view) == 9
    generated = await _json(
        await client.get("/api/v1/topics/legacy-proton/subjective-questions", headers=auth())
    )
    assert generated
    assert not any(q["approved"] for q in generated)


async def test_keyword_curation_is_for_teachers(client: httpx.AsyncClient, auth: Auth) -> None:
    path = "/api/v1/topics/legacy-proton/curation/keywords"
    forbidden = await _json(await client.get(path, headers=auth()), 403)
    assert forbidden["code"] == "FORBIDDEN"
    no_role = await client.get(path, headers=auth(None))
    assert no_role.status_code == 403
    keywords = await _json(await client.get(path, headers=auth("admin")))
    frequencies = [k["frequency"] for k in keywords]
    assert frequencies == sorted(frequencies, reverse=True)
    assert {"id", "term", "paragraphIndices", "isPerson", "posPattern", "approved"} <= keywords[
        0
    ].keys()
    assert any(k["approved"] is True for k in keywords)
    missing = await _json(
        await client.get("/api/v1/topics/nope/curation/keywords", headers=auth("teacher")), 404
    )
    assert missing["code"] == "NOT_FOUND"
