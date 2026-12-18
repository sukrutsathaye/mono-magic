"""FastAPI entrypoint and lifespan-managed singletons for ``api-reflective-learning``."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import AsyncGenerator, Awaitable, Callable
from contextlib import AsyncExitStack, asynccontextmanager
from dataclasses import dataclass

import asyncpg  # pyright: ignore[reportMissingTypeStubs]
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.language_models import BaseChatModel
from py_data_access_interfaces import Err
from py_data_access_interfaces.reflective import EmbeddingBackend, SemanticGrader
from py_data_access_supabase import SupabaseJwtVerifier
from py_reflective_nlp import (
    ContentSourceRegistry,
    DeterministicHashEmbeddingBackend,
    FastEmbedBackend,
    FastEmbedSemanticGrader,
    LangChainOpenQuestionWriter,
    MarkdownTextSource,
    OpenQuestionWriter,
    SpacyPhraseFinder,
    WikipediaApiSource,
    gemini_chat_model,
    openai_compatible_chat_model,
)

from .auth import TokenVerifier
from .content import ContentPipeline, semantic_pipeline, statistical_pipeline
from .errors import install_error_handlers
from .ingestion import IngestionService, ProgressBroker
from .routes_curation import router as curation_router
from .routes_ingest import router as ingest_router
from .routes_progress import router as progress_router
from .routes_quiz import router as quiz_router
from .routes_topics import router as topics_router
from .seed import seed_legacy_topics
from .settings import Settings, get_settings
from .store import ReflectiveStore, postgres_store

logger = logging.getLogger("api_reflective_learning")


@dataclass(slots=True)
class AppState:
    """Application-scoped singletons, available as ``app.state.services``."""

    store: ReflectiveStore
    verifier: TokenVerifier
    grader: SemanticGrader
    ingestion: IngestionService
    pipeline: ContentPipeline | None = None


def build_embedding_backend(settings: Settings) -> EmbeddingBackend:
    """Embedding backend for the configured ``embedding_backend`` setting."""
    if settings.embedding_backend == "fastembed":
        return FastEmbedBackend(settings.embedding_model)
    return DeterministicHashEmbeddingBackend()


def build_grader(settings: Settings, backend: EmbeddingBackend | None = None) -> SemanticGrader:
    """Semantic grader over ``backend``, or the configured backend when omitted."""
    return FastEmbedSemanticGrader(backend or build_embedding_backend(settings))


def build_open_question_writer(settings: Settings) -> OpenQuestionWriter | None:
    """LLM chain for open questions: Gemini, then the OpenAI-compatible fallback.

    Args:
        settings: Service settings; providers without credentials are left out.

    Returns:
        The writer, or ``None`` when no provider is configured (local prompts only).
    """
    models: list[BaseChatModel] = []
    if settings.gemini_api_key is not None:
        models.append(
            gemini_chat_model(settings.gemini_api_key.get_secret_value(), settings.gemini_model)
        )
    if settings.fallback_llm_base_url and settings.fallback_llm_model:
        key = settings.fallback_llm_api_key
        models.append(
            openai_compatible_chat_model(
                settings.fallback_llm_base_url,
                key.get_secret_value() if key is not None else "none",
                settings.fallback_llm_model,
            )
        )
    if not models:
        return None
    return LangChainOpenQuestionWriter.from_chat_models(models[0], *models[1:])


def build_content_pipeline(settings: Settings, backend: EmbeddingBackend) -> ContentPipeline:
    """Keyword and question strategy for the configured ``content_pipeline`` setting.

    Args:
        settings: Service settings.
        backend: Embedding backend shared with grading.

    Returns:
        The semantic pipeline (spaCy phrases + ``backend``, plus LLM open questions when
        a provider is configured) or the statistical one.
    """
    if settings.content_pipeline == "semantic":
        return semantic_pipeline(SpacyPhraseFinder(), backend, build_open_question_writer(settings))
    return statistical_pipeline()


async def warm_up_pipeline(pipeline: ContentPipeline) -> None:
    """Load the spaCy pipeline at startup, off the event loop, when the pipeline uses it."""
    phrases = pipeline.phrases
    if isinstance(phrases, SpacyPhraseFinder):
        logger.info("Loading spaCy pipeline for keyword extraction")
        await asyncio.to_thread(phrases.warm_up)


async def warm_up_embeddings(backend: EmbeddingBackend) -> None:
    """Download and load a real model at startup, off the event loop.

    A missing or unreachable model then fails the deploy instead of the first answer.
    """
    if isinstance(backend, FastEmbedBackend):
        logger.info("Loading embedding model %s", backend.model_name)
        await asyncio.to_thread(backend.warm_up)


def build_registry(http_client: httpx.AsyncClient) -> ContentSourceRegistry:
    """Content sources available to ingestion (Wikipedia, raw text, Markdown)."""
    return ContentSourceRegistry([WikipediaApiSource(http_client), MarkdownTextSource()])


ServicesFactory = Callable[[Settings, AsyncExitStack], Awaitable[AppState]]


async def default_services(settings: Settings, stack: AsyncExitStack) -> AppState:
    """Connect to Supabase Postgres and build the token verifier."""
    pool = await asyncpg.create_pool(settings.database_url, min_size=1, max_size=10)  # pyright: ignore[reportUnknownMemberType]
    stack.push_async_callback(pool.close)  # pyright: ignore[reportUnknownMemberType, reportUnknownArgumentType]
    verifier = (
        SupabaseJwtVerifier(jwt_secret=settings.jwt_secret, issuer=settings.auth_issuer)
        if settings.jwt_secret
        else SupabaseJwtVerifier(jwks_url=settings.jwks_url, issuer=settings.auth_issuer)
    )
    http_client = httpx.AsyncClient(timeout=15.0)
    stack.push_async_callback(http_client.aclose)
    store = postgres_store(pool, schema=settings.database_schema)
    backend = build_embedding_backend(settings)
    await warm_up_embeddings(backend)
    pipeline = build_content_pipeline(settings, backend)
    await warm_up_pipeline(pipeline)
    ingestion = IngestionService(store, build_registry(http_client), ProgressBroker(), pipeline)
    stack.push_async_callback(ingestion.aclose)
    return AppState(
        store=store,
        verifier=verifier,
        grader=build_grader(settings, backend),
        ingestion=ingestion,
        pipeline=pipeline,
    )


def create_app(
    settings: Settings | None = None, services: ServicesFactory = default_services
) -> FastAPI:
    """Build the FastAPI app; tests pass an in-memory ``services`` factory."""
    config = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
        """Build the app's services on startup and close them on shutdown.

        Also seeds the legacy topics when ``seed_legacy_topics`` is enabled.
        """
        async with AsyncExitStack() as stack:
            state = await services(config, stack)
            app.state.services = state
            if config.seed_legacy_topics:
                seeded = await seed_legacy_topics(state.store, state.pipeline)
                if isinstance(seeded, Err):
                    logger.warning("Legacy topic seeding failed: %s", seeded.error.message)
                elif seeded.value:
                    logger.info("Seeded legacy topics: %s", ", ".join(seeded.value))
            yield

    app = FastAPI(
        title="Reflective Learning API",
        version="0.1.0",
        summary="Topics, reading, quizzes and teacher curation for Reflective Learning.",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.cors_origins,
        allow_methods=["GET", "POST", "PUT", "PATCH", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    install_error_handlers(app)
    app.include_router(topics_router)
    app.include_router(quiz_router)
    app.include_router(progress_router)
    app.include_router(curation_router)
    app.include_router(ingest_router)

    @app.get("/healthz", tags=["health"], summary="Liveness probe")
    async def healthz() -> dict[str, str]:
        """Returns liveness probe status."""
        return {"status": "ok", "service": "api-reflective-learning"}

    return app


app = create_app()
