"""Pure vector similarity utilities."""

from __future__ import annotations

import math
import operator
from collections.abc import Sequence
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class SimilarityMatch:
    """Immutable top-k vector similarity match.

    Attributes:
        index: Zero-based index into the candidate sequence.
        score: Cosine similarity score in ``[-1.0, 1.0]``.
    """

    index: int
    score: float


def cosine_similarity(vec_a: Sequence[float], vec_b: Sequence[float]) -> float:
    """Compute cosine similarity between two equal-length non-empty numeric vectors.

    Returns ``0.0`` when either vector has zero Euclidean norm, and clamps the
    computed ratio to ``[-1.0, 1.0]`` to guard against floating-point drift.

    Args:
        vec_a: First numeric vector.
        vec_b: Second numeric vector.

    Returns:
        Cosine similarity in ``[-1.0, 1.0]``.

    Raises:
        ValueError: If either vector is empty or their lengths differ.
    """
    if len(vec_a) == 0 or len(vec_b) == 0:
        raise ValueError("Input vectors must be non-empty")
    if len(vec_a) != len(vec_b):
        raise ValueError(f"Vector length mismatch: {len(vec_a)} != {len(vec_b)}")

    dot = 0.0
    norm_a_sq = 0.0
    norm_b_sq = 0.0
    for a, b in zip(vec_a, vec_b, strict=True):
        fa = float(a)
        fb = float(b)
        dot += fa * fb
        norm_a_sq += fa * fa
        norm_b_sq += fb * fb

    if norm_a_sq == 0.0 or norm_b_sq == 0.0:
        return 0.0

    ratio = dot / math.sqrt(norm_a_sq * norm_b_sq)
    return max(-1.0, min(1.0, ratio))


def top_k_similar(
    query: Sequence[float],
    candidates: Sequence[Sequence[float]],
    *,
    k: int = 5,
) -> tuple[SimilarityMatch, ...]:
    """Return the top ``k`` candidates most similar to ``query`` by cosine similarity.

    Args:
        query: Query embedding vector.
        candidates: Sequence of candidate embedding vectors.
        k: Maximum number of matches to return (must be ``>= 0``).

    Returns:
        Immutable tuple of :class:`SimilarityMatch` sorted by descending ``score``
        (with ties broken by ascending ``index``).

    Raises:
        ValueError: If ``k < 0`` or any vector comparison fails validation.
    """
    if k < 0:
        raise ValueError("k must be non-negative")
    if k == 0 or not candidates:
        return ()

    matches = [
        SimilarityMatch(index=idx, score=cosine_similarity(query, candidate))
        for idx, candidate in enumerate(candidates)
    ]
    matches.sort(key=lambda item: (-item.score, item.index))
    return tuple(matches[:k])


def _unit(vector: Sequence[float]) -> list[float]:
    """Return ``vector`` scaled to unit length (all zeros stay zeros)."""
    norm = math.sqrt(sum(float(x) * float(x) for x in vector))
    return [float(x) / norm for x in vector] if norm > 0.0 else [0.0] * len(vector)


def mmr_select(
    relevance: Sequence[float],
    vectors: Sequence[Sequence[float]],
    *,
    k: int,
    diversity: float = 0.3,
) -> tuple[int, ...]:
    """Pick ``k`` items that are relevant but not redundant (Maximal Marginal Relevance).

    Each step takes the item maximizing ``(1 - diversity) * relevance - diversity *
    redundancy``, where redundancy is the item's highest cosine similarity to anything
    already picked. Relevance is rescaled to ``[0, 1]`` first so both terms are comparable.

    Args:
        relevance: Relevance score per item (any scale; higher is better).
        vectors: Embedding per item, aligned with ``relevance``.
        k: Maximum number of items to return (must be ``>= 0``).
        diversity: Weight of the redundancy penalty in ``[0, 1]``; ``0`` is plain ranking.

    Returns:
        Indices of the picked items in pick order (most relevant first).

    Raises:
        ValueError: If ``k < 0``, ``diversity`` is outside ``[0, 1]``, or the inputs
            have different lengths.
    """
    if k < 0:
        raise ValueError("k must be non-negative")
    if not 0.0 <= diversity <= 1.0:
        raise ValueError("diversity must be between 0 and 1")
    if len(relevance) != len(vectors):
        raise ValueError(f"Length mismatch: {len(relevance)} scores, {len(vectors)} vectors")
    if k == 0 or not relevance:
        return ()

    units = [_unit(vector) for vector in vectors]
    low, high = min(relevance), max(relevance)
    span = high - low
    scaled = [(r - low) / span if span > 0.0 else 1.0 for r in relevance]

    picked: list[int] = []
    redundancy = [0.0] * len(relevance)
    remaining = set(range(len(relevance)))
    while remaining and len(picked) < k:
        best = max(
            remaining,
            key=lambda i: ((1.0 - diversity) * scaled[i] - diversity * redundancy[i], -i),
        )
        picked.append(best)
        remaining.discard(best)
        for i in remaining:
            similarity = sum(map(operator.mul, units[i], units[best]))
            redundancy[i] = max(redundancy[i], similarity)
    return tuple(picked)
