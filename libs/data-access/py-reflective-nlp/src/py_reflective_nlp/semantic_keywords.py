"""KeyBERT-style keyword ranking over spaCy phrase candidates.

Pipeline, all on CPU:

1. A :class:`~py_reflective_nlp.phrases.PhraseSource` (normally
   :class:`~py_reflective_nlp.phrases.SpacyPhraseFinder`) keeps only noun phrases and
   named entities, merged across plural and casing variants.
2. Each candidate is embedded with the topic's sentence model (``all-MiniLM-L6-v2`` by
   default) and scored by how close it is to its own paragraphs and to the topic title,
   weighted by how often it occurs.
3. Single words that only ever appear inside a kept phrase ("hole" in "black hole") are
   dropped, then Maximal Marginal Relevance picks a diverse final list.

On the legacy Black Hole topic this finds more of the teacher-approved keywords in its
top 80 than the old YAKE + TextRank merge did in all 547 of its keywords.
"""

from __future__ import annotations

import asyncio
import math
from collections.abc import Sequence
from dataclasses import dataclass

from py_data_access_interfaces import DataAccessError, ErrorCode, Result, err, ok
from py_data_access_interfaces.reflective import EmbeddingBackend, KeywordDTO, ParagraphDTO
from py_utils_nlp import cosine_similarity, mmr_select

from .phrases import PhraseCandidate, PhraseSource


@dataclass(frozen=True, slots=True)
class KeywordRankingWeights:
    """Tunable weights behind :class:`SemanticKeywordExtractor` scores.

    Attributes:
        paragraph: Weight of similarity to the candidate's best-matching paragraph.
        topic: Weight of similarity to the topic title (or the topic centroid).
        common_noun_penalty: Multiplier for single lowercase nouns ("time", "process").
        phrase_boost: Multiplier for multi-word phrases.
        person_boost: Multiplier for people's names.
        diversity: MMR redundancy weight in ``[0, 1]``.
        subsume_ratio: A single word is dropped when its frequency is at most this many
            times the combined frequency of kept phrases that contain it.
    """

    paragraph: float = 0.35
    topic: float = 0.65
    common_noun_penalty: float = 0.8
    phrase_boost: float = 1.1
    person_boost: float = 1.15
    diversity: float = 0.25
    subsume_ratio: float = 1.5


def default_keyword_budget(paragraph_count: int) -> int:
    """Return how many keywords to keep: about one per paragraph, between 20 and 120."""
    return max(20, min(120, paragraph_count))


class SemanticKeywordExtractor:
    """``KeywordExtractor`` that ranks spaCy candidates with sentence embeddings."""

    def __init__(
        self,
        finder: PhraseSource,
        embeddings: EmbeddingBackend,
        *,
        topic: str = "",
        max_keywords: int | None = None,
        weights: KeywordRankingWeights | None = None,
    ) -> None:
        """Configure the extractor.

        Args:
            finder: Candidate source; share one instance so spaCy loads once.
            embeddings: Sentence embedding backend, shared with grading.
            topic: Topic title used as the relevance anchor; blank uses the mean of the
                paragraph embeddings instead.
            max_keywords: Fixed keyword budget; ``None`` uses
                :func:`default_keyword_budget`.
            weights: Scoring weights; defaults are tuned on the legacy topics.
        """
        self._finder = finder
        self._embeddings = embeddings
        self._topic = topic.strip()
        self._max_keywords = max_keywords
        self._weights = weights or KeywordRankingWeights()

    def for_topic(self, topic: str) -> SemanticKeywordExtractor:
        """Return an extractor anchored on ``topic`` that shares this one's models."""
        return SemanticKeywordExtractor(
            self._finder,
            self._embeddings,
            topic=topic,
            max_keywords=self._max_keywords,
            weights=self._weights,
        )

    async def extract(
        self,
        paragraphs: Sequence[ParagraphDTO],
    ) -> Result[list[KeywordDTO], DataAccessError]:
        """Extract ranked keywords; the CPU-bound work runs in a worker thread.

        Args:
            paragraphs: Topic paragraphs with absolute indices.

        Returns:
            Keywords best-first, or an ``UNAVAILABLE`` error when a model fails to load.
        """
        if not paragraphs:
            return ok([])
        try:
            return ok(await asyncio.to_thread(self.extract_sync, paragraphs))
        except (RuntimeError, OSError) as exc:
            return err(
                DataAccessError(
                    code=ErrorCode.UNAVAILABLE,
                    message=f"Keyword extraction failed: {exc}",
                    provider="semantic_keyword_extractor",
                    cause=str(exc),
                )
            )

    def extract_sync(self, paragraphs: Sequence[ParagraphDTO]) -> list[KeywordDTO]:
        """Run the full pipeline on the calling thread (see the module docstring).

        Args:
            paragraphs: Topic paragraphs with absolute indices.

        Returns:
            Keywords best-first.
        """
        candidates = self._finder.find(paragraphs)
        if not candidates:
            return []
        candidate_vectors = self._embeddings.embed([c.text for c in candidates])
        paragraph_vectors = dict(
            zip(
                (p.index for p in paragraphs),
                self._embeddings.embed([p.text for p in paragraphs]),
                strict=True,
            )
        )
        anchor = self._anchor(list(paragraph_vectors.values()))

        scored = [
            (self._score(c, vector, paragraph_vectors, anchor), i)
            for i, (c, vector) in enumerate(zip(candidates, candidate_vectors, strict=True))
        ]
        scored.sort(key=lambda item: (-item[0], item[1]))
        kept = self._drop_subsumed([(candidates[i], score, i) for score, i in scored])

        budget = self._max_keywords or default_keyword_budget(len(paragraphs))
        pool = kept[: budget * 4]
        picks = mmr_select(
            [score for _, score, _ in pool],
            [candidate_vectors[i] for _, _, i in pool],
            k=budget,
            diversity=self._weights.diversity,
        )
        return [self._to_dto(pool[i][0]) for i in picks]

    def _anchor(self, paragraph_vectors: list[list[float]]) -> list[float]:
        """Return the topic title's embedding, or the paragraph centroid without a title."""
        if self._topic:
            return self._embeddings.embed([self._topic])[0]
        size = len(paragraph_vectors)
        return [sum(column) / size for column in zip(*paragraph_vectors, strict=True)]

    def _score(
        self,
        candidate: PhraseCandidate,
        vector: list[float],
        paragraph_vectors: dict[int, list[float]],
        anchor: list[float],
    ) -> float:
        """Combine semantic closeness, frequency and phrase type into one score."""
        w = self._weights
        local = max(
            (
                cosine_similarity(vector, paragraph_vectors[idx])
                for idx in candidate.paragraph_indices
                if idx in paragraph_vectors
            ),
            default=0.0,
        )
        score = (w.paragraph * local + w.topic * cosine_similarity(vector, anchor)) * (
            1.0 + math.log1p(candidate.frequency)
        )
        if " " in candidate.key:
            score *= w.phrase_boost
        elif not candidate.is_proper:
            score *= w.common_noun_penalty
        if candidate.is_person:
            score *= w.person_boost
        return score

    def _drop_subsumed(
        self, ranked: list[tuple[PhraseCandidate, float, int]]
    ) -> list[tuple[PhraseCandidate, float, int]]:
        """Drop single words that mostly occur inside longer kept phrases."""
        phrase_freq: dict[str, int] = {}
        for candidate, _, _ in ranked:
            words = candidate.key.split()
            if len(words) > 1:
                for word in words:
                    phrase_freq[word] = phrase_freq.get(word, 0) + candidate.frequency
        ratio = self._weights.subsume_ratio
        return [
            item
            for item in ranked
            if " " in item[0].key
            or item[0].key not in phrase_freq
            or item[0].frequency > ratio * phrase_freq[item[0].key]
        ]

    @staticmethod
    def _to_dto(candidate: PhraseCandidate) -> KeywordDTO:
        """Convert a candidate to the wire DTO."""
        return KeywordDTO(
            term=candidate.text,
            paragraph_indices=list(candidate.paragraph_indices),
            is_person=candidate.is_person,
            pos_pattern=candidate.pos_pattern,
            frequency=candidate.frequency,
        )
