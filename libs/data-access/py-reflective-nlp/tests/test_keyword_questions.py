"""Tests for the topic-aware ``KeywordQuestionGenerator``."""

from __future__ import annotations

from collections.abc import Sequence

import pytest
from py_data_access_interfaces import Err, ErrorCode, Ok
from py_data_access_interfaces.reflective import (
    ChapterQuestionBundle,
    KeywordDTO,
    LLMQuestionGenerator,
    ParagraphDTO,
)
from py_reflective_nlp import KeywordQuestionGenerator

TOPIC = "Black Hole"

PARAGRAPHS = [
    ParagraphDTO(
        index=0,
        text=(
            "The boundary of the region from which no escape is possible is called the "
            "event horizon. A black hole is a region of spacetime where gravity is very strong. "
            "Nothing, not even light, can escape from inside the event horizon of a black hole."
        ),
    ),
    ParagraphDTO(
        index=1,
        text=(
            "In 1916 Karl Schwarzschild found the first modern solution of general relativity. "
            "The theory of general relativity predicts that a compact mass can deform spacetime. "
            "Stephen Hawking showed that quantum effects make black holes emit radiation slowly."
        ),
    ),
    ParagraphDTO(
        index=2,
        text=(
            "Neutron stars and white dwarfs are other compact objects left behind by dead stars. "
            "A neutron star is much denser than a white dwarf and spins very rapidly. "
            "Gravitational waves from merging neutron stars were detected in 2017 by observatories."
        ),
    ),
]

KEYWORDS = [
    KeywordDTO(term="black hole", frequency=5),
    KeywordDTO(term="event horizon", frequency=3),
    KeywordDTO(term="general relativity", frequency=2),
    KeywordDTO(term="Karl Schwarzschild", is_person=True, pos_pattern="PROPN PROPN"),
    KeywordDTO(term="Stephen Hawking", is_person=True, pos_pattern="PROPN PROPN"),
    KeywordDTO(term="neutron star", frequency=3),
    KeywordDTO(term="white dwarf", frequency=2),
    KeywordDTO(term="radiation"),
    KeywordDTO(term="spacetime"),
    KeywordDTO(term="gravitational wave"),
    KeywordDTO(term="compact object"),
    KeywordDTO(term="light"),
    KeywordDTO(term="Albert Einstein", is_person=True, pos_pattern="PROPN PROPN"),
    KeywordDTO(term="Roger Penrose", is_person=True, pos_pattern="PROPN PROPN"),
    KeywordDTO(term="Milky Way", pos_pattern="PROPN PROPN"),
    KeywordDTO(term="dark matter", approved=False),
]


class _Embeddings:
    """Two clusters: people near each other, astrophysics concepts near each other."""

    def __init__(self) -> None:
        self.calls = 0

    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        self.calls += 1
        people = {"Karl Schwarzschild", "Stephen Hawking", "Albert Einstein", "Roger Penrose"}
        return [
            [0.1, 1.0, float(i % 3) / 10] if t in people else [1.0, 0.1, float(i % 5) / 10]
            for i, t in enumerate(texts)
        ]


async def _bundle(
    generator: KeywordQuestionGenerator, paragraphs: Sequence[ParagraphDTO], **limits: int
) -> ChapterQuestionBundle:
    result = await generator.generate_for_chapter(TOPIC, paragraphs, **limits)
    assert isinstance(result, Ok)
    return result.value


@pytest.mark.asyncio
async def test_mcqs_blank_whole_phrases_without_leaking_or_repeating() -> None:
    embeddings = _Embeddings()
    generator = KeywordQuestionGenerator(KEYWORDS, embeddings)
    assert isinstance(generator, LLMQuestionGenerator)
    bundle = await _bundle(generator, PARAGRAPHS, max_mcqs=8, max_subjective=0)

    answers = [m.correct_answer for m in bundle.mcqs]
    assert answers, "expected at least one MCQ"
    assert len(answers) == len(set(answers))
    assert "black hole" not in answers  # the topic's own name is never the blank
    assert "dark matter" not in answers  # rejected by the teacher
    stems = [m.question_stem for m in bundle.mcqs]
    assert len(stems) == len(set(stems))
    for mcq in bundle.mcqs:
        assert "_____" in mcq.question_stem
        assert mcq.correct_answer.lower() not in mcq.question_stem.lower()
        options = [d.text for d in mcq.distractors]
        assert len(set(options)) == 3
        assert mcq.correct_answer not in options
        assert TOPIC.lower() not in [o.lower() for o in options]
        assert mcq.explanation.startswith(f"The text (paragraph {mcq.paragraph_index + 1})")
    assert embeddings.calls == 1


@pytest.mark.asyncio
async def test_people_get_people_as_distractors() -> None:
    generator = KeywordQuestionGenerator(KEYWORDS, _Embeddings())
    bundle = await _bundle(generator, PARAGRAPHS[1:2], max_mcqs=8, max_subjective=0)
    person_items = [m for m in bundle.mcqs if m.correct_answer == "Karl Schwarzschild"]
    assert person_items
    people = {"Stephen Hawking", "Albert Einstein", "Roger Penrose"}
    assert {d.text for d in person_items[0].distractors} <= people


@pytest.mark.asyncio
async def test_later_chapters_never_repeat_keywords() -> None:
    generator = KeywordQuestionGenerator(KEYWORDS, _Embeddings())
    first = await _bundle(generator, PARAGRAPHS, max_mcqs=8, max_subjective=2)
    second = await _bundle(generator, PARAGRAPHS, max_mcqs=8, max_subjective=2)
    assert not {m.concept for m in first.mcqs} & {m.concept for m in second.mcqs}
    assert not {s.concept for s in first.subjective_questions} & {
        s.concept for s in second.subjective_questions
    }


@pytest.mark.asyncio
async def test_open_question_prompts_vary_by_keyword_type() -> None:
    keywords = [k for k in KEYWORDS if k.term not in {"Karl Schwarzschild"}]
    keywords.insert(1, KeywordDTO(term="Stephen Hawking", is_person=True, approved=True))
    generator = KeywordQuestionGenerator(keywords, None)
    bundle = await _bundle(generator, PARAGRAPHS, max_mcqs=0, max_subjective=6)
    prompts = {s.concept: s.prompt for s in bundle.subjective_questions}

    assert prompts["Stephen Hawking"].startswith("Who is Stephen Hawking")
    assert prompts["black hole"] == "In your own words, explain what black hole means."
    assert len(set(prompts.values())) == len(prompts)
    assert any(" related to " in p for p in prompts.values())
    for item in bundle.subjective_questions:
        assert item.model_answer
        assert 2 <= len(item.rubric_key_points) <= 5


@pytest.mark.asyncio
async def test_proper_nouns_get_place_style_prompts() -> None:
    paragraphs = [
        ParagraphDTO(
            index=0,
            text="Our galaxy, the Milky Way, hosts a supermassive black hole at its centre.",
        )
    ]
    generator = KeywordQuestionGenerator(
        [KeywordDTO(term="Milky Way", pos_pattern="PROPN PROPN")], None
    )
    bundle = await _bundle(generator, paragraphs, max_mcqs=1, max_subjective=1)
    assert bundle.mcqs == []  # too few keywords for three distractors
    assert bundle.subjective_questions[0].prompt == (
        "What part does Milky Way play in the story of Black Hole?"
    )


@pytest.mark.asyncio
async def test_without_embeddings_distractors_follow_keyword_rank() -> None:
    generator = KeywordQuestionGenerator(KEYWORDS, None)
    bundle = await _bundle(generator, PARAGRAPHS, max_mcqs=3, max_subjective=0)
    assert len(bundle.mcqs) == 3
    assert all(len(m.distractors) == 3 for m in bundle.mcqs)


@pytest.mark.asyncio
async def test_rejects_blank_topic_or_chapter() -> None:
    generator = KeywordQuestionGenerator(KEYWORDS)
    for topic, paragraphs in (("  ", PARAGRAPHS), (TOPIC, [])):
        result = await generator.generate_for_chapter(topic, paragraphs)
        assert isinstance(result, Err)
        assert result.error.code == ErrorCode.VALIDATION


@pytest.mark.asyncio
async def test_consecutive_generic_prompts_use_different_templates() -> None:
    paragraphs = [
        ParagraphDTO(index=i, text=f"The {term} is described in this long enough sentence here.")
        for i, term in enumerate(("liquid water", "boiling point", "water vapor", "ice sheet"))
    ]
    keywords = [
        KeywordDTO(term=t) for t in ("liquid water", "boiling point", "water vapor", "ice sheet")
    ]
    generator = KeywordQuestionGenerator(keywords, None)
    bundle = await _bundle(generator, paragraphs, max_mcqs=0, max_subjective=4)
    templates = [
        s.prompt.replace(s.concept, "{term}").replace(TOPIC, "{topic}")
        for s in bundle.subjective_questions
    ]
    assert len(templates) == 4
    assert len(set(templates)) == 4
