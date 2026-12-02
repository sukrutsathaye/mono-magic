"""ASGI end-to-end health tests for `api-reflective-learning`."""

from __future__ import annotations

import httpx
from api_reflective_learning.main import app, lifespan


async def test_healthz_endpoint() -> None:
    async with (
        lifespan(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app),
            base_url="http://testserver",
        ) as client,
    ):
        response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "api-reflective-learning"}
