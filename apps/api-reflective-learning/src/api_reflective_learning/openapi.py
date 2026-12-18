"""Write or verify the committed OpenAPI 3.1 document (`openapi.json` at the app root).

The spec is code-first: FastAPI derives it from the routes and Pydantic models. The
committed copy is what TypeScript types are generated from, and the unit tests fail
when it drifts from the code.

Usage:
    python -m api_reflective_learning.openapi          # rewrite openapi.json
    python -m api_reflective_learning.openapi --check  # exit 1 when it is stale
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

from .main import create_app
from .settings import Settings

SPEC_PATH = Path(__file__).resolve().parents[2] / "openapi.json"


def build_spec() -> dict[str, Any]:
    """Return the OpenAPI document for the default app configuration."""
    return create_app(Settings()).openapi()


def render_spec(spec: dict[str, Any]) -> str:
    """Serialize ``spec`` deterministically."""
    return json.dumps(spec, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def main(argv: list[str]) -> int:
    """Write the spec, or with ``--check`` compare it to the committed file."""
    rendered = render_spec(build_spec())
    if "--check" in argv:
        current = SPEC_PATH.read_text("utf-8") if SPEC_PATH.exists() else ""
        if current != rendered:
            print(f"{SPEC_PATH} is stale. Run: pnpm nx run api-reflective-learning:openapi")
            return 1
        print(f"{SPEC_PATH} is up to date.")
        return 0
    SPEC_PATH.write_text(rendered, "utf-8")
    print(f"Wrote {SPEC_PATH}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main(sys.argv))
