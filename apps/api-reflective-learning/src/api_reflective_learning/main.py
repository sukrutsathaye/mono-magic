"""FastAPI entrypoint and lifespan-managed singletons for ``api-reflective-learning``."""

from __future__ import annotations

import logging
from collections.abc import AsyncGenerator, Awaitable, Callable
from contextlib import AsyncExitStack, asynccontextmanager
from dataclasses import dataclass

import asyncpg  # pyright: ignore[reportMissingTypeStubs]
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from py_data_access_interfaces import Err
from py_data_access_interfaces.reflective import SemanticGrader
from py_data_access_supabase import SupabaseJwtVerifier
from py_reflective_nlp import FastEmbedBackend, FastEmbedSemanticGrader

from .auth import TokenVerifier
from .errors import install_error_handlers
from .routes_curation import router as curation_router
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


def build_grader(settings: Settings) -> SemanticGrader:
    """Semantic grader using the configured embedding backend."""
    if settings.embedding_backend == "fastembed":
        return FastEmbedSemanticGrader(FastEmbedBackend())
    return FastEmbedSemanticGrader()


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
    return AppState(
        store=postgres_store(pool, schema=settings.database_schema),
        verifier=verifier,
        grader=build_grader(settings),
    )


def create_app(
    settings: Settings | None = None, services: ServicesFactory = default_services
) -> FastAPI:
    """Build the FastAPI app; tests pass an in-memory ``services`` factory."""
    config = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
        async with AsyncExitStack() as stack:
            state = await services(config, stack)
            app.state.services = state
            if config.seed_legacy_topics:
                seeded = await seed_legacy_topics(state.store)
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
        allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    install_error_handlers(app)
    app.include_router(topics_router)
    app.include_router(quiz_router)
    app.include_router(curation_router)

    @app.get("/healthz", tags=["health"], summary="Liveness probe")
    async def healthz() -> dict[str, str]:
        """Returns liveness probe status."""
        return {"status": "ok", "service": "api-reflective-learning"}

    return app


app = create_app()
