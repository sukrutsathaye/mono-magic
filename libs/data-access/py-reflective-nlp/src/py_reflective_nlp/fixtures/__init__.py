"""Bundled Reflective Learning topic fixtures (legacy 2020-21 content) for seeds and tests."""

from __future__ import annotations

from importlib import resources
from importlib.resources.abc import Traversable

from py_data_access_interfaces.reflective import ParagraphDTO
from pydantic import BaseModel, ConfigDict, Field


class CuratedSubjectiveQuestion(BaseModel):
    """A subjective question a teacher approved or rewrote in the legacy app."""

    model_config = ConfigDict(frozen=True)

    keyword: str
    prompt: str


class LegacyTopicFixture(BaseModel):
    """One exported legacy topic: source paragraphs plus the original teacher curation."""

    model_config = ConfigDict(frozen=True)

    schema_version: int = Field(1, ge=1, le=1)
    title: str = Field(..., min_length=1)
    slug: str = Field(..., pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    source: str
    paragraphs: list[str] = Field(..., min_length=1)
    approved_keywords: list[str] | None = None
    curated_subjective_questions: list[CuratedSubjectiveQuestion] | None = None

    def to_paragraphs(self) -> list[ParagraphDTO]:
        """Return the paragraphs as ``ParagraphDTO`` values indexed from 0."""
        return [ParagraphDTO(index=i, text=text) for i, text in enumerate(self.paragraphs)]


def _legacy_dir() -> Traversable:
    return resources.files(__name__).joinpath("legacy")


def list_legacy_topic_slugs() -> list[str]:
    """Return the slugs of every bundled legacy topic, sorted."""
    return sorted(
        entry.name.removesuffix(".json")
        for entry in _legacy_dir().iterdir()
        if entry.name.endswith(".json")
    )


def load_legacy_topic(slug: str) -> LegacyTopicFixture:
    """Load one bundled legacy topic by slug.

    Raises:
        KeyError: If no fixture with that slug is bundled.
    """
    if slug not in list_legacy_topic_slugs():
        raise KeyError(f"Unknown legacy topic fixture: {slug!r}")
    raw = _legacy_dir().joinpath(f"{slug}.json").read_text(encoding="utf-8")
    return LegacyTopicFixture.model_validate_json(raw)


def load_legacy_topics() -> list[LegacyTopicFixture]:
    """Load every bundled legacy topic, sorted by slug."""
    return [load_legacy_topic(slug) for slug in list_legacy_topic_slugs()]


__all__ = [
    "CuratedSubjectiveQuestion",
    "LegacyTopicFixture",
    "list_legacy_topic_slugs",
    "load_legacy_topic",
    "load_legacy_topics",
]
