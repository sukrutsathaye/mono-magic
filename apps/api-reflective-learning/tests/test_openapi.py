"""The committed OpenAPI document must match the code (drift check)."""

from __future__ import annotations

import pytest
from api_reflective_learning.openapi import SPEC_PATH, build_spec, main, render_spec


def test_spec_is_openapi_3_1_with_bearer_auth() -> None:
    spec = build_spec()
    assert spec["openapi"].startswith("3.1")
    assert "HTTPBearer" in spec["components"]["securitySchemes"]
    topic = spec["components"]["schemas"]["TopicSummaryOut"]["properties"]
    assert {"sourceKind", "paragraphCount", "updatedAt"} <= topic.keys()


def test_committed_spec_matches_the_code() -> None:
    assert SPEC_PATH.read_text("utf-8") == render_spec(build_spec()), (
        "openapi.json is stale. Run: pnpm nx run api-reflective-learning:openapi"
    )


def test_cli_check_and_write(tmp_path: object, monkeypatch: pytest.MonkeyPatch) -> None:
    from pathlib import Path

    target = Path(str(tmp_path)) / "openapi.json"
    monkeypatch.setattr("api_reflective_learning.openapi.SPEC_PATH", target)
    assert main(["openapi", "--check"]) == 1
    assert main(["openapi"]) == 0
    assert main(["openapi", "--check"]) == 0
