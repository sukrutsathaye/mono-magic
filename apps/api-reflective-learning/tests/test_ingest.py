"""Topic ingestion and its Server-Sent Events progress stream."""

from __future__ import annotations

import asyncio
import json
from collections.abc import Callable
from typing import Any

import httpx
import pytest
from api_reflective_learning import routes_ingest
from fastapi import FastAPI
from py_data_access_interfaces import DataAccessError, Result, ok
from py_data_access_interfaces.reflective import ContentSourceRequest, ParagraphDTO, SourceKind
from py_reflective_nlp import ContentSourceRegistry

Auth = Callable[..., dict[str, str]]
INGEST = "/api/v1/topics/ingest"
MARKDOWN = (
    "# Volcanoes\n\nA volcano is a rupture in the crust where magma, ash and gases escape.\n\n"
    "## Eruptions\n\nMagma rises because it is less dense than the surrounding rock layers."
)


class GatedSource:
    """Raw-text source that waits until the test releases it."""

    def __init__(self) -> None:
        self.release = asyncio.Event()

    @property
    def supported_kinds(self) -> tuple[SourceKind, ...]:
        return (SourceKind.RAW_TEXT,)

    async def fetch_paragraphs(
        self, source: ContentSourceRequest
    ) -> Result[list[ParagraphDTO], DataAccessError]:
        await self.release.wait()
        text = source.raw_content or ""
        return ok([ParagraphDTO(index=i, text=t) for i, t in enumerate(text.split("\n\n"))])


async def _json(response: httpx.Response, status: int = 200) -> Any:
    assert response.status_code == status, response.text
    return response.json()


async def _events(client: httpx.AsyncClient, topic_id: str, headers: dict[str, str]) -> list[Any]:
    collected: list[Any] = []
    async with client.stream(
        "GET", f"/api/v1/topics/{topic_id}/events", headers=headers
    ) as response:
        assert response.status_code == 200
        assert response.headers["content-type"].startswith("text/event-stream")
        async for line in response.aiter_lines():
            if line.startswith("data: "):
                collected.append(json.loads(line.removeprefix("data: ")))
            elif line.startswith(":"):
                collected.append(line)
    return collected


async def _wait_ready(client: httpx.AsyncClient, topic_id: str, auth: Auth) -> Any:
    events = await asyncio.wait_for(_events(client, topic_id, auth()), timeout=30)
    return events[-1]


async def test_markdown_ingestion_builds_a_readable_topic(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    accepted = await _json(
        await client.post(
            INGEST,
            json={"title": "Volcanoes", "sourceKind": "markdown", "rawContent": MARKDOWN},
            headers=auth("teacher"),
        ),
        202,
    )
    assert accepted["title"] == "Volcanoes"
    assert accepted["sourceKind"] == "markdown"
    assert accepted["status"] == "pending"
    final = await _wait_ready(client, accepted["topicId"], auth)
    assert final["status"] == "ready"
    assert final["progressPercent"] == 100

    chapter = await _json(
        await client.get(f"/api/v1/topics/{accepted['topicId']}/chapters", headers=auth())
    )
    assert chapter["totalParagraphs"] >= 2
    assert chapter["paragraphs"][0]["heading"] == "Volcanoes"


async def test_wikipedia_ingestion_and_missing_article(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    ok_topic = await _json(
        await client.post(INGEST, json={"title": "Photosynthesis"}, headers=auth("teacher")), 202
    )
    assert (await _wait_ready(client, ok_topic["topicId"], auth))["status"] == "ready"

    missing = await _json(
        await client.post(
            INGEST,
            json={"title": "Unknown thing", "queryOrUri": "Nope Nope"},
            headers=auth("teacher"),
        ),
        202,
    )
    failed = await _wait_ready(client, missing["topicId"], auth)
    assert failed["status"] == "failed"
    assert "Nope Nope" in failed["message"]


async def test_stream_reports_each_stage(
    app: FastAPI, client: httpx.AsyncClient, auth: Auth, monkeypatch: pytest.MonkeyPatch
) -> None:
    gate = GatedSource()
    service = app.state.services.ingestion
    monkeypatch.setattr(service, "_registry", ContentSourceRegistry([gate]))
    monkeypatch.setattr(routes_ingest, "KEEPALIVE_SECONDS", 0.05)
    text = "\n\n".join(
        [
            "Glaciers are large masses of ice that move slowly over land under their own weight.",
            "Glaciers carve valleys and leave moraines of rock and sediment behind them.",
        ]
    )
    accepted = await _json(
        await client.post(
            INGEST,
            json={"title": "Glaciers", "sourceKind": "raw_text", "rawContent": text},
            headers=auth("teacher"),
        ),
        202,
    )
    stream = asyncio.create_task(_events(client, accepted["topicId"], auth()))
    await asyncio.sleep(0.2)
    gate.release.set()
    events = await asyncio.wait_for(stream, timeout=30)

    assert ": keep-alive" in events
    payloads: list[dict[str, Any]] = [e for e in events if isinstance(e, dict)]
    statuses = [e["status"] for e in payloads]
    assert statuses[-1] == "ready"
    assert {"extracting", "generating", "ready"} <= set(statuses)
    percents = [e["progressPercent"] for e in payloads]
    assert percents == sorted(percents)


@pytest.mark.parametrize(
    ("body", "role", "status"),
    [
        ({"title": "A book", "sourceKind": "pdf"}, "teacher", 422),
        ({"title": "Notes", "sourceKind": "markdown"}, "teacher", 422),
        ({"title": "Notes", "sourceKind": "markdown", "rawContent": "x"}, "student", 403),
        ({"title": "Black hole"}, "teacher", 409),
        ({"title": ""}, "teacher", 422),
    ],
)
async def test_ingest_rejects_bad_requests(
    client: httpx.AsyncClient, auth: Auth, body: dict[str, str], role: str, status: int
) -> None:
    response = await client.post(INGEST, json=body, headers=auth(role))
    assert response.status_code == status, response.text


async def test_events_need_an_existing_topic(client: httpx.AsyncClient, auth: Auth) -> None:
    response = await client.get("/api/v1/topics/nope/events", headers=auth())
    assert response.status_code == 404
