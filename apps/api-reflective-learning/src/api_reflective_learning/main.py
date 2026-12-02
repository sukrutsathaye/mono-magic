"""FastAPI entrypoint and lifespan singleton state for `api-reflective-learning`."""

from __future__ import annotations

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from dataclasses import dataclass

import httpx
from fastapi import FastAPI


@dataclass(slots=True)
class AppState:
    """Application-scoped singleton dependencies managed by FastAPI lifespan."""

    http_client: httpx.AsyncClient


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    """Initializes and tears down singleton resources cleanly."""
    http_client = httpx.AsyncClient(timeout=15.0)
    app.state.services = AppState(http_client=http_client)
    try:
        yield
    finally:
        await http_client.aclose()


app = FastAPI(title="api-reflective-learning", version="0.1.0", lifespan=lifespan)


@app.get("/healthz")
async def healthz() -> dict[str, str]:
    """Returns liveness probe status."""
    return {"status": "ok", "service": "api-reflective-learning"}
