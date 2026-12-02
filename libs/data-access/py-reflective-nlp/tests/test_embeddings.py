"""Tests for the optional ``FastEmbedBackend``."""

from __future__ import annotations

import importlib.util
from collections.abc import Iterator, Sequence

import pytest
from py_data_access_interfaces import is_ok
from py_data_access_interfaces.reflective import EmbeddingBackend, GradeBand, SubjectiveQuestionDTO
from py_reflective_nlp import DEFAULT_EMBEDDING_MODEL, FastEmbedBackend, FastEmbedSemanticGrader


class _FakeModel:
    def __init__(self) -> None:
        self.calls = 0

    def embed(self, texts: Sequence[str]) -> Iterator[tuple[int, ...]]:
        self.calls += 1
        for text in texts:
            yield (len(text), 1)


def test_loads_model_lazily_once_and_returns_float_lists() -> None:
    loaded: list[str] = []
    model = _FakeModel()

    def factory(name: str) -> _FakeModel:
        loaded.append(name)
        return model

    backend = FastEmbedBackend(model_factory=factory)
    assert isinstance(backend, EmbeddingBackend)
    assert backend.model_name == DEFAULT_EMBEDDING_MODEL
    assert loaded == []
    assert backend.embed([]) == []
    assert loaded == []
    assert backend.embed(["ab", "c"]) == [[2.0, 1.0], [1.0, 1.0]]
    backend.embed(["x"])
    assert loaded == [DEFAULT_EMBEDDING_MODEL]
    assert model.calls == 2


async def test_plugs_into_the_semantic_grader() -> None:
    backend = FastEmbedBackend(model_factory=lambda _name: _FakeModel())
    grader = FastEmbedSemanticGrader(backend)
    question = SubjectiveQuestionDTO(
        keyword="cell", prompt="What is a cell?", reference_sentences=["abc"]
    )
    result = await grader.grade(question, "xyz")
    assert is_ok(result)
    assert result.value.band == GradeBand.CORRECT


@pytest.mark.skipif(
    importlib.util.find_spec("fastembed") is not None, reason="fastembed extra is installed"
)
def test_missing_extra_raises_a_helpful_error() -> None:
    with pytest.raises(RuntimeError, match="embeddings"):
        FastEmbedBackend().embed(["hello"])
