"""Content pipeline helpers and legacy seeding."""

from __future__ import annotations

import importlib.util
from collections.abc import AsyncGenerator

import pytest
from api_reflective_learning.content import (
    build_topic_content,
    clear_generated_content,
    reference_sentences,
    semantic_pipeline,
    slugify,
)
from api_reflective_learning.records import TopicRecord
from api_reflective_learning.seed import legacy_topic_id, seed_legacy_topic, seed_legacy_topics
from api_reflective_learning.store import ReflectiveStore, eq, find_all, sqlite_store
from py_data_access_interfaces import is_ok
from py_data_access_interfaces.reflective import IngestionStatus, ParagraphDTO
from py_reflective_nlp import DeterministicHashEmbeddingBackend, SpacyPhraseFinder
from py_reflective_nlp.fixtures import load_legacy_topic


@pytest.fixture
async def store() -> AsyncGenerator[ReflectiveStore]:
    created = sqlite_store()
    yield created
    await created.aclose()


def test_slugify() -> None:
    assert slugify("Black Hole!  (Physics)") == "black-hole-physics"
    assert slugify("???") == "topic"


def test_reference_sentences_match_case_insensitively_and_cap() -> None:
    paragraphs = [
        ParagraphDTO(index=0, text="A Proton is small. Neutrons too. The proton is positive."),
        ParagraphDTO(index=1, text="Protons attract electrons."),
    ]
    assert reference_sentences("proton", paragraphs, limit=2) == [
        "A Proton is small.",
        "The proton is positive.",
    ]
    assert reference_sentences("quark", paragraphs) == []


async def test_curated_terms_missing_from_extraction_are_kept(store: ReflectiveStore) -> None:
    topic = TopicRecord(id="t1", title="Atoms", slug="atoms")
    assert is_ok(await store.topics.create(topic))
    paragraphs = [
        ParagraphDTO(index=0, text="Atoms contain protons, neutrons and electrons in shells."),
        ParagraphDTO(index=1, text="The nucleus holds protons and neutrons; zzyzx appears once."),
    ]
    built = await build_topic_content(store, topic, paragraphs, approved_terms={"zzyzx", "absent"})
    assert is_ok(built)
    assert built.value.status == IngestionStatus.READY
    keywords = await find_all(store.keywords, [eq("topic_id", "t1")])
    assert is_ok(keywords)
    by_term = {k.term: k for k in keywords.value}
    assert by_term["zzyzx"].approved is True
    assert by_term["zzyzx"].paragraph_indices == [1]
    assert "absent" not in by_term
    assert all(k.approved in (True, False) for k in keywords.value)


async def test_legacy_seeding_is_idempotent(store: ReflectiveStore) -> None:
    fixture = load_legacy_topic("proton")
    first = await seed_legacy_topic(store, fixture)
    again = await seed_legacy_topic(store, fixture)
    assert is_ok(first) and first.value is True
    assert is_ok(again) and again.value is False
    paragraphs = await find_all(store.paragraphs, [eq("topic_id", legacy_topic_id("proton"))])
    assert is_ok(paragraphs)
    assert len(paragraphs.value) == len(fixture.paragraphs)


needs_spacy = pytest.mark.skipif(
    importlib.util.find_spec("en_core_web_sm") is None, reason="needs the 'phrases' extra"
)


@needs_spacy
async def test_semantic_pipeline_builds_unique_questions(store: ReflectiveStore) -> None:
    fixture = load_legacy_topic("proton")
    pipeline = semantic_pipeline(SpacyPhraseFinder(), DeterministicHashEmbeddingBackend())
    assert is_ok(await seed_legacy_topic(store, fixture, pipeline))
    topic_id = legacy_topic_id("proton")

    keywords = await find_all(store.keywords, [eq("topic_id", topic_id)])
    assert is_ok(keywords)
    terms = [k.term.lower() for k in keywords.value]
    assert "proton" in terms
    assert len(terms) == len(set(terms))

    mcqs = await find_all(store.mcq_questions, [eq("topic_id", topic_id)])
    assert is_ok(mcqs)
    assert mcqs.value
    answers = [q.correct_answer for q in mcqs.value]
    assert len(answers) == len(set(answers))
    assert len({q.prompt for q in mcqs.value}) == len(mcqs.value)
    rejected = {k.term for k in keywords.value if k.approved is False}
    assert not rejected & set(answers)


async def test_refresh_regenerates_existing_legacy_topics(store: ReflectiveStore) -> None:
    fixture = load_legacy_topic("proton")
    topic_id = legacy_topic_id("proton")
    assert is_ok(await seed_legacy_topic(store, fixture))
    before = await find_all(store.mcq_questions, [eq("topic_id", topic_id)])
    assert is_ok(before)

    refreshed = await seed_legacy_topics(store, refresh=True)
    assert is_ok(refreshed)
    assert "proton" in refreshed.value

    after = await find_all(store.mcq_questions, [eq("topic_id", topic_id)])
    assert is_ok(after)
    assert len(after.value) == len(before.value)
    assert not {q.id for q in before.value} & {q.id for q in after.value}
    paragraphs = await find_all(store.paragraphs, [eq("topic_id", topic_id)])
    assert is_ok(paragraphs)
    assert len(paragraphs.value) == len(fixture.paragraphs)


async def test_clear_generated_content_keeps_paragraphs(store: ReflectiveStore) -> None:
    fixture = load_legacy_topic("proton")
    topic_id = legacy_topic_id("proton")
    assert is_ok(await seed_legacy_topic(store, fixture))
    cleared = await clear_generated_content(store, topic_id)
    assert is_ok(cleared)
    assert cleared.value > 0
    keywords = await find_all(store.keywords, [eq("topic_id", topic_id)])
    mcqs = await find_all(store.mcq_questions, [eq("topic_id", topic_id)])
    subjective = await find_all(store.subjective_questions, [eq("topic_id", topic_id)])
    assert is_ok(keywords) and keywords.value == []
    assert is_ok(mcqs) and mcqs.value == []
    assert is_ok(subjective) and subjective.value == []
    paragraphs = await find_all(store.paragraphs, [eq("topic_id", topic_id)])
    assert is_ok(paragraphs) and paragraphs.value
