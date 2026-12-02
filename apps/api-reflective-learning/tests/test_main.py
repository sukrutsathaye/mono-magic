"""App wiring: health, CORS, startup seeding and error bodies."""

from __future__ import annotations

from contextlib import AsyncExitStack

import httpx
from api_reflective_learning.ingestion import IngestionService, ProgressBroker
from api_reflective_learning.main import AppState, build_grader, create_app
from api_reflective_learning.settings import Settings
from api_reflective_learning.store import sqlite_store
from py_data_access_interfaces import is_ok
from py_data_access_supabase import SupabaseJwtVerifier
from py_reflective_nlp import ContentSourceRegistry


async def test_healthz_endpoint(client: httpx.AsyncClient) -> None:
    response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "api-reflective-learning"}


async def test_cors_allows_the_angular_dev_server(client: httpx.AsyncClient) -> None:
    response = await client.options(
        "/api/v1/topics",
        headers={
            "Origin": "http://localhost:4200",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "Authorization",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:4200"


async def test_startup_seeds_legacy_topics_once() -> None:
    store = sqlite_store()

    async def services(settings: Settings, stack: AsyncExitStack) -> AppState:
        del stack
        return AppState(
            store=store,
            verifier=SupabaseJwtVerifier(
                jwt_secret="unused-secret-unused-secret-unused-1", issuer=settings.auth_issuer
            ),
            grader=build_grader(settings),
            ingestion=IngestionService(store, ContentSourceRegistry(), ProgressBroker()),
        )

    settings = Settings(seed_legacy_topics=True)
    for _ in range(2):
        app = create_app(settings, services=services)
        async with app.router.lifespan_context(app):
            pass
    page = await store.topics.find_many()
    assert is_ok(page)
    assert page.value.total == 10
    await store.aclose()


def test_settings_derive_supabase_auth_urls() -> None:
    settings = Settings(supabase_url="https://abc.supabase.co/")
    assert settings.auth_issuer == "https://abc.supabase.co/auth/v1"
    assert settings.jwks_url == "https://abc.supabase.co/auth/v1/.well-known/jwks.json"


def test_grader_follows_the_embedding_setting() -> None:
    from py_reflective_nlp import FastEmbedSemanticGrader

    assert isinstance(build_grader(Settings(embedding_backend="hash")), FastEmbedSemanticGrader)
    assert isinstance(
        build_grader(Settings(embedding_backend="fastembed")), FastEmbedSemanticGrader
    )
