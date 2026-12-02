"""ONNX sentence embeddings through the optional ``fastembed`` package.

Install with the ``embeddings`` extra (``uv sync --package py-reflective-nlp --extra
embeddings``). The model downloads once on first use and runs on CPU, so grading needs
no API key and costs nothing. Without the extra, callers keep using
``DeterministicHashEmbeddingBackend``.
"""

from __future__ import annotations

import importlib
from collections.abc import Callable, Iterable, Sequence
from typing import Any, cast

DEFAULT_EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"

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
    ) -> None:
        """Configure the backend.

        Args:
            model_name: Any model id ``fastembed`` supports.
            model_factory: Injected loader, mainly for tests; defaults to ``fastembed``.
        """
        self._model_name = model_name
        self._factory: ModelFactory = model_factory or _fastembed_factory
        self._model: Any | None = None

    @property
    def model_name(self) -> str:
        """Return the configured model id."""
        return self._model_name

    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        """Embed ``texts`` and return plain float lists in input order."""
        if not texts:
            return []
        model = self._model
        if model is None:
            model = self._model = self._factory(self._model_name)
        vectors = cast(Iterable[Iterable[Any]], model.embed(list(texts)))
        return [[float(x) for x in vector] for vector in vectors]
