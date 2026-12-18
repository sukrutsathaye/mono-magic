"""Noun-phrase and named-entity keyword candidates from spaCy (``phrases`` extra).

The legacy app ran spaCy before any keyword scorer so that only nouns, noun phrases and
people's names could become keywords. This module restores that step: it turns topic
paragraphs into :class:`PhraseCandidate` records, which
:class:`~py_reflective_nlp.semantic_keywords.SemanticKeywordExtractor` then ranks.

Install with ``uv sync --package py-reflective-nlp --extra phrases``. The small English
pipeline (``en_core_web_sm``, about 12 MB) loads lazily on first use.
"""

from __future__ import annotations

import importlib
from collections import Counter
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass, field
from typing import Any, Protocol, cast

from py_data_access_interfaces.reflective import ParagraphDTO
from py_utils_nlp import plural_to_singular

SPACY_MODEL = "en_core_web_sm"
"""Default spaCy pipeline: tagger, parser and NER in about 12 MB."""

KEEP_ENTITY_LABELS: frozenset[str] = frozenset(
    {
        "PERSON",
        "ORG",
        "GPE",
        "LOC",
        "NORP",
        "FAC",
        "EVENT",
        "WORK_OF_ART",
        "LAW",
        "PRODUCT",
    }
)
"""Named-entity labels worth asking about; dates, numbers and money are dropped."""

MAX_PHRASE_TOKENS = 4
"""Longer spans are usually clauses the parser over-grouped, not concepts."""

_HEAD_POS: frozenset[str] = frozenset({"NOUN", "PROPN"})
_EDGE_POS: frozenset[str] = frozenset({"NOUN", "PROPN", "ADJ"})
_META_NOUNS: frozenset[str] = frozenset(
    {"term", "word", "name", "phrase", "notion", "credit", "concept", "idea"}
)
"""Leading nouns that only introduce the real keyword ("the term proton")."""

_COMPARATIVE_TAGS: frozenset[str] = frozenset({"JJR", "JJS"})
"""Leading "greater" or "simplest" make a phrase context-bound, so they are trimmed."""

NlpLoader = Callable[[str], Any]
"""Loads a spaCy ``Language`` by name; injected in tests."""


@dataclass(frozen=True, slots=True)
class PhraseCandidate:
    """One normalized keyword candidate and where it occurs.

    Attributes:
        key: Lowercase, singularized form used to merge variants ("black holes").
        text: Display form: the most frequent surface form for proper nouns, else ``key``
            with any capitalized words restored (see :func:`display_form`).
        paragraph_indices: Absolute paragraph indices containing the phrase, ascending.
        frequency: Number of occurrences across the topic.
        is_person: Whether spaCy tagged any occurrence as a ``PERSON`` entity.
        is_proper: Whether most occurrences are headed by a proper noun (or a person).
        pos_pattern: Coarse part-of-speech label (``PROPN PROPN``, ``NOUN PHRASE``, ``NOUN``).
    """

    key: str
    text: str
    paragraph_indices: tuple[int, ...]
    frequency: int
    is_person: bool
    is_proper: bool
    pos_pattern: str


class PhraseSource(Protocol):
    """Anything that turns paragraphs into ranked :class:`PhraseCandidate` records."""

    def find(self, paragraphs: Sequence[ParagraphDTO]) -> list[PhraseCandidate]:
        """Return candidate phrases in ``paragraphs``, most frequent first."""
        ...


@dataclass(slots=True)
class _Tally:
    """Mutable accumulator behind one :class:`PhraseCandidate`."""

    surfaces: Counter[str] = field(default_factory=Counter[str])
    initial_surfaces: Counter[str] = field(default_factory=Counter[str])
    paragraphs: set[int] = field(default_factory=set[int])
    frequency: int = 0
    proper_count: int = 0
    is_person: bool = False

    def freeze(self, key: str) -> PhraseCandidate:
        """Return the immutable candidate for ``key``."""
        is_proper = self.is_person or self.proper_count * 2 > self.frequency
        surface = (self.surfaces or self.initial_surfaces).most_common(1)[0][0]
        text = surface if is_proper else display_form(key, surface)
        words = len(key.split())
        if is_proper:
            pattern = "PROPN PROPN" if words > 1 else "PROPN"
        else:
            pattern = "NOUN PHRASE" if words > 1 else "NOUN"
        return PhraseCandidate(
            key=key,
            text=text,
            paragraph_indices=tuple(sorted(self.paragraphs)),
            frequency=self.frequency,
            is_person=self.is_person,
            is_proper=is_proper,
            pos_pattern=pattern,
        )


def normalize_phrase(text: str) -> str:
    """Return the merge key for a phrase: lowercase, possessive-free, head singularized.

    Proper nouns are singularized too (``"United States"`` keys as ``"united state"``):
    the key only merges variants, and display keeps the surface form.

    Args:
        text: Surface phrase such as ``"Black Holes"``.

    Returns:
        The normalized key, or ``""`` for blank input.
    """
    words = text.replace("\u2019", "'").replace("'s", "").lower().split()
    if not words:
        return ""
    words[-1] = plural_to_singular(words[-1])
    return " ".join(words)


def display_form(key: str, surface: str) -> str:
    """Return ``key`` with the capitalized words of ``surface`` restored.

    ``("schwarzschild radius", "Schwarzschild radii")`` gives ``"Schwarzschild radius"``:
    the singular head from the key, the proper-noun casing from the text.

    Args:
        key: Normalized lowercase key.
        surface: A surface form seen in the text, ideally not sentence-initial.

    Returns:
        The display term; ``key`` itself when the word counts differ.
    """
    key_words, surface_words = key.split(), surface.split()
    if len(key_words) != len(surface_words):
        return key
    return " ".join(
        s if s != s.lower() and s.lower().startswith(k[:3]) else k
        for k, s in zip(key_words, surface_words, strict=True)
    )


def _spacy_loader(model_name: str) -> Any:
    """Load ``model_name`` with spaCy, without the lemmatizer we never use."""
    try:
        spacy = importlib.import_module("spacy")
    except ImportError as exc:
        raise RuntimeError(
            "spaCy is not installed; add the 'phrases' extra of py-reflective-nlp."
        ) from exc
    return spacy.load(model_name, exclude=["lemmatizer"])


def _trim(tokens: list[Any]) -> list[Any]:
    """Strip determiners, numbers, superlatives, meta nouns and non-noun tails from a span."""
    start, end = 0, len(tokens)
    while start < end and (
        tokens[start].pos_ not in _EDGE_POS
        or tokens[start].is_stop
        or tokens[start].like_num
        or tokens[start].tag_ in _COMPARATIVE_TAGS
        or (tokens[start].lower_ in _META_NOUNS and end - start > 1)
    ):
        start += 1
    while end > start and tokens[end - 1].pos_ not in _HEAD_POS:
        end -= 1
    return tokens[start:end]


class SpacyPhraseFinder:
    """Collects noun-phrase and named-entity candidates from paragraphs with spaCy."""

    def __init__(self, model_name: str = SPACY_MODEL, *, loader: NlpLoader | None = None) -> None:
        """Configure the finder; the pipeline loads lazily on first use.

        Args:
            model_name: Installed spaCy pipeline name.
            loader: Injected pipeline loader, mainly for tests; defaults to ``spacy.load``.
        """
        self._model_name = model_name
        self._loader: NlpLoader = loader or _spacy_loader
        self._nlp: Any | None = None

    def warm_up(self) -> None:
        """Load the spaCy pipeline now instead of on the first topic."""
        self._load()

    def _load(self) -> Any:
        if self._nlp is None:
            self._nlp = self._loader(self._model_name)
        return self._nlp

    def find(self, paragraphs: Sequence[ParagraphDTO]) -> list[PhraseCandidate]:
        """Return every candidate phrase in ``paragraphs``, most frequent first.

        Args:
            paragraphs: Topic paragraphs with absolute indices.

        Returns:
            Candidates merged across plural and casing variants. Ties keep first-seen order.
        """
        if not paragraphs:
            return []
        nlp = self._load()
        docs = cast(Iterable[Any], nlp.pipe([p.text for p in paragraphs], batch_size=32))
        tallies: dict[str, _Tally] = {}
        stopwords = cast(frozenset[str], frozenset(nlp.Defaults.stop_words))
        for paragraph, doc in zip(paragraphs, docs, strict=True):
            spans: list[tuple[Any, bool]] = [(chunk, False) for chunk in doc.noun_chunks]
            spans += [
                (ent, ent.label_ == "PERSON")
                for ent in doc.ents
                if ent.label_ in KEEP_ENTITY_LABELS
            ]
            seen: set[tuple[int, int]] = set()
            for span, is_person in spans:
                self._add(
                    tallies,
                    span,
                    paragraph.index,
                    is_person=is_person,
                    stopwords=stopwords,
                    seen=seen,
                )
        ranked = sorted(tallies.items(), key=lambda item: -item[1].frequency)
        return [tally.freeze(key) for key, tally in ranked]

    @staticmethod
    def _add(
        tallies: dict[str, _Tally],
        span: Any,
        paragraph_index: int,
        *,
        is_person: bool,
        stopwords: frozenset[str],
        seen: set[tuple[int, int]],
    ) -> None:
        """Count one span occurrence if it survives trimming and filtering.

        A noun chunk and an entity often cover the same tokens; ``seen`` holds the token
        ranges already counted in this paragraph so they are counted once.
        """
        tokens = _trim([t for t in span if not t.is_space])
        if not tokens or len(tokens) > MAX_PHRASE_TOKENS:
            return
        if not all(t.is_alpha or t.text in {"-", "'"} or t.like_num for t in tokens):
            return
        text = cast(str, span.doc[tokens[0].i : tokens[-1].i + 1].text)
        proper = tokens[-1].pos_ == "PROPN"
        key = normalize_phrase(text)
        if len(key) < 3 or key in stopwords or key in _META_NOUNS:
            return
        tally = tallies.setdefault(key, _Tally())
        tally.is_person = tally.is_person or is_person
        token_range = (cast(int, tokens[0].i), cast(int, tokens[-1].i))
        if token_range in seen:
            return
        seen.add(token_range)
        surfaces = tally.initial_surfaces if tokens[0].is_sent_start else tally.surfaces
        surfaces[text] += 1
        tally.paragraphs.add(paragraph_index)
        tally.frequency += 1
        tally.proper_count += int(proper)
