"""Deterministic, topic-aware question generation from curated or extracted keywords.

:class:`KeywordQuestionGenerator` is built once per topic and remembers what it already
asked, so calling it chapter by chapter never repeats a keyword or a sentence:

* **Fill-in-the-blank MCQs** blank every form of one whole keyword phrase in one sentence,
  skip sentences that would still give the answer away, and spread questions across
  paragraphs.
* **Distractors** are other keywords of the same kind (people for people, phrases of a
  similar length for phrases) that sit close to the answer in embedding space without
  being near-synonyms, so the four options look alike but only one fits.
* **Open questions** rotate through prompts that suit the keyword: "Who was ...?" for
  people, "How is X related to Y?" when two keywords share a sentence, and a few
  explain/describe variants otherwise.

No LLM is needed; this is also the fallback when an LLM provider is unavailable.
"""

from __future__ import annotations

import re
from collections.abc import Sequence
from dataclasses import dataclass

from py_data_access_interfaces import DataAccessError, ErrorCode, Result, err, ok
from py_data_access_interfaces.reflective import (
    BloomLevel,
    ChapterQuestionBundle,
    DistractorChoice,
    EmbeddingBackend,
    KeywordDTO,
    ParagraphDTO,
    SmartMCQItem,
    SmartSubjectiveItem,
)
from py_utils_nlp import cosine_similarity, mmr_select, singular_to_plural, split_sentences

from .phrases import normalize_phrase

BLANK = "_____"
"""Placeholder shown in place of the answer."""

MIN_SENTENCE_WORDS = 6
MAX_SENTENCE_WORDS = 45
IDEAL_SENTENCE_WORDS = 20
MAX_MCQS_PER_PARAGRAPH = 2
DISTRACTOR_COUNT = 3
MAX_DISTRACTOR_SIMILARITY = 0.9
"""Options closer than this to the answer read as synonyms and make the item unfair."""

_GENERIC_PROMPTS: tuple[str, ...] = (
    "Why does the concept of {term} matter in the study of {topic}?",
    "Explain the role that {term} plays in {topic}.",
    "Describe {term} in your own words, using an example from the text.",
    "How would you explain {term} to a classmate who has not read this chapter?",
)
_PROPER_PROMPTS: tuple[str, ...] = (
    "What part does {term} play in the story of {topic}?",
    "Explain why {term} is important to {topic}.",
)
_PERSON_PROMPT = "Who is {term}, and what is their contribution to our understanding of {topic}?"
_TOPIC_PROMPT = "In your own words, explain what {term} means."
_RELATION_PROMPT = "How is {term} related to {other}?"


@dataclass(frozen=True, slots=True)
class _Keyword:
    """A keyword plus the derived data the generator needs."""

    dto: KeywordDTO
    key: str
    rank: int
    pattern: re.Pattern[str]

    @property
    def term(self) -> str:
        """Return the display term."""
        return self.dto.term

    @property
    def words(self) -> frozenset[str]:
        """Return the lowercase content words of the term."""
        return frozenset(w for w in self.key.split() if len(w) > 2)


def _phrase_pattern(term: str) -> re.Pattern[str]:
    """Match ``term`` and its plural as whole words, case-insensitively."""
    words = term.split()
    variants = {term, " ".join([*words[:-1], singular_to_plural(words[-1])])}
    body = "|".join(
        r"\s+".join(re.escape(w) for w in v.split())
        for v in sorted(variants, key=len, reverse=True)
    )
    return re.compile(rf"(?<![\w-])(?:{body})(?![\w-])", re.IGNORECASE)


def _word_disjoint(keywords: list[_Keyword]) -> list[_Keyword]:
    """Keep keywords in order, dropping any that shares a content word with an earlier one."""
    taken: set[str] = set()
    kept: list[_Keyword] = []
    for keyword in keywords:
        if not keyword.words & taken:
            kept.append(keyword)
            taken |= keyword.words
    return kept


class KeywordQuestionGenerator:
    """``LLMQuestionGenerator`` that builds MCQs and open questions from topic keywords."""

    def __init__(
        self,
        keywords: Sequence[KeywordDTO],
        embeddings: EmbeddingBackend | None = None,
    ) -> None:
        """Prepare a generator for one topic.

        Args:
            keywords: The topic's keywords, best-first. Rejected ones
                (``approved is False``) are ignored and approved ones are asked first.
            embeddings: Sentence embedding backend for choosing distractors; without it,
                distractors fall back to keyword rank.
        """
        usable = [k for k in keywords if k.approved is not False]
        usable.sort(key=lambda k: 0 if k.approved else 1)
        seen: set[str] = set()
        self._keywords: list[_Keyword] = []
        for rank, dto in enumerate(usable):
            key = normalize_phrase(dto.term)
            if key and key not in seen:
                seen.add(key)
                self._keywords.append(_Keyword(dto, key, rank, _phrase_pattern(dto.term)))
        self._embeddings = embeddings
        self._vectors: dict[str, list[float]] | None = None
        self._asked_mcq: set[str] = set()
        self._asked_subjective: set[str] = set()
        self._used_sentences: set[str] = set()
        self._prompt_turn = 0
        self._generic_turn = 0

    async def generate_for_chapter(
        self,
        topic: str,
        chapter_paragraphs: Sequence[ParagraphDTO],
        *,
        max_mcqs: int = 8,
        max_subjective: int = 3,
    ) -> Result[ChapterQuestionBundle, DataAccessError]:
        """Generate questions for one chapter without repeating earlier chapters.

        Args:
            topic: Topic title, used in prompts and to skip the topic's own name as a blank.
            chapter_paragraphs: The chapter's paragraphs.
            max_mcqs: Upper bound on MCQs for this chapter.
            max_subjective: Upper bound on open questions for this chapter.

        Returns:
            The chapter bundle, or a ``VALIDATION`` error for a blank topic or chapter.
        """
        if not topic.strip() or not chapter_paragraphs:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="A topic title and at least one paragraph are required.",
                    provider="keyword_question_generator",
                )
            )
        sentences = [
            (p.index, s)
            for p in chapter_paragraphs
            for s in split_sentences(p.text)
            if MIN_SENTENCE_WORDS <= len(s.split()) <= MAX_SENTENCE_WORDS
            and s.rstrip("\"')\u201d").endswith((".", "!", "?"))
        ]
        in_chapter = [k for k in self._keywords if any(k.pattern.search(s) for _, s in sentences)]
        mcqs = self._mcqs(topic, in_chapter, sentences, max_mcqs)
        subjective = self._subjective(topic, in_chapter, sentences, max_subjective)
        return ok(
            ChapterQuestionBundle(
                concepts=[k.term for k in in_chapter[:10]],
                mcqs=mcqs,
                subjective_questions=subjective,
            )
        )

    def _mcqs(
        self,
        topic: str,
        keywords: list[_Keyword],
        sentences: list[tuple[int, str]],
        limit: int,
    ) -> list[SmartMCQItem]:
        """Build up to ``limit`` fill-in-the-blank MCQs, one per keyword and sentence."""
        topic_key = normalize_phrase(topic)
        per_paragraph: dict[int, int] = {}
        items: list[SmartMCQItem] = []
        for keyword in keywords:
            if len(items) >= limit:
                break
            if keyword.key in self._asked_mcq or keyword.key == topic_key:
                continue
            blanked = self._best_blank(keyword, sentences, per_paragraph)
            if blanked is None:
                continue
            paragraph_index, sentence, stem = blanked
            distractors = self._distractors(keyword, stem, topic_key)
            if len(distractors) < DISTRACTOR_COUNT:
                continue
            self._asked_mcq.add(keyword.key)
            self._used_sentences.add(sentence)
            per_paragraph[paragraph_index] = per_paragraph.get(paragraph_index, 0) + 1
            items.append(
                SmartMCQItem(
                    paragraph_index=paragraph_index,
                    concept=keyword.term,
                    bloom_level=BloomLevel.RECALL,
                    question_stem=stem,
                    correct_answer=keyword.term,
                    distractors=[
                        DistractorChoice(
                            text=d.term,
                            misconception_note=(
                                f"{d.term!r} is also part of {topic}, but the passage "
                                f"describes {keyword.term!r} here."
                            ),
                        )
                        for d in distractors
                    ],
                    explanation=f"The text (paragraph {paragraph_index + 1}) says: {sentence}",
                )
            )
        return items

    def _best_blank(
        self,
        keyword: _Keyword,
        sentences: list[tuple[int, str]],
        per_paragraph: dict[int, int],
    ) -> tuple[int, str, str] | None:
        """Return ``(paragraph, sentence, stem)`` for the best unused sentence, if any.

        A sentence is rejected when blanking the keyword still leaves one of its words
        in view (the answer would leak) or when its paragraph already has enough MCQs.
        """
        best: tuple[int, int, str, str] | None = None
        for paragraph_index, sentence in sentences:
            if sentence in self._used_sentences:
                continue
            if per_paragraph.get(paragraph_index, 0) >= MAX_MCQS_PER_PARAGRAPH:
                continue
            stem, count = keyword.pattern.subn(BLANK, sentence)
            if count == 0:
                continue
            leftover = {w.lower() for w in re.findall(r"[A-Za-z]+", stem)}
            if keyword.words & leftover:
                continue
            distance = abs(len(sentence.split()) - IDEAL_SENTENCE_WORDS) + 5 * (count - 1)
            if best is None or distance < best[0]:
                best = (distance, paragraph_index, sentence, stem)
        return None if best is None else (best[1], best[2], best[3])

    def _distractors(self, answer: _Keyword, stem: str, topic_key: str) -> list[_Keyword]:
        """Pick three same-kind keywords that resemble the answer without leaking it.

        The topic's own name is never an option: it often fits the sentence too.
        """
        stem_lower = stem.lower()
        pool = [
            k
            for k in self._keywords
            if k.key not in {answer.key, topic_key}
            and not (k.words & answer.words)
            and not k.pattern.search(stem_lower)
        ]
        word_count = len(answer.key.split())
        tiers = [
            [
                k
                for k in pool
                if k.dto.is_person == answer.dto.is_person
                and abs(len(k.key.split()) - word_count) <= 1
            ],
            [k for k in pool if k.dto.is_person == answer.dto.is_person],
            pool,
        ]
        for tier in tiers:
            if len(tier) >= DISTRACTOR_COUNT:
                return self._closest(answer, tier)
        return []

    def _closest(self, answer: _Keyword, pool: list[_Keyword]) -> list[_Keyword]:
        """Return the three most answer-like keywords in ``pool``, kept apart from each other.

        Options never share a content word ("stellar black hole" and "small black hole"),
        so no two of them can be told apart by wording alone.
        """
        by_rank = _word_disjoint(sorted(pool, key=lambda k: k.rank))
        fallback = by_rank[:DISTRACTOR_COUNT] if len(by_rank) >= DISTRACTOR_COUNT else []
        vectors = self._keyword_vectors()
        if vectors is None:
            return fallback
        target = vectors[answer.key]
        similarity = {k.key: cosine_similarity(target, vectors[k.key]) for k in pool}
        ordered = _word_disjoint(
            sorted(
                (k for k in pool if similarity[k.key] < MAX_DISTRACTOR_SIMILARITY),
                key=lambda k: (-similarity[k.key], k.rank),
            )
        )
        if len(ordered) < DISTRACTOR_COUNT:
            return fallback
        shortlist = ordered[: DISTRACTOR_COUNT * 4]
        picks = mmr_select(
            [similarity[k.key] for k in shortlist],
            [vectors[k.key] for k in shortlist],
            k=DISTRACTOR_COUNT,
            diversity=0.3,
        )
        return [shortlist[i] for i in picks]

    def _keyword_vectors(self) -> dict[str, list[float]] | None:
        """Embed every keyword once, on first use."""
        if self._embeddings is None:
            return None
        if self._vectors is None:
            embedded = self._embeddings.embed([k.term for k in self._keywords])
            self._vectors = {k.key: v for k, v in zip(self._keywords, embedded, strict=True)}
        return self._vectors

    def _subjective(
        self,
        topic: str,
        keywords: list[_Keyword],
        sentences: list[tuple[int, str]],
        limit: int,
    ) -> list[SmartSubjectiveItem]:
        """Build up to ``limit`` open questions with prompts suited to each keyword."""
        topic_key = normalize_phrase(topic)
        items: list[SmartSubjectiveItem] = []
        for keyword in keywords:
            if len(items) >= limit:
                break
            if keyword.key in self._asked_subjective:
                continue
            mentions = [s for _, s in sentences if keyword.pattern.search(s)]
            if not mentions:
                continue
            if keyword.dto.is_person:
                prompt = _PERSON_PROMPT.format(term=keyword.term, topic=topic)
            elif keyword.key == topic_key:
                prompt = _TOPIC_PROMPT.format(term=keyword.term)
            elif keyword.dto.pos_pattern.startswith("PROPN"):
                template = _PROPER_PROMPTS[self._prompt_turn % len(_PROPER_PROMPTS)]
                self._prompt_turn += 1
                prompt = template.format(term=keyword.term, topic=topic)
            else:
                prompt, mentions = self._rotating_prompt(
                    topic, keyword, [k for k in keywords if k.key != topic_key], mentions
                )
            reference = list(dict.fromkeys(mentions))[:3]
            self._asked_subjective.add(keyword.key)
            items.append(
                SmartSubjectiveItem(
                    concept=keyword.term,
                    bloom_level=BloomLevel.UNDERSTAND,
                    prompt=prompt,
                    model_answer=" ".join(reference),
                    rubric_key_points=[f"Mentions: {s[:100]}" for s in reference]
                    + ([f"Uses {keyword.term!r} accurately."] if len(reference) < 2 else []),
                )
            )
        return items

    def _rotating_prompt(
        self, topic: str, keyword: _Keyword, keywords: list[_Keyword], mentions: list[str]
    ) -> tuple[str, list[str]]:
        """Alternate relation and explain/describe prompts so a topic reads varied.

        Returns:
            The prompt and the reference sentences, with sentences naming both keywords
            first for a relation prompt.
        """
        turn = self._prompt_turn
        self._prompt_turn += 1
        other = self._related(keyword, keywords, mentions) if turn % 2 == 1 else None
        if other is not None:
            both = [s for s in mentions if other.pattern.search(s)]
            prompt = _RELATION_PROMPT.format(term=keyword.term, other=other.term)
            return prompt, both + mentions
        template = _GENERIC_PROMPTS[self._generic_turn % len(_GENERIC_PROMPTS)]
        self._generic_turn += 1
        return template.format(term=keyword.term, topic=topic), mentions

    def _related(
        self, keyword: _Keyword, keywords: list[_Keyword], mentions: list[str]
    ) -> _Keyword | None:
        """Return a non-person keyword sharing a sentence with ``keyword``, if any."""
        if keyword.dto.is_person:
            return None
        for other in keywords:
            if other.key == keyword.key or other.dto.is_person or other.words & keyword.words:
                continue
            if any(other.pattern.search(s) for s in mentions):
                return other
        return None
