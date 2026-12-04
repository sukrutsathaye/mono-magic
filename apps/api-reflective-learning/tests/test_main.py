"""App wiring: health, CORS, startup seeding and error bodies."""

from __future__ import annotations

from contextlib import AsyncExitStack

import httpx
from api_reflective_learning.ingestion import IngestionService, ProgressBroker
from api_reflective_learning.main import (
    AppState,
    build_content_pipeline,
    build_embedding_backend,
    build_grader,
    build_open_question_writer,
    create_app,
    warm_up_embeddings,
    warm_up_pipeline,
)
from api_reflective_learning.settings import Settings
from api_reflective_learning.store import sqlite_store
from py_data_access_interfaces import is_ok
from py_data_access_supabase import SupabaseJwtVerifier
from py_reflective_nlp import ContentSourceRegistry, FastEmbedBackend
from pydantic import SecretStr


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


async def test_cors_allows_put_for_progress(client: httpx.AsyncClient) -> None:
    response = await client.options(
        "/api/v1/topics/legacy-proton/progress/chapters/0",
        headers={
            "Origin": "http://localhost:4200",
            "Access-Control-Request-Method": "PUT",
            "Access-Control-Request-Headers": "Authorization",
        },
    )
    assert response.status_code == 200
    assert "PUT" in response.headers["access-control-allow-methods"]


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
    from py_reflective_nlp import DEFAULT_EMBEDDING_MODEL, FastEmbedSemanticGrader

    real = build_grader(Settings())
    assert isinstance(real, FastEmbedSemanticGrader)
    assert real.model_name == DEFAULT_EMBEDDING_MODEL
    hashed = build_grader(Settings(embedding_backend="hash"))
    assert isinstance(hashed, FastEmbedSemanticGrader)
    assert hashed.model_name == "deterministic-hash"
    bge = build_embedding_backend(
        Settings(embedding_backend="fastembed", embedding_model="BAAI/bge-small-en-v1.5")
    )
    assert isinstance(bge, FastEmbedBackend)
    assert bge.model_name == "BAAI/bge-small-en-v1.5"


async def test_warm_up_loads_only_real_models() -> None:
    from py_reflective_nlp import DeterministicHashEmbeddingBackend

    loaded: list[str] = []

    class _Model:
        def embed(self, texts: list[str]) -> list[list[float]]:
            return [[1.0] for _ in texts]

    def factory(name: str) -> _Model:
        loaded.append(name)
        return _Model()

    await warm_up_embeddings(DeterministicHashEmbeddingBackend())
    assert loaded == []
    await warm_up_embeddings(FastEmbedBackend(model_factory=factory))
    assert len(loaded) == 1


async def test_content_pipeline_follows_the_setting() -> None:
    from py_reflective_nlp import (
        DeterministicHashEmbeddingBackend,
        HybridKeywordExtractor,
        SemanticKeywordExtractor,
        SpacyPhraseFinder,
    )

    backend = DeterministicHashEmbeddingBackend()
    semantic = build_content_pipeline(Settings(), backend)
    assert isinstance(semantic.phrases, SpacyPhraseFinder)
    assert isinstance(semantic.extractor_for("Proton"), SemanticKeywordExtractor)
    statistical = build_content_pipeline(Settings(content_pipeline="statistical"), backend)
    assert statistical.phrases is None
    assert isinstance(statistical.extractor_for("Proton"), HybridKeywordExtractor)


async def test_warm_up_pipeline_loads_spacy_only_when_used() -> None:
    from api_reflective_learning.content import semantic_pipeline, statistical_pipeline
    from py_reflective_nlp import DeterministicHashEmbeddingBackend, SpacyPhraseFinder

    loaded: list[str] = []
    finder = SpacyPhraseFinder(loader=lambda name: loaded.append(name) or object())
    await warm_up_pipeline(statistical_pipeline())
    assert loaded == []
    await warm_up_pipeline(semantic_pipeline(finder, DeterministicHashEmbeddingBackend()))
    assert loaded == ["en_core_web_sm"]


def test_open_question_writer_needs_a_configured_provider() -> None:
    from py_reflective_nlp import LangChainOpenQuestionWriter

    assert build_open_question_writer(Settings()) is None
    assert build_open_question_writer(Settings(fallback_llm_base_url="http://x/v1")) is None
    gemini = build_open_question_writer(Settings(gemini_api_key=SecretStr("test-key")))
    assert isinstance(gemini, LangChainOpenQuestionWriter)
    both = build_open_question_writer(
        Settings(
            gemini_api_key=SecretStr("test-key"),
            fallback_llm_base_url="http://localhost:11434/v1",
            fallback_llm_model="llama3",
        )
    )
    assert isinstance(both, LangChainOpenQuestionWriter)
    ollama_only = build_open_question_writer(
        Settings(fallback_llm_base_url="http://localhost:11434/v1", fallback_llm_model="llama3")
    )
    assert isinstance(ollama_only, LangChainOpenQuestionWriter)
    semantic = build_content_pipeline(
        Settings(gemini_api_key=SecretStr("test-key")),
        build_embedding_backend(Settings(embedding_backend="hash")),
    )
    assert isinstance(semantic.open_questions, LangChainOpenQuestionWriter)
