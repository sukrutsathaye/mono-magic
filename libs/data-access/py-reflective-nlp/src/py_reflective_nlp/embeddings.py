"""Hugging Face sentence embeddings through the optional ``fastembed`` package.

Install with the ``embeddings`` extra (``uv sync --package py-reflective-nlp --extra
embeddings``). ``fastembed`` downloads the ONNX export of the model from the Hugging Face
Hub once (about 90 MB for the default), caches it under ``FASTEMBED_CACHE_PATH``, and runs
it on CPU, so grading needs no API key and costs nothing. Without the extra, callers keep
using ``DeterministicHashEmbeddingBackend``.
"""

from __future__ import annotations

import importlib
from collections.abc import Callable, Iterable, Sequence
from typing import Any, cast

from .grading import GradeThresholds

DEFAULT_EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
"""Trained for sentence similarity, so unrelated answers land near 0.0, not near 0.5."""

MODEL_GRADE_THRESHOLDS: dict[str, GradeThresholds] = {
    "sentence-transformers/all-MiniLM-L6-v2": GradeThresholds(
        correct=0.70, likely_correct=0.50, likely_wrong=0.30
    ),
    "BAAI/bge-small-en-v1.5": GradeThresholds(correct=0.84, likely_correct=0.72, likely_wrong=0.62),
}
"""Band cut-offs calibrated per model against ``tests/test_real_model.py``.

BGE models squeeze every English sentence pair into roughly 0.4 to 0.9, so their cut-offs
sit much higher than MiniLM's.
"""

EMBED_BATCH_SIZE = 16
"""Texts per model call; keeps peak memory near the model's own size on small hosts."""

ModelFactory = Callable[[str], Any]
"""Builds an object whose ``embed(texts)`` yields one vector per text."""


def _fastembed_factory(model_name: str) -> Any:
    try:
        module = importlib.import_module("fastembed")
    except ImportError as exc:
        raise RuntimeError(
            "fastembed is not installed; add the 'embeddings' extra of py-reflective-nlp."
        ) from exc
    return module.TextEmbedding(model_name=model_name)


class FastEmbedBackend:
    """``EmbeddingBackend`` backed by a ``fastembed.TextEmbedding`` model.

    The model loads lazily on the first ``embed`` call, so constructing the backend is
    cheap and import-safe even where the extra is missing.
    """

    def __init__(
        self,
        model_name: str = DEFAULT_EMBEDDING_MODEL,
        *,
        model_factory: ModelFactory | None = None,
        grade_thresholds: GradeThresholds | None = None,
    ) -> None:
        """Configure the backend.

        Args:
            model_name: Any model id ``fastembed`` supports.
            model_factory: Injected loader, mainly for tests; defaults to ``fastembed``.
            grade_thresholds: Band cut-offs for this model. Required for models missing
                from ``MODEL_GRADE_THRESHOLDS``, because raw cosine scores are not
                comparable across models.

        Raises:
            ValueError: ``model_name`` is uncalibrated and no ``grade_thresholds`` given.
        """
        thresholds = grade_thresholds or MODEL_GRADE_THRESHOLDS.get(model_name)
        if thresholds is None:
            raise ValueError(
                f"No grade thresholds calibrated for {model_name!r}; pass grade_thresholds."
            )
        self._grade_thresholds = thresholds
        self._model_name = model_name
        self._factory: ModelFactory = model_factory or _fastembed_factory
        self._model: Any | None = None

    @property
    def model_name(self) -> str:
        """Return the configured model id."""
        return self._model_name

    @property
    def grade_thresholds(self) -> GradeThresholds:
        """Return the band cut-offs calibrated for this model."""
        return self._grade_thresholds

    def warm_up(self) -> None:
        """Download (if needed) and load the model now instead of on the first answer."""
        self._load()

    def _load(self) -> Any:
        if self._model is None:
            self._model = self._factory(self._model_name)
        return self._model

    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        """Embed ``texts`` and return plain float lists in input order.

        Texts go to the model in slices of ``EMBED_BATCH_SIZE``: fastembed's own default
        batch of 256 long paragraphs peaks above 1 GB of memory.
        """
        if not texts:
            return []
        model = self._load()
        result: list[list[float]] = []
        for start in range(0, len(texts), EMBED_BATCH_SIZE):
            batch = list(texts[start : start + EMBED_BATCH_SIZE])
            vectors = cast(Iterable[Iterable[Any]], model.embed(batch))
            result.extend([float(x) for x in vector] for vector in vectors)
        return result
