"""Tests for spaCy phrase candidates (real pipeline needs the ``phrases`` extra)."""

from __future__ import annotations

import importlib
import importlib.util
from types import ModuleType

import pytest
from py_data_access_interfaces.reflective import ParagraphDTO
from py_reflective_nlp import SPACY_MODEL, SpacyPhraseFinder
from py_reflective_nlp.phrases import display_form, normalize_phrase

needs_spacy = pytest.mark.skipif(
    importlib.util.find_spec("en_core_web_sm") is None, reason="needs the 'phrases' extra"
)


@pytest.fixture(scope="module")
def finder() -> SpacyPhraseFinder:
    found = SpacyPhraseFinder()
    found.warm_up()
    return found


def _paragraphs(*texts: str) -> list[ParagraphDTO]:
    return [ParagraphDTO(index=i, text=t) for i, t in enumerate(texts)]


def test_normalize_phrase_merges_variants() -> None:
    assert normalize_phrase("Black Holes") == "black hole"
    assert normalize_phrase("Einstein's") == "einstein"
    assert normalize_phrase("Einstein\u2019s equations") == "einstein equation"
    assert normalize_phrase("black hole mechanics") == "black hole mechanics"
    assert normalize_phrase("   ") == ""


def test_display_form_keeps_proper_casing_and_singular_head() -> None:
    assert display_form("schwarzschild radius", "Schwarzschild radii") == "Schwarzschild radius"
    assert display_form("event horizon", "event horizons") == "event horizon"
    assert display_form("star", "stars") == "star"
    assert display_form("neutron star", "stars") == "neutron star"


def test_loader_is_lazy_and_called_once() -> None:
    loaded: list[str] = []

    class _Nlp:
        pass

    def loader(name: str) -> _Nlp:
        loaded.append(name)
        return _Nlp()

    phrase_finder = SpacyPhraseFinder(loader=loader)
    assert phrase_finder.find([]) == []
    assert loaded == []
    phrase_finder.warm_up()
    phrase_finder.warm_up()
    assert loaded == [SPACY_MODEL]


def test_missing_spacy_raises_a_clear_error(monkeypatch: pytest.MonkeyPatch) -> None:
    real_import = importlib.import_module

    def fake_import(name: str, package: str | None = None) -> ModuleType:
        if name == "spacy":
            raise ImportError(name)
        return real_import(name, package)

    monkeypatch.setattr(importlib, "import_module", fake_import)
    with pytest.raises(RuntimeError, match="phrases"):
        SpacyPhraseFinder().warm_up()


@needs_spacy
def test_finds_noun_phrases_and_merges_plurals(finder: SpacyPhraseFinder) -> None:
    candidates = finder.find(
        _paragraphs(
            "Astronomers believe that a black hole forms when a massive star collapses.",
            "Over time, black holes grow by swallowing gas, and supermassive black holes "
            "sit at the centres of galaxies.",
        )
    )
    by_key = {c.key: c for c in candidates}
    assert by_key["black hole"].paragraph_indices == (0, 1)
    assert by_key["black hole"].frequency == 2
    assert by_key["black hole"].pos_pattern == "NOUN PHRASE"
    assert "supermassive black hole" in by_key
    assert "massive star" in by_key
    assert candidates[0].key == "black hole"


@needs_spacy
def test_detects_people_once_per_span(finder: SpacyPhraseFinder) -> None:
    candidates = finder.find(
        _paragraphs("In 1916 Karl Schwarzschild found the first modern solution of the equations.")
    )
    person = next(c for c in candidates if c.key == "karl schwarzschild")
    assert person.is_person
    assert person.is_proper
    assert person.pos_pattern == "PROPN PROPN"
    assert person.text == "Karl Schwarzschild"
    assert person.frequency == 1


@needs_spacy
def test_trims_meta_nouns_superlatives_and_numbers(finder: SpacyPhraseFinder) -> None:
    candidates = finder.find(
        _paragraphs(
            "In the 1960s the term quasar was used for these bright sources.",
            "The simplest black hole has only mass and no charge.",
            "Astronomers counted 3 galaxies in that image.",
        )
    )
    keys = {c.key for c in candidates}
    assert "quasar" in keys
    assert "term quasar" not in keys
    assert "term" not in keys
    assert "1960" not in keys
    assert "simplest black hole" not in keys
    assert "black hole" in keys
    assert not any(k.startswith("3") for k in keys)
