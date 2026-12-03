"""Tests for ``SemanticKeywordExtractor`` with fake phrase and embedding sources."""

from __future__ import annotations

from collections.abc import Sequence

import pytest
from py_data_access_interfaces import Err, ErrorCode, Ok, is_ok
from py_data_access_interfaces.reflective import KeywordExtractor, ParagraphDTO
from py_reflective_nlp import (
    KeywordRankingWeights,
    PhraseCandidate,
    SemanticKeywordExtractor,
)
from py_reflective_nlp.semantic_keywords import default_keyword_budget

VECTORS: dict[str, list[float]] = {
    "Black Hole": [1.0, 0.0, 0.0],
    "black hole": [1.0, 0.0, 0.0],
    "event horizon": [0.9, 0.1, 0.0],
    "event horizon (dup)": [0.9, 0.1, 0.0],
    "hole": [0.8, 0.2, 0.0],
    "time": [0.2, 0.9, 0.1],
    "Karl Schwarzschild": [0.7, 0.3, 0.1],
}


def _candidate(
    key: str, frequency: int, paragraphs: tuple[int, ...] = (0,), *, person: bool = False
) -> PhraseCandidate:
    return PhraseCandidate(
        key=key.lower(),
        text=key,
        paragraph_indices=paragraphs,
        frequency=frequency,
        is_person=person,
        is_proper=person,
        pos_pattern="PROPN PROPN" if person else "NOUN",
    )


class _FakeFinder:
    def __init__(self, candidates: list[PhraseCandidate]) -> None:
        self.candidates = candidates

    def find(self, paragraphs: Sequence[ParagraphDTO]) -> list[PhraseCandidate]:
        return self.candidates if paragraphs else []


class _FakeEmbeddings:
    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        return [VECTORS.get(t, [0.5, 0.5, 0.5]) for t in texts]


class _BrokenEmbeddings:
    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        raise RuntimeError("model download failed")


PARAGRAPHS = [
    ParagraphDTO(index=0, text="A black hole has an event horizon."),
    ParagraphDTO(index=1, text="Karl Schwarzschild found the first solution in time."),
]

CANDIDATES = [
    _candidate("black hole", 6, (0, 1)),
    _candidate("hole", 6, (0,)),
    _candidate("time", 3, (1,)),
    _candidate("event horizon", 2, (0,)),
    _candidate("Karl Schwarzschild", 1, (1,), person=True),
]


def test_default_keyword_budget_is_clamped() -> None:
    assert default_keyword_budget(5) == 20
    assert default_keyword_budget(80) == 80
    assert default_keyword_budget(500) == 120


@pytest.mark.asyncio
async def test_ranks_by_topic_closeness_and_drops_subsumed_words() -> None:
    extractor = SemanticKeywordExtractor(
        _FakeFinder(CANDIDATES), _FakeEmbeddings(), topic="Black Hole", max_keywords=3
    )
    assert isinstance(extractor, KeywordExtractor)
    result = await extractor.extract(PARAGRAPHS)
    assert isinstance(result, Ok)
    terms = [k.term for k in result.value]
    assert terms[0] == "black hole"
    assert "hole" not in terms
    assert "time" not in terms
    assert len(terms) == 3
    person = next(k for k in result.value if k.term == "Karl Schwarzschild")
    assert person.is_person
    assert person.paragraph_indices == [1]


@pytest.mark.asyncio
async def test_without_topic_uses_the_paragraph_centroid() -> None:
    extractor = SemanticKeywordExtractor(
        _FakeFinder(CANDIDATES), _FakeEmbeddings(), max_keywords=5
    ).for_topic("")
    result = await extractor.extract(PARAGRAPHS)
    assert is_ok(result)
    assert isinstance(result, Ok)
    assert {k.term for k in result.value} >= {"black hole", "event horizon"}


@pytest.mark.asyncio
async def test_keeps_a_frequent_word_that_also_stands_alone() -> None:
    weights = KeywordRankingWeights(subsume_ratio=0.5)
    extractor = SemanticKeywordExtractor(
        _FakeFinder(CANDIDATES), _FakeEmbeddings(), topic="Black Hole", weights=weights
    )
    result = await extractor.extract(PARAGRAPHS)
    assert isinstance(result, Ok)
    assert "hole" in [k.term for k in result.value]


@pytest.mark.asyncio
async def test_empty_inputs_return_no_keywords() -> None:
    extractor = SemanticKeywordExtractor(_FakeFinder([]), _FakeEmbeddings())
    assert await extractor.extract([]) == Ok([])
    assert await extractor.extract(PARAGRAPHS) == Ok([])


@pytest.mark.asyncio
async def test_model_failures_become_unavailable_errors() -> None:
    extractor = SemanticKeywordExtractor(_FakeFinder(CANDIDATES), _BrokenEmbeddings())
    result = await extractor.extract(PARAGRAPHS)
    assert isinstance(result, Err)
    assert result.error.code == ErrorCode.UNAVAILABLE
    assert "model download failed" in result.error.message
