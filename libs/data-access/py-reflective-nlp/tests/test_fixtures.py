"""Tests for the bundled legacy topic fixtures."""

from __future__ import annotations

import pytest
from py_reflective_nlp.fixtures import (
    list_legacy_topic_slugs,
    load_legacy_topic,
    load_legacy_topics,
)

EXPECTED_SLUGS = [
    "artificial-intelligence",
    "black-hole",
    "car",
    "electron",
    "india",
    "proton",
    "saturn",
    "star",
    "supernova",
    "water",
]


def test_all_ten_legacy_topics_are_bundled() -> None:
    assert list_legacy_topic_slugs() == EXPECTED_SLUGS
    topics = load_legacy_topics()
    assert [t.slug for t in topics] == EXPECTED_SLUGS
    assert all(len(t.paragraphs) >= 40 for t in topics)


def test_black_hole_keeps_teacher_curation() -> None:
    topic = load_legacy_topic("black-hole")
    assert topic.title == "Black Hole"
    assert topic.approved_keywords is not None
    assert "general relativity" in topic.approved_keywords
    assert topic.curated_subjective_questions is not None
    assert topic.curated_subjective_questions[0].keyword == "black hole"
    paragraphs = topic.to_paragraphs()
    assert paragraphs[0].index == 0
    assert paragraphs[0].text.startswith("A black hole is a region of spacetime")


def test_uncurated_topic_has_no_curation() -> None:
    topic = load_legacy_topic("water")
    assert topic.approved_keywords is None
    assert topic.curated_subjective_questions is None


def test_unknown_slug_raises() -> None:
    with pytest.raises(KeyError, match="Unknown legacy topic"):
        load_legacy_topic("pluto")
