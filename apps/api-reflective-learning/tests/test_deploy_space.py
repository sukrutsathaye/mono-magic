import importlib.util
from pathlib import Path

_PATH = Path(__file__).resolve().parents[1] / "deploy" / "deploy_space.py"
_spec = importlib.util.spec_from_file_location("deploy_space", _PATH)
assert _spec and _spec.loader
deploy_space = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(deploy_space)


def test_prefixed_strips_prefix_and_trims_values() -> None:
    env = {"SPACE_SECRET_REFLECTIVE_DATABASE_URL": " postgres://x ", "OTHER": "y"}
    assert deploy_space.prefixed(env, "SPACE_SECRET_") == {
        "REFLECTIVE_DATABASE_URL": "postgres://x"
    }


def test_prefixed_skips_blank_optional_settings() -> None:
    env = {"SPACE_VAR_A": "1", "SPACE_VAR_B": "", "SPACE_VAR_C": "   "}
    assert deploy_space.prefixed(env, "SPACE_VAR_") == {"A": "1"}
