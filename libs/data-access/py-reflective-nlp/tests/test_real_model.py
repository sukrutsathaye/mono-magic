"""Grade real answers with the real Hugging Face model (needs the ``embeddings`` extra).

These tests download the ONNX model on first run (cached in CI under
``FASTEMBED_CACHE_PATH``) and double as the calibration record for
``MODEL_GRADE_THRESHOLDS``: each case is an answer a teacher would place in that band.
"""

from __future__ import annotations

import importlib.util

import pytest
from py_data_access_interfaces import is_ok
from py_data_access_interfaces.reflective import GradeBand, SubjectiveQuestionDTO
from py_reflective_nlp import (
    DEFAULT_EMBEDDING_MODEL,
    MODEL_GRADE_THRESHOLDS,
    FastEmbedBackend,
    FastEmbedSemanticGrader,
)

pytestmark = [
    pytest.mark.embedding_model,
    pytest.mark.skipif(
        importlib.util.find_spec("fastembed") is None, reason="needs the 'embeddings' extra"
    ),
]

PHOTOSYNTHESIS = SubjectiveQuestionDTO(
    keyword="photosynthesis",
    prompt="What is photosynthesis?",
    reference_sentences=[
        "Photosynthesis is the process by which green plants use sunlight, water and "
        "carbon dioxide to make glucose and release oxygen."
    ],
)
MITOCHONDRIA = SubjectiveQuestionDTO(
    keyword="mitochondria",
    prompt="What do mitochondria do?",
    reference_sentences=[
        "Mitochondria are the powerhouse of the cell; they produce ATP through "
        "cellular respiration."
    ],
)

CORRECT = {GradeBand.CORRECT}
GOOD = {GradeBand.CORRECT, GradeBand.LIKELY_CORRECT}
WRONG = {GradeBand.WRONG}
PARAPHRASE = "Plants turn light, water and CO2 into sugar and give off oxygen."
PARTIAL = "Plants use sunlight to make food."
UNRELATED = "The French Revolution began in 1789 with the storming of the Bastille."

CASES = [
    (PHOTOSYNTHESIS, PARAPHRASE, CORRECT),
    (PHOTOSYNTHESIS, PARTIAL, GOOD),
    (PHOTOSYNTHESIS, UNRELATED, WRONG),
    (PHOTOSYNTHESIS, "asdf qwerty banana", WRONG),
    (MITOCHONDRIA, "They generate the cell's energy as ATP by respiration.", CORRECT),
    (MITOCHONDRIA, "Paris is the capital of France.", WRONG),
    (MITOCHONDRIA, "I don't know", WRONG),
]


@pytest.fixture(scope="module")
def grader() -> FastEmbedSemanticGrader:
    backend = FastEmbedBackend()
    backend.warm_up()
    return FastEmbedSemanticGrader(backend)


def test_default_model_is_calibrated(grader: FastEmbedSemanticGrader) -> None:
    assert grader.model_name == DEFAULT_EMBEDDING_MODEL
    assert grader.thresholds == MODEL_GRADE_THRESHOLDS[DEFAULT_EMBEDDING_MODEL]


@pytest.mark.parametrize(("question", "answer", "bands"), CASES)
async def test_real_model_places_answer_in_expected_band(
    grader: FastEmbedSemanticGrader,
    question: SubjectiveQuestionDTO,
    answer: str,
    bands: set[GradeBand],
) -> None:
    result = await grader.grade(question, answer)
    assert is_ok(result)
    assert result.value.band in bands, result.value.feedback


async def test_paraphrase_outscores_partial_and_unrelated_answers(
    grader: FastEmbedSemanticGrader,
) -> None:
    scores: list[float] = []
    for answer in (PARAPHRASE, PARTIAL, UNRELATED):
        result = await grader.grade(PHOTOSYNTHESIS, answer)
        assert is_ok(result)
        scores.append(result.value.similarity_score)
    assert scores == sorted(scores, reverse=True)
