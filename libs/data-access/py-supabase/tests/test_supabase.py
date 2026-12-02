"""Unit tests for `py-data-access-supabase`."""

from __future__ import annotations

from py_data_access_supabase import describe_module


def test_describe_module_returns_project_name() -> None:
    assert describe_module() == "py-data-access-supabase"
