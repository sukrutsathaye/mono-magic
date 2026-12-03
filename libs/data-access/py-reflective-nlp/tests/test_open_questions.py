"""Tests for LLM open questions, the provider fallback chain and target selection."""

from __future__ import annotations

import importlib
from collections.abc import Callable
from types import ModuleType
from typing import Any

import pytest
from langchain_core.language_models.fake_chat_models import FakeListChatModel
from langchain_core.runnables import Runnable, RunnableLambda
from py_data_access_interfaces import Err, ErrorCode, Ok
from py_data_access_interfaces.reflective import BloomLevel, KeywordDTO, ParagraphDTO
from py_reflective_nlp.open_questions import (
    LangChainOpenQuestionWriter,
    OpenQuestionDraft,
    OpenQuestionSet,
    OpenQuestionTarget,
    build_open_question_prompt,
    choose_open_question_targets,
    gemini_chat_model,
    openai_compatible_chat_model,
)

TOPIC = "Black Hole"

PARAGRAPHS = [
    ParagraphDTO(index=i, text=text)
    for i, text in enumerate(
        [
            "A black hole is a region where gravity is extreme. The event horizon hides it.",
            "Nothing escapes the event horizon. General relativity predicts black holes.",
            "Stephen Hawking showed that black holes emit Hawking radiation.",
        ]
    )
]

KEYWORDS = [
    KeywordDTO(term="black hole"),
    KeywordDTO(term="event horizon"),
    KeywordDTO(term="general relativity"),
    KeywordDTO(term="Hawking radiation", approved=True),
    KeywordDTO(term="gravity", approved=False),
]


def _targets() -> list[OpenQuestionTarget]:
    return choose_open_question_targets(TOPIC, KEYWORDS, PARAGRAPHS, chapter_size=1)


def _draft(keyword: str, question: str = "Why does it matter?") -> OpenQuestionDraft:
    return OpenQuestionDraft(
        keyword=keyword,
        question=question,
        model_answer="Because the text says so.",
        rubric=["Names the idea", "Links it to gravity"],
    )


class _StructuredFake(FakeListChatModel):
    """Chat model whose structured output comes from a callable."""

    produce: Callable[[Any], Any] = lambda _prompt: None

    def with_structured_output(self, schema: Any, **kwargs: Any) -> Runnable[Any, Any]:
        return RunnableLambda(self.produce)


def test_targets_take_one_keyword_per_chapter_skipping_rejected() -> None:
    targets = _targets()
    terms = [t.keyword.term for t in targets]
    # Chapter 1 has no approved keyword, so the best unapproved one wins there.
    assert terms == ["black hole", "event horizon", "Hawking radiation"]
    hawking = next(t for t in targets if t.keyword.term == "Hawking radiation")
    assert hawking.sentences == ("Stephen Hawking showed that black holes emit Hawking radiation.",)


def test_topic_name_is_only_a_target_in_the_first_chapter() -> None:
    keywords = [KeywordDTO(term="black hole"), KeywordDTO(term="event horizon")]
    targets = choose_open_question_targets(TOPIC, keywords, PARAGRAPHS, chapter_size=1)
    assert [t.keyword.term for t in targets] == ["black hole", "event horizon"]


def test_prompt_lists_every_keyword_with_its_sentences() -> None:
    prompt = build_open_question_prompt(TOPIC, _targets())
    assert '"Black Hole"' in prompt
    assert "KEYWORD: Hawking radiation\n- Stephen Hawking showed" in prompt


@pytest.mark.asyncio
async def test_writer_keeps_complete_drafts_in_target_order() -> None:
    targets = _targets()
    answer = OpenQuestionSet(
        questions=[
            _draft("event horizon", "How does the event horizon hide a black hole?"),
            _draft("Hawking Radiation", "Why was Hawking radiation surprising?"),
            _draft("unrequested keyword"),
            OpenQuestionDraft(keyword="event horizon", question="dup", model_answer="", rubric=[]),
        ]
    )
    writer = LangChainOpenQuestionWriter(RunnableLambda(lambda _prompt: answer))
    result = await writer.write(TOPIC, targets)
    assert isinstance(result, Ok)
    assert [i.concept for i in result.value] == [
        t.keyword.term for t in targets if t.keyword.term in {"event horizon", "Hawking radiation"}
    ]
    item = next(i for i in result.value if i.concept == "Hawking radiation")
    assert item.prompt == "Why was Hawking radiation surprising?"
    assert item.bloom_level == BloomLevel.ANALYZE
    assert item.rubric_key_points == ["Names the idea", "Links it to gravity"]


@pytest.mark.asyncio
async def test_writer_accepts_plain_dict_output() -> None:
    payload = {"questions": [_draft("Hawking radiation").model_dump()]}
    writer = LangChainOpenQuestionWriter(RunnableLambda(lambda _prompt: payload))
    result = await writer.write(TOPIC, _targets())
    assert isinstance(result, Ok)
    assert result.value[0].concept == "Hawking radiation"


@pytest.mark.asyncio
async def test_falls_back_to_the_next_provider_when_one_fails() -> None:
    def quota_exhausted(_prompt: Any) -> Any:
        raise RuntimeError("429 RESOURCE_EXHAUSTED")

    primary = _StructuredFake(responses=[""], produce=quota_exhausted)
    backup = _StructuredFake(
        responses=[""], produce=lambda _p: OpenQuestionSet(questions=[_draft("event horizon")])
    )
    writer = LangChainOpenQuestionWriter.from_chat_models(primary, backup)
    result = await writer.write(TOPIC, _targets())
    assert isinstance(result, Ok)
    assert [i.concept for i in result.value] == ["event horizon"]


@pytest.mark.asyncio
async def test_reports_unavailable_when_every_provider_fails_or_says_nothing() -> None:
    def broken(_prompt: Any) -> Any:
        raise RuntimeError("network down")

    failing = LangChainOpenQuestionWriter.from_chat_models(
        _StructuredFake(responses=[""], produce=broken)
    )
    result = await failing.write(TOPIC, _targets())
    assert isinstance(result, Err)
    assert result.error.code == ErrorCode.UNAVAILABLE
    assert "network down" in result.error.message

    empty = LangChainOpenQuestionWriter(RunnableLambda(lambda _p: OpenQuestionSet(questions=[])))
    result = await empty.write(TOPIC, _targets())
    assert isinstance(result, Err)
    assert "no usable questions" in result.error.message

    assert await empty.write(TOPIC, []) == Ok([])


def test_provider_factories_configure_fast_failing_models() -> None:
    gemini = gemini_chat_model("test-key", "gemini-test")
    assert type(gemini).__name__ == "ChatGoogleGenerativeAI"
    compatible = openai_compatible_chat_model("http://localhost:11434/v1", "ollama", "llama3")
    assert type(compatible).__name__ == "ChatOpenAI"


def test_missing_langchain_raises_a_clear_error(monkeypatch: pytest.MonkeyPatch) -> None:
    real_import = importlib.import_module

    def fake_import(name: str, package: str | None = None) -> ModuleType:
        if name.startswith("langchain_"):
            raise ImportError(name)
        return real_import(name, package)

    monkeypatch.setattr(importlib, "import_module", fake_import)
    with pytest.raises(RuntimeError, match="'llm' extra"):
        gemini_chat_model("key")
