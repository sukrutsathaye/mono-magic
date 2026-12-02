#!/usr/bin/env python3
"""Export the legacy ReflectiveLearningApplication topics to JSON fixtures.

One-time migration from ``Topics/<Topic Name>/*.pkl`` (2020-21 Kivy app) to the JSON
seed files read by ``py_reflective_nlp.fixtures``. Only the source paragraphs and the
teacher's keyword and subjective-question curation are kept; the legacy MCQs and
distractors are dropped because the new pipeline regenerates them.

Before loading anything, every pickle is scanned with ``pickletools`` and rejected
if it contains opcodes that could import or call code, so only plain lists, dicts,
tuples and strings are ever unpickled.

Usage:
    python3 -I tools/scripts/export-legacy-topics.py <legacy-repo>/Topics \\
        libs/data-access/py-reflective-nlp/src/py_reflective_nlp/fixtures/legacy
"""

from __future__ import annotations

import json
import pickle
import pickletools
import re
import sys
from pathlib import Path
from typing import Any

_UNSAFE_OPCODES = {
    "GLOBAL",
    "STACK_GLOBAL",
    "REDUCE",
    "INST",
    "OBJ",
    "NEWOBJ",
    "NEWOBJ_EX",
    "BUILD",
}


def _load_plain_pickle(path: Path) -> Any:
    data = path.read_bytes()
    for opcode, _arg, _pos in pickletools.genops(data):
        if opcode.name in _UNSAFE_OPCODES:
            raise ValueError(f"{path}: refusing pickle with opcode {opcode.name}")
    return pickle.loads(data)  # noqa: S301 - scanned above: plain data only


def _slug(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def export_topic(topic_dir: Path) -> dict[str, Any]:
    """Build the fixture payload for one legacy topic directory."""

    def load(name: str) -> Any:
        path = topic_dir / f"{name}.pkl"
        return _load_plain_pickle(path) if path.exists() else None

    paragraphs = [str(p).strip() for p in (load("text") or []) if str(p).strip()]
    approved = load("correct_kw")
    curated_subjective = load("csubj_questions")
    return {
        "schema_version": 1,
        "title": topic_dir.name,
        "slug": _slug(topic_dir.name),
        "source": "legacy-kivy-2021",
        "paragraphs": paragraphs,
        "approved_keywords": sorted({str(k) for k in approved}) if approved else None,
        "curated_subjective_questions": (
            [{"keyword": str(kw), "prompt": str(q)} for kw, q in curated_subjective]
            if curated_subjective
            else None
        ),
    }


def main(argv: list[str]) -> int:
    if len(argv) != 3:
        print(__doc__, file=sys.stderr)
        return 2
    topics_dir, out_dir = Path(argv[1]), Path(argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    for topic_dir in sorted(p for p in topics_dir.iterdir() if p.is_dir()):
        payload = export_topic(topic_dir)
        target = out_dir / f"{payload['slug']}.json"
        target.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", "utf-8")
        print(f"{topic_dir.name}: {len(payload['paragraphs'])} paragraphs -> {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
