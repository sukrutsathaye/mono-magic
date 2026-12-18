"""Import the bundled legacy topics (2020-21 Kivy app) into the store.

Run against the local stack with ``pnpm nx run api-reflective-learning:seed``, or set
``REFLECTIVE_SEED_LEGACY_TOPICS=true`` to import missing topics on API startup.
Re-running skips topics that already exist; pass ``--refresh`` to regenerate the keywords
and questions of legacy topics that are already stored (paragraphs are kept).
"""

from __future__ import annotations

import asyncio
import sys

from py_data_access_interfaces import DataAccessError, Err, Result, ok
from py_data_access_interfaces.reflective import IngestionStatus, SourceKind
from py_reflective_nlp.fixtures import LegacyTopicFixture, load_legacy_topics

from .content import (
    ContentPipeline,
    build_topic_content,
    clear_generated_content,
    generate_topic_content,
)
from .records import TopicRecord
from .store import ReflectiveStore


def legacy_topic_id(slug: str) -> str:
    """Stable id for a legacy topic, so seeding is idempotent."""
    return f"legacy-{slug}"


async def seed_legacy_topic(
    store: ReflectiveStore,
    fixture: LegacyTopicFixture,
    pipeline: ContentPipeline | None = None,
    *,
    refresh: bool = False,
) -> Result[bool, DataAccessError]:
    """Import one fixture, or regenerate its keywords and questions when ``refresh``.

    Args:
        store: Target repositories.
        fixture: The bundled legacy topic.
        pipeline: Keyword and question strategy; ``None`` uses the statistical one.
        refresh: Regenerate an existing topic's keywords and questions instead of
            skipping it. Teacher curation comes from the fixture again.

    Returns:
        ``Ok(True)`` when the topic was added or regenerated, ``Ok(False)`` when skipped.
    """
    topic_id = legacy_topic_id(fixture.slug)
    existing = await store.topics.find_by_id(topic_id)
    if isinstance(existing, Err):
        return existing
    if existing.value is not None:
        if not refresh:
            return ok(False)
        cleared = await clear_generated_content(store, topic_id)
        if isinstance(cleared, Err):
            return cleared
        regenerated = await generate_topic_content(
            store,
            existing.value,
            fixture.to_paragraphs(),
            approved_terms=set(fixture.approved_keywords) if fixture.approved_keywords else None,
            curated_questions=fixture.curated_subjective_questions,
            pipeline=pipeline,
        )
        return regenerated if isinstance(regenerated, Err) else ok(True)
    created = await store.topics.create(
        TopicRecord(
            id=topic_id,
            title=fixture.title,
            slug=fixture.slug,
            source_kind=SourceKind.WIKIPEDIA,
            status=IngestionStatus.EXTRACTING,
            origin="legacy",
        )
    )
    if isinstance(created, Err):
        return created
    built = await build_topic_content(
        store,
        created.value,
        fixture.to_paragraphs(),
        approved_terms=set(fixture.approved_keywords) if fixture.approved_keywords else None,
        curated_questions=fixture.curated_subjective_questions,
        pipeline=pipeline,
    )
    if isinstance(built, Err):
        return built
    return ok(True)


async def seed_legacy_topics(
    store: ReflectiveStore,
    pipeline: ContentPipeline | None = None,
    *,
    refresh: bool = False,
) -> Result[list[str], DataAccessError]:
    """Import every bundled legacy topic (see :func:`seed_legacy_topic`).

    Returns:
        The slugs that were added, or regenerated when ``refresh`` is set.
    """
    added: list[str] = []
    for fixture in load_legacy_topics():
        result = await seed_legacy_topic(store, fixture, pipeline, refresh=refresh)
        if isinstance(result, Err):
            return result
        if result.value:
            added.append(fixture.slug)
    return ok(added)


async def _main(refresh: bool = False) -> int:  # pragma: no cover - thin CLI
    """Seed the legacy topics into the database from ``DATABASE_URL``.

    Args:
        refresh: Regenerate keywords and questions of topics already stored.

    Returns:
        The process exit code: 0 on success, 1 when the database is unreachable
        or seeding fails.
    """
    import asyncpg  # pyright: ignore[reportMissingTypeStubs]

    from .main import build_content_pipeline, build_embedding_backend
    from .settings import get_settings
    from .store import postgres_store

    settings = get_settings()
    try:
        pool = await asyncpg.create_pool(settings.database_url)  # pyright: ignore[reportUnknownMemberType]
    except (OSError, asyncpg.PostgresError) as exc:  # pyright: ignore[reportUnknownMemberType]
        print(
            f"Could not connect to {settings.database_url.split('@')[-1]}: {exc}\n"
            "Start the stack with `supabase start` in apps/api-reflective-learning "
            "(Postgres on 55322), and stop other local Supabase stacks that may hold "
            "the port, or set REFLECTIVE_DATABASE_URL."
        )
        return 1
    pipeline = build_content_pipeline(settings, build_embedding_backend(settings))
    try:
        result = await seed_legacy_topics(
            postgres_store(pool, schema=settings.database_schema), pipeline, refresh=refresh
        )
    finally:
        await pool.close()  # pyright: ignore[reportUnknownMemberType]
    if isinstance(result, Err):
        print(f"Seeding failed: {result.error.message}")
        return 1
    verb = "Regenerated or added" if refresh else "Added"
    print(f"{verb} {len(result.value)} legacy topics: {', '.join(result.value) or 'none'}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(asyncio.run(_main(refresh="--refresh" in sys.argv[1:])))
