"""Turn a topic's paragraphs into stored paragraphs, keywords and questions.

Shared by legacy seeding and live ingestion. A :class:`ContentPipeline` decides how
keywords and questions are made: :func:`semantic_pipeline` (spaCy noun phrases ranked by
sentence embeddings, then topic-aware questions) in the running service, or
:func:`statistical_pipeline` (YAKE + TextRank and template questions, no models) in
lightweight tests. Neither needs an LLM; when an LLM writer is configured it writes the
open questions in one call per topic, and any failure falls back to the local prompts.
"""

from __future__ import annotations

import logging
import re
from collections.abc import Awaitable, Callable, Sequence
from dataclasses import dataclass

from py_data_access_interfaces import DataAccessError, DataRepository, Err, Result, ok
from py_data_access_interfaces.reflective import (
    ChapterQuestionBundle,
    EmbeddingBackend,
    IngestionStatus,
    KeywordDTO,
    KeywordExtractor,
    LLMQuestionGenerator,
    ParagraphDTO,
    SmartSubjectiveItem,
)
from py_reflective_nlp import (
    HybridKeywordExtractor,
    KeywordQuestionGenerator,
    OpenQuestionWriter,
    PhraseSource,
    SemanticKeywordExtractor,
    TemplateLLMQuestionGenerator,
    choose_open_question_targets,
)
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
from .store import ReflectiveStore, eq, find_all

logger = logging.getLogger("api_reflective_learning.content")

CHAPTER_SIZE = 10
"""Paragraphs per chapter; matches the client's default ``pageSize``."""

StageCallback = Callable[[IngestionStatus], Awaitable[None]]
"""Notified when the pipeline enters the extracting and generating stages."""

MCQS_PER_CHAPTER = 6
SUBJECTIVE_PER_CHAPTER = 1


@dataclass(frozen=True, slots=True)
class ContentPipeline:
    """How a topic's keywords and questions are produced.

    Attributes:
        extractor_for: Builds the keyword extractor for a topic title.
        generator_for: Builds the question generator for a topic from its stored
            keywords (best-first, with teacher decisions applied).
        phrases: The phrase source behind ``extractor_for``, if any, so the service can
            load its model at startup.
        open_questions: Optional LLM writer for open questions. When it fails, the
            question generator's own open questions are used instead.
    """

    extractor_for: Callable[[str], KeywordExtractor]
    generator_for: Callable[[Sequence[KeywordDTO]], LLMQuestionGenerator]
    phrases: PhraseSource | None = None
    open_questions: OpenQuestionWriter | None = None


def statistical_pipeline() -> ContentPipeline:
    """Return the model-free pipeline: YAKE + TextRank keywords and template questions."""
    return ContentPipeline(
        extractor_for=lambda _title: HybridKeywordExtractor(),
        generator_for=lambda _keywords: TemplateLLMQuestionGenerator(),
    )


def semantic_pipeline(
    phrases: PhraseSource,
    embeddings: EmbeddingBackend,
    open_questions: OpenQuestionWriter | None = None,
) -> ContentPipeline:
    """Return the pipeline used by the service.

    Args:
        phrases: Noun-phrase candidate source, normally a shared ``SpacyPhraseFinder``.
        embeddings: Sentence embedding backend, shared with grading.
        open_questions: Optional LLM writer for open questions (one call per topic).

    Returns:
        A pipeline ranking keywords with ``SemanticKeywordExtractor`` and writing
        questions with a fresh ``KeywordQuestionGenerator`` per topic.
    """
    base = SemanticKeywordExtractor(phrases, embeddings)
    return ContentPipeline(
        extractor_for=base.for_topic,
        generator_for=lambda keywords: KeywordQuestionGenerator(keywords, embeddings),
        phrases=phrases,
        open_questions=open_questions,
    )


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
    pipeline: ContentPipeline | None = None,
    generator: LLMQuestionGenerator | None = None,
    on_stage: StageCallback | None = None,
) -> Result[TopicRecord, DataAccessError]:
    """Store paragraphs, keywords and questions for ``topic`` and mark it ready.

    Args:
        store: Target repositories; ``topic`` must already exist in ``store.topics``.
        topic: The topic being filled.
        paragraphs: Source paragraphs with absolute indices.
        approved_terms: Teacher-approved keywords (legacy curation), if any.
        curated_questions: Teacher-written subjective questions, stored as approved.
        pipeline: Keyword and question strategy; defaults to :func:`statistical_pipeline`.
        generator: Overrides the pipeline's question generator (tests, LLM providers).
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
    return await generate_topic_content(
        store,
        topic,
        paragraphs,
        approved_terms=approved_terms,
        curated_questions=curated_questions,
        pipeline=pipeline,
        generator=generator,
        on_stage=on_stage,
    )


async def generate_topic_content(
    store: ReflectiveStore,
    topic: TopicRecord,
    paragraphs: Sequence[ParagraphDTO],
    *,
    approved_terms: set[str] | None = None,
    curated_questions: Sequence[CuratedSubjectiveQuestion] | None = None,
    pipeline: ContentPipeline | None = None,
    generator: LLMQuestionGenerator | None = None,
    on_stage: StageCallback | None = None,
) -> Result[TopicRecord, DataAccessError]:
    """Extract keywords and generate questions for a topic whose paragraphs are stored.

    Takes the same arguments as :func:`build_topic_content`.

    Returns:
        The updated topic record with counts and ``READY`` status.
    """
    chosen = pipeline or statistical_pipeline()
    if on_stage is not None:
        await on_stage(IngestionStatus.EXTRACTING)
    extracted = await chosen.extractor_for(topic.title).extract(paragraphs)
    if isinstance(extracted, Err):
        return extracted
    keywords = _keyword_records(topic.id, extracted.value, paragraphs, approved_terms)
    for keyword in keywords:
        created_kw = await store.keywords.create(keyword)
        if isinstance(created_kw, Err):
            return created_kw

    if on_stage is not None:
        await on_stage(IngestionStatus.GENERATING)
    keyword_dtos = [_keyword_dto(k) for k in keywords]
    gen = generator or chosen.generator_for(keyword_dtos)
    want_generated_subjective = not curated_questions
    llm_questions: list[SmartSubjectiveItem] = []
    if want_generated_subjective and chosen.open_questions is not None:
        targets = choose_open_question_targets(
            topic.title, keyword_dtos, paragraphs, chapter_size=CHAPTER_SIZE
        )
        written = await chosen.open_questions.write(topic.title, targets)
        if isinstance(written, Err):
            logger.warning(
                "Open questions for %s use local prompts: %s", topic.id, written.error.message
            )
        else:
            llm_questions = written.value
    if llm_questions:
        want_generated_subjective = False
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
    if llm_questions:
        stored = await _store_bundle(
            store, topic.id, ChapterQuestionBundle(subjective_questions=llm_questions)
        )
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


async def clear_generated_content(
    store: ReflectiveStore, topic_id: str
) -> Result[int, DataAccessError]:
    """Delete a topic's keywords and questions so they can be generated again.

    Paragraphs, quiz sessions and reading progress are kept. Teacher decisions on the
    deleted keywords and questions are lost, so callers re-apply curated data.

    Args:
        store: Repository bundle.
        topic_id: Topic whose generated rows are removed.

    Returns:
        The number of rows deleted.
    """
    deleted = 0
    for removed in (
        await _delete_topic_rows(store.keywords, topic_id),
        await _delete_topic_rows(store.mcq_questions, topic_id),
        await _delete_topic_rows(store.subjective_questions, topic_id),
    ):
        if isinstance(removed, Err):
            return removed
        deleted += removed.value
    return ok(deleted)


async def _delete_topic_rows[TRecord: KeywordRecord | McqQuestionRecord | SubjectiveQuestionRecord](
    repo: DataRepository[TRecord, str], topic_id: str
) -> Result[int, DataAccessError]:
    """Delete every row of ``repo`` that belongs to ``topic_id``; return how many."""
    rows = await find_all(repo, [eq("topic_id", topic_id)])
    if isinstance(rows, Err):
        return rows
    for row in rows.value:
        removed = await repo.delete(row.id)
        if isinstance(removed, Err):
            return removed
    return ok(len(rows.value))


def _keyword_dto(record: KeywordRecord) -> KeywordDTO:
    """Convert a stored keyword to the DTO question generators take."""
    return KeywordDTO(
        term=record.term,
        paragraph_indices=record.paragraph_indices,
        is_person=record.is_person,
        pos_pattern=record.pos_pattern,
        frequency=max(1, record.frequency),
        approved=record.approved,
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
