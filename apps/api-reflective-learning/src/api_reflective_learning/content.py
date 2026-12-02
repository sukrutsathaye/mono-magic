"""Turn a topic's paragraphs into stored paragraphs, keywords and questions.

Shared by legacy seeding and (later) live ingestion. Questions come from the
deterministic ``TemplateLLMQuestionGenerator`` fallback, so no LLM or API key is needed;
an LLM client can be injected into the generator later without changing this module.
"""

from __future__ import annotations

import re
from collections.abc import Awaitable, Callable, Sequence

from py_data_access_interfaces import DataAccessError, Err, Result, ok
from py_data_access_interfaces.reflective import (
    ChapterQuestionBundle,
    IngestionStatus,
    KeywordDTO,
    ParagraphDTO,
)
from py_reflective_nlp import HybridKeywordExtractor, TemplateLLMQuestionGenerator
from py_reflective_nlp.fixtures import CuratedSubjectiveQuestion
from py_utils_nlp import split_sentences

from .records import (
    KeywordRecord,
    McqQuestionRecord,
    ParagraphRecord,
    SubjectiveQuestionRecord,
    TopicRecord,
    utc_now,
)
from .store import ReflectiveStore

CHAPTER_SIZE = 10
"""Paragraphs per chapter; matches the client's default ``pageSize``."""

StageCallback = Callable[[IngestionStatus], Awaitable[None]]
"""Notified when the pipeline enters the extracting and generating stages."""

MCQS_PER_CHAPTER = 6
SUBJECTIVE_PER_CHAPTER = 1


def slugify(title: str) -> str:
    """Return a URL-safe slug for ``title``."""
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "topic"


def reference_sentences(term: str, paragraphs: Sequence[ParagraphDTO], limit: int = 3) -> list[str]:
    """Return up to ``limit`` sentences that mention ``term`` (case-insensitive)."""
    needle = term.lower()
    found: list[str] = []
    for paragraph in paragraphs:
        for sentence in split_sentences(paragraph.text):
            if needle in sentence.lower() and sentence not in found:
                found.append(sentence)
                if len(found) >= limit:
                    return found
    return found


def _keyword_records(
    topic_id: str,
    extracted: list[KeywordDTO],
    paragraphs: Sequence[ParagraphDTO],
    approved_terms: set[str] | None,
) -> list[KeywordRecord]:
    """Turn extracted keywords into records and apply curated approvals.

    Args:
        topic_id: Topic the keywords belong to.
        extracted: Keywords returned by the NLP extractor.
        paragraphs: Topic paragraphs, searched for curated terms the extractor missed.
        approved_terms: Curated terms (case-insensitive). Matching keywords are approved
            and the rest rejected; curated terms found in the text but not extracted are
            added as approved. ``None`` leaves every keyword undecided.

    Returns:
        One ``KeywordRecord`` per distinct term, keyed case-insensitively.
    """
    approved_lower = {t.lower() for t in approved_terms} if approved_terms is not None else None
    records: dict[str, KeywordRecord] = {}
    for kw in extracted:
        decision = None if approved_lower is None else kw.term.lower() in approved_lower
        records[kw.term.lower()] = KeywordRecord(
            topic_id=topic_id,
            term=kw.term,
            paragraph_indices=kw.paragraph_indices,
            is_person=kw.is_person,
            pos_pattern=kw.pos_pattern,
            frequency=kw.frequency,
            approved=decision,
        )
    # Curated terms the extractor missed still belong in the topic.
    for term in sorted(approved_terms or ()):
        if term.lower() in records:
            continue
        indices = [p.index for p in paragraphs if term.lower() in p.text.lower()]
        if indices:
            records[term.lower()] = KeywordRecord(
                topic_id=topic_id,
                term=term,
                paragraph_indices=indices,
                frequency=len(indices),
                approved=True,
            )
    return list(records.values())


async def build_topic_content(
    store: ReflectiveStore,
    topic: TopicRecord,
    paragraphs: Sequence[ParagraphDTO],
    *,
    approved_terms: set[str] | None = None,
    curated_questions: Sequence[CuratedSubjectiveQuestion] | None = None,
    generator: TemplateLLMQuestionGenerator | None = None,
    on_stage: StageCallback | None = None,
) -> Result[TopicRecord, DataAccessError]:
    """Store paragraphs, keywords and questions for ``topic`` and mark it ready.

    Args:
        store: Target repositories; ``topic`` must already exist in ``store.topics``.
        topic: The topic being filled.
        paragraphs: Source paragraphs with absolute indices.
        approved_terms: Teacher-approved keywords (legacy curation), if any.
        curated_questions: Teacher-written subjective questions, stored as approved.
        generator: Question generator; defaults to the deterministic template generator.
        on_stage: Optional progress hook for live ingestion.

    Returns:
        The updated topic record with counts and ``READY`` status.
    """
    for paragraph in paragraphs:
        created = await store.paragraphs.create(
            ParagraphRecord(
                id=ParagraphRecord.make_id(topic.id, paragraph.index),
                topic_id=topic.id,
                index=paragraph.index,
                heading=paragraph.heading,
                text=paragraph.text,
            )
        )
        if isinstance(created, Err):
            return created

    if on_stage is not None:
        await on_stage(IngestionStatus.EXTRACTING)
    extracted = await HybridKeywordExtractor().extract(paragraphs)
    if isinstance(extracted, Err):
        return extracted
    keywords = _keyword_records(topic.id, extracted.value, paragraphs, approved_terms)
    for keyword in keywords:
        created_kw = await store.keywords.create(keyword)
        if isinstance(created_kw, Err):
            return created_kw

    if on_stage is not None:
        await on_stage(IngestionStatus.GENERATING)
    gen = generator or TemplateLLMQuestionGenerator()
    want_generated_subjective = not curated_questions
    for start in range(0, len(paragraphs), CHAPTER_SIZE):
        chapter = paragraphs[start : start + CHAPTER_SIZE]
        bundle = await gen.generate_for_chapter(
            topic.title,
            chapter,
            max_mcqs=MCQS_PER_CHAPTER,
            max_subjective=SUBJECTIVE_PER_CHAPTER if want_generated_subjective else 0,
        )
        if isinstance(bundle, Err):
            return bundle
        stored = await _store_bundle(store, topic.id, bundle.value)
        if isinstance(stored, Err):
            return stored

    for curated in curated_questions or ():
        created_q = await store.subjective_questions.create(
            SubjectiveQuestionRecord(
                topic_id=topic.id,
                keyword=curated.keyword,
                prompt=curated.prompt,
                reference_sentences=reference_sentences(curated.keyword, paragraphs),
                approved=True,
            )
        )
        if isinstance(created_q, Err):
            return created_q

    return await store.topics.update(
        topic.id,
        {
            "status": IngestionStatus.READY,
            "paragraph_count": len(paragraphs),
            "keyword_count": len(keywords),
            "approved_keyword_count": sum(1 for k in keywords if k.approved),
            "updated_at": utc_now(),
        },
    )


async def _store_bundle(
    store: ReflectiveStore, topic_id: str, bundle: ChapterQuestionBundle
) -> Result[None, DataAccessError]:
    """Persist every generated MCQ and subjective question for a topic.

    Args:
        store: Repository bundle to write into.
        topic_id: Topic the questions belong to.
        bundle: Questions generated for one chapter.

    Returns:
        ``Ok(None)`` when every insert succeeds, otherwise the first ``Err``.
    """
    for item in bundle.mcqs:
        created = await store.mcq_questions.create(
            McqQuestionRecord(
                topic_id=topic_id,
                paragraph_index=item.paragraph_index,
                keyword=item.concept,
                prompt=item.question_stem,
                correct_answer=item.correct_answer,
                distractors=[d.text for d in item.distractors],
                explanation=item.explanation,
            )
        )
        if isinstance(created, Err):
            return created
    for item in bundle.subjective_questions:
        created_q = await store.subjective_questions.create(
            SubjectiveQuestionRecord(
                topic_id=topic_id,
                keyword=item.concept,
                prompt=item.prompt,
                reference_sentences=[item.model_answer],
            )
        )
        if isinstance(created_q, Err):
            return created_q
    return ok(None)
