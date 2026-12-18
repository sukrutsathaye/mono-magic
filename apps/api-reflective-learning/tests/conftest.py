"""Shared fixtures: an in-memory app with two seeded legacy topics and signed tokens."""

from __future__ import annotations

import time
from collections.abc import AsyncGenerator, Callable
from contextlib import AsyncExitStack
from typing import Any

import httpx
import jwt
import pytest
from api_reflective_learning.ingestion import IngestionService, ProgressBroker
from api_reflective_learning.main import AppState, build_grader, build_registry, create_app
from api_reflective_learning.seed import seed_legacy_topic
from api_reflective_learning.settings import Settings
from api_reflective_learning.store import sqlite_store
from fastapi import FastAPI
from py_data_access_interfaces import is_ok
from py_data_access_supabase import SupabaseJwtVerifier
from py_reflective_nlp.fixtures import load_legacy_topic

SECRET = "test-secret-test-secret-test-secret-123"
SUPABASE_URL = "http://supabase.test"
SEEDED = ("black-hole", "proton")

WIKI_TEXT = (
    "Photosynthesis is the process plants use to turn light into chemical energy.\n"
    "Chlorophyll in the chloroplast absorbs light, mostly blue and red wavelengths.\n"
    "The Calvin cycle then fixes carbon dioxide into sugars inside the chloroplast stroma."
)


def _wikipedia(request: httpx.Request) -> httpx.Response:
    title = request.url.params.get("titles", "")
    if title.lower() == "photosynthesis":
        page: dict[str, object] = {"title": title, "extract": WIKI_TEXT}
    else:
        page = {"title": title, "missing": True}
    return httpx.Response(200, json={"query": {"pages": [page]}})


TokenFactory = Callable[..., str]


def make_token(role: str | None = "student", *, sub: str = "user-1", **overrides: object) -> str:
    """Sign an HS256 Supabase-style access token for tests."""
    now = int(time.time())
    payload: dict[str, object] = {
        "sub": sub,
        "aud": "authenticated",
        "iss": f"{SUPABASE_URL}/auth/v1",
        "exp": now + 600,
        "iat": now,
        "email": f"{sub}@example.com",
        "app_metadata": {"role": role} if role else {},
        "user_metadata": {"full_name": "Test User"},
    }
    payload.update(overrides)
    return jwt.encode(payload, SECRET, algorithm="HS256")


async def _services(settings: Settings, stack: AsyncExitStack) -> AppState:
    store = sqlite_store()
    stack.push_async_callback(store.aclose)
    http = httpx.AsyncClient(transport=httpx.MockTransport(_wikipedia))
    stack.push_async_callback(http.aclose)
    ingestion = IngestionService(store, build_registry(http), ProgressBroker())
    stack.push_async_callback(ingestion.aclose)
    for slug in SEEDED:
        assert is_ok(await seed_legacy_topic(store, load_legacy_topic(slug)))
    return AppState(
        store=store,
        verifier=SupabaseJwtVerifier(jwt_secret=SECRET, issuer=settings.auth_issuer),
        grader=build_grader(settings),
        ingestion=ingestion,
    )


@pytest.fixture
def settings() -> Settings:
    return Settings(supabase_url=SUPABASE_URL, seed_legacy_topics=False, embedding_backend="hash")


@pytest.fixture
async def app(settings: Settings) -> AsyncGenerator[FastAPI]:
    application = create_app(settings, services=_services)
    async with application.router.lifespan_context(application):
        yield application


@pytest.fixture
async def client(app: FastAPI) -> AsyncGenerator[httpx.AsyncClient]:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as http:
        yield http


@pytest.fixture
def auth() -> Callable[..., dict[str, str]]:
    def headers(role: str | None = "student", **kwargs: Any) -> dict[str, str]:
        return {"Authorization": f"Bearer {make_token(role, **kwargs)}"}

    return headers
