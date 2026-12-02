"""Import the bundled legacy topics (2020-21 Kivy app) into the store.

Run against the local stack with ``pnpm nx run api-reflective-learning:seed``, or set
``REFLECTIVE_SEED_LEGACY_TOPICS=true`` to import missing topics on API startup.
Re-running skips topics that already exist.
"""

from __future__ import annotations

import asyncio

from py_data_access_interfaces import DataAccessError, Err, Result, ok
from py_data_access_interfaces.reflective import IngestionStatus, SourceKind
from py_reflective_nlp.fixtures import LegacyTopicFixture, load_legacy_topics

from .content import build_topic_content
from .records import TopicRecord
from .store import ReflectiveStore


def legacy_topic_id(slug: str) -> str:
    """Stable id for a legacy topic, so seeding is idempotent."""
    return f"legacy-{slug}"


async def seed_legacy_topic(
    store: ReflectiveStore, fixture: LegacyTopicFixture
) -> Result[bool, DataAccessError]:
    """Import one fixture; returns ``Ok(False)`` when it is already present."""
    topic_id = legacy_topic_id(fixture.slug)
    existing = await store.topics.find_by_id(topic_id)
    if isinstance(existing, Err):
        return existing
    if existing.value is not None:
        return ok(False)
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
    )
    if isinstance(built, Err):
        return built
    return ok(True)


async def seed_legacy_topics(store: ReflectiveStore) -> Result[list[str], DataAccessError]:
    """Import every bundled legacy topic; returns the slugs that were added."""
    added: list[str] = []
    for fixture in load_legacy_topics():
        result = await seed_legacy_topic(store, fixture)
        if isinstance(result, Err):
            return result
        if result.value:
            added.append(fixture.slug)
    return ok(added)


async def _main() -> int:  # pragma: no cover - thin CLI over the tested functions
    """Seed the legacy topics into the database from ``DATABASE_URL``.

    Returns:
        The process exit code: 0 on success, 1 when the database is unreachable
        or seeding fails.
    """
    import asyncpg  # pyright: ignore[reportMissingTypeStubs]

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
    try:
        result = await seed_legacy_topics(postgres_store(pool, schema=settings.database_schema))
    finally:
        await pool.close()  # pyright: ignore[reportUnknownMemberType]
    if isinstance(result, Err):
        print(f"Seeding failed: {result.error.message}")
        return 1
    print(f"Added {len(result.value)} legacy topics: {', '.join(result.value) or 'none'}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(asyncio.run(_main()))
