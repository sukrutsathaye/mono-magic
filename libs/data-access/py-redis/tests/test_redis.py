"""Unit tests for `py-data-access-redis`."""

from __future__ import annotations

from py_data_access_redis import describe_module


def test_describe_module_returns_project_name() -> None:
    assert describe_module() == "py-data-access-redis"
