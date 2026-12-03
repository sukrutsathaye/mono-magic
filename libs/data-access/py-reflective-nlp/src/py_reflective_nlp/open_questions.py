"""LLM-written open questions with a LangChain fallback chain (``llm`` extra).

Free LLM tiers are small (Gemini's free Flash quota can be a few dozen requests a day), so
a topic costs **one** LLM call, not one per chapter:

1. :func:`choose_open_question_targets` picks one keyword per chapter locally (teacher
   approved first) and gathers the sentences that mention it.
2. :class:`LangChainOpenQuestionWriter` sends those keywords and sentences in one prompt
   and asks for a question, a short model answer and rubric points per keyword, using
   LangChain structured output. Providers are tried in order with ``with_fallbacks``:
   Gemini, then any OpenAI-compatible endpoint (Groq, OpenRouter, Hugging Face, Ollama).
3. If every provider fails (quota, network, bad output), the caller keeps the local
   :class:`~py_reflective_nlp.keyword_questions.KeywordQuestionGenerator` prompts.

Install with ``uv sync --package py-reflective-nlp --extra llm``.
"""

from __future__ import annotations

import importlib
import re
from collections.abc import Sequence
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Protocol, cast

from py_data_access_interfaces import DataAccessError, ErrorCode, Result, err, ok
from py_data_access_interfaces.reflective import (
    BloomLevel,
    KeywordDTO,
    ParagraphDTO,
    SmartSubjectiveItem,
)
from py_utils_nlp import singular_to_plural, split_sentences
from pydantic import BaseModel, Field

from .phrases import normalize_phrase

if TYPE_CHECKING:
    from langchain_core.language_models import BaseChatModel
    from langchain_core.runnables import Runnable

DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest"
"""Flash-Lite has the largest free daily quota of the Gemini text models."""

MAX_SENTENCES_PER_TARGET = 3

OPEN_QUESTION_PROMPT = """
You write open-ended reflective questions for students who have just read a text about
"{topic}". For EACH keyword below, write exactly one question.

Rules:
- Ask about meaning, cause, comparison or significance ("Why", "How", "Compare",
  "What would happen if"), not a definition lookup, and vary the question style.
- Use only facts from that keyword's source sentences.
- The model answer is 1-3 sentences a strong student could write.
- Give 2-4 short rubric points a teacher would look for.
- Copy each keyword exactly as given into the "keyword" field.

{targets_block}
""".strip()


class OpenQuestionDraft(BaseModel):
    """One LLM-written open question (structured-output schema)."""

    keyword: str = Field(..., description="The keyword exactly as given in the prompt.")
    question: str = Field(..., description="The open-ended question.")
    model_answer: str = Field(..., description="A 1-3 sentence answer grounded in the text.")
    rubric: list[str] = Field(..., description="2-4 short points a teacher looks for.")


class OpenQuestionSet(BaseModel):
    """All open questions for one topic (structured-output schema)."""

    questions: list[OpenQuestionDraft] = Field(..., description="One question per keyword.")


@dataclass(frozen=True, slots=True)
class OpenQuestionTarget:
    """A keyword chosen for an open question, with its supporting sentences.

    Attributes:
        keyword: The keyword the question is about.
        sentences: Source sentences mentioning it, used as grounding.
    """

    keyword: KeywordDTO
    sentences: tuple[str, ...]


class OpenQuestionWriter(Protocol):
    """Writes open questions for chosen keywords of one topic."""

    async def write(
        self, topic: str, targets: Sequence[OpenQuestionTarget]
    ) -> Result[list[SmartSubjectiveItem], DataAccessError]:
        """Return one open question per target it could write."""
        ...


def _mentions(term: str) -> re.Pattern[str]:
    """Match ``term`` or its plural as whole words, case-insensitively."""
    words = term.split()
    plural = " ".join([*words[:-1], singular_to_plural(words[-1])])
    body = "|".join(re.escape(v) for v in sorted({term, plural}, key=len, reverse=True))
    return re.compile(rf"(?<![\w-])(?:{body})(?![\w-])", re.IGNORECASE)


def choose_open_question_targets(
    topic: str,
    keywords: Sequence[KeywordDTO],
    paragraphs: Sequence[ParagraphDTO],
    *,
    chapter_size: int = 10,
) -> list[OpenQuestionTarget]:
    """Pick one keyword per chapter for an open question.

    Rejected keywords are skipped, approved ones come first, and each keyword is used
    once. A chapter whose keywords are all taken gets no target.

    Args:
        topic: Topic title; the topic's own name is kept only for the first chapter.
        keywords: The topic's keywords, best-first.
        paragraphs: All topic paragraphs.
        chapter_size: Paragraphs per chapter.

    Returns:
        Targets in chapter order.
    """
    usable = [k for k in keywords if k.approved is not False]
    usable.sort(key=lambda k: 0 if k.approved else 1)
    topic_key = normalize_phrase(topic)
    chosen: set[str] = set()
    targets: list[OpenQuestionTarget] = []
    all_sentences = [s for p in paragraphs for s in split_sentences(p.text)]
    for start in range(0, len(paragraphs), chapter_size):
        chapter_text = " ".join(p.text for p in paragraphs[start : start + chapter_size])
        for keyword in usable:
            key = normalize_phrase(keyword.term)
            if key in chosen or (key == topic_key and start > 0):
                continue
            pattern = _mentions(keyword.term)
            if not pattern.search(chapter_text):
                continue
            sentences = [s for s in all_sentences if pattern.search(s)]
            chosen.add(key)
            targets.append(OpenQuestionTarget(keyword, tuple(sentences[:MAX_SENTENCES_PER_TARGET])))
            break
    return targets


def build_open_question_prompt(topic: str, targets: Sequence[OpenQuestionTarget]) -> str:
    """Render :data:`OPEN_QUESTION_PROMPT` for ``targets``."""
    blocks = [
        f"KEYWORD: {t.keyword.term}\n" + "\n".join(f"- {s}" for s in t.sentences) for t in targets
    ]
    return OPEN_QUESTION_PROMPT.format(topic=topic.strip(), targets_block="\n\n".join(blocks))


def _import(module: str) -> Any:
    """Import an optional LangChain module or explain which extra is missing."""
    try:
        return importlib.import_module(module)
    except ImportError as exc:
        raise RuntimeError(
            f"{module} is not installed; add the 'llm' extra of py-reflective-nlp."
        ) from exc


def gemini_chat_model(api_key: str, model: str = DEFAULT_GEMINI_MODEL) -> BaseChatModel:
    """Return a Gemini chat model that fails fast so the next provider can take over.

    Args:
        api_key: Google AI Studio API key.
        model: Gemini model id.

    Returns:
        A LangChain ``ChatGoogleGenerativeAI`` with one retry and a 60 s timeout.
    """
    module = _import("langchain_google_genai")
    return cast(
        "BaseChatModel",
        module.ChatGoogleGenerativeAI(
            model=model, api_key=api_key, temperature=0.4, retries=1, request_timeout=60
        ),
    )


def openai_compatible_chat_model(base_url: str, api_key: str, model: str) -> BaseChatModel:
    """Return a chat model for any OpenAI-compatible endpoint (Groq, OpenRouter, Ollama).

    Args:
        base_url: Endpoint base URL, such as ``http://localhost:11434/v1`` for Ollama.
        api_key: Provider key (any non-empty string for Ollama).
        model: Provider model id.

    Returns:
        A LangChain ``ChatOpenAI`` with one retry and a 60 s timeout.
    """
    module = _import("langchain_openai")
    return cast(
        "BaseChatModel",
        module.ChatOpenAI(
            base_url=base_url,
            api_key=api_key,
            model=model,
            temperature=0.4,
            max_retries=1,
            timeout=60,
        ),
    )


class LangChainOpenQuestionWriter:
    """``OpenQuestionWriter`` over LangChain chat models tried in order."""

    def __init__(self, chain: Runnable[Any, Any]) -> None:
        """Wrap a runnable that maps a prompt string to an ``OpenQuestionSet``.

        Args:
            chain: Usually built by :meth:`from_chat_models`; tests pass a fake runnable.
        """
        self._chain = chain

    @classmethod
    def from_chat_models(
        cls, primary: BaseChatModel, *fallbacks: BaseChatModel
    ) -> LangChainOpenQuestionWriter:
        """Build a writer that asks ``primary`` and falls back to each of ``fallbacks``.

        Args:
            primary: First provider, normally :func:`gemini_chat_model`.
            fallbacks: Providers tried in order when the previous one raises.

        Returns:
            The writer.
        """
        chain = primary.with_structured_output(OpenQuestionSet)
        if fallbacks:
            chain = chain.with_fallbacks(
                [model.with_structured_output(OpenQuestionSet) for model in fallbacks]
            )
        return cls(chain)

    async def write(
        self, topic: str, targets: Sequence[OpenQuestionTarget]
    ) -> Result[list[SmartSubjectiveItem], DataAccessError]:
        """Ask the provider chain for one question per target.

        Args:
            topic: Topic title.
            targets: Keywords with grounding sentences.

        Returns:
            Questions for the targets the model answered, or ``UNAVAILABLE`` when every
            provider failed or returned nothing usable.
        """
        if not targets:
            return ok([])
        try:
            raw = await self._chain.ainvoke(build_open_question_prompt(topic, targets))
            answer = (
                raw if isinstance(raw, OpenQuestionSet) else OpenQuestionSet.model_validate(raw)
            )
        except Exception as exc:  # any provider, network or schema error falls back
            return err(
                DataAccessError(
                    code=ErrorCode.UNAVAILABLE,
                    message=f"Every LLM provider failed: {exc}",
                    retryable=True,
                    provider="langchain_open_question_writer",
                    cause=str(exc),
                )
            )
        items = _to_items(answer, targets)
        if not items:
            return err(
                DataAccessError(
                    code=ErrorCode.UNAVAILABLE,
                    message="The LLM returned no usable questions.",
                    retryable=True,
                    provider="langchain_open_question_writer",
                )
            )
        return ok(items)


def _to_items(
    answer: OpenQuestionSet, targets: Sequence[OpenQuestionTarget]
) -> list[SmartSubjectiveItem]:
    """Keep drafts that name a requested keyword and are complete, in target order."""
    by_key = {normalize_phrase(t.keyword.term): t for t in targets}
    drafts: dict[str, OpenQuestionDraft] = {}
    for draft in answer.questions:
        key = normalize_phrase(draft.keyword)
        rubric = [r.strip() for r in draft.rubric if r.strip()]
        complete = draft.question.strip() and (draft.model_answer.strip() or by_key.get(key))
        if key in by_key and key not in drafts and complete and len(rubric) >= 2:
            drafts[key] = draft.model_copy(update={"rubric": rubric})
    return [
        SmartSubjectiveItem(
            concept=by_key[key].keyword.term,
            bloom_level=BloomLevel.ANALYZE,
            prompt=drafts[key].question.strip(),
            model_answer=drafts[key].model_answer.strip() or " ".join(by_key[key].sentences),
            rubric_key_points=drafts[key].rubric[:5],
        )
        for key in by_key
        if key in drafts
    ]
