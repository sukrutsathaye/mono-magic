"""Integration checks for the local Supabase stack defined in ``supabase/``.

Run ``supabase start`` in ``apps/api-reflective-learning`` first, then
``pnpm nx run api-reflective-learning:test-integration``. Skipped unless
``MM_SUPABASE_URL`` is set (``http://127.0.0.1:55321`` for the local stack).
"""

from __future__ import annotations

import os
import uuid
from typing import Any

import httpx
import pytest
from py_data_access_interfaces import is_ok
from py_data_access_supabase import SupabaseJwtVerifier

SUPABASE_URL = os.environ.get("MM_SUPABASE_URL", "")
# The Supabase CLI's fixed local demo key: public, and only valid against the local stack.
PUBLISHABLE_KEY = os.environ.get(
    "MM_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
)

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(not SUPABASE_URL, reason="MM_SUPABASE_URL is not set"),
]


def _client() -> httpx.AsyncClient:
    return httpx.AsyncClient(base_url=SUPABASE_URL, headers={"apikey": PUBLISHABLE_KEY})


async def _sign_up(requested_role: str | None) -> dict[str, Any]:
    body: dict[str, Any] = {
        "email": f"it-{uuid.uuid4().hex[:12]}@example.com",
        "password": "pw-123456",
    }
    if requested_role is not None:
        body["data"] = {"requested_role": requested_role}
    async with _client() as client:
        response = await client.post("/auth/v1/signup", json=body)
    response.raise_for_status()
    payload: dict[str, Any] = response.json()
    return payload


async def _password_token(email: str) -> str:
    async with _client() as client:
        response = await client.post(
            "/auth/v1/token",
            params={"grant_type": "password"},
            json={"email": email, "password": "password123"},
        )
    response.raise_for_status()
    return str(response.json()["access_token"])


def _verifier() -> SupabaseJwtVerifier:
    return SupabaseJwtVerifier(
        jwks_url=f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json",
        issuer=f"{SUPABASE_URL}/auth/v1",
    )


@pytest.mark.parametrize(
    ("requested", "expected"),
    [("teacher", "teacher"), ("student", "student"), ("admin", "student"), (None, "student")],
)
async def test_sign_up_role_lands_in_app_metadata(requested: str | None, expected: str) -> None:
    session = await _sign_up(requested)
    claims = await _verifier().verify_token(str(session["access_token"]))
    assert is_ok(claims)
    assert claims.value.roles == [expected]


@pytest.mark.parametrize("role", ["admin", "teacher", "student"])
async def test_seeded_accounts_sign_in_with_their_role(role: str) -> None:
    token = await _password_token(f"{role}@reflective.local")
    claims = await _verifier().verify_token(token)
    assert is_ok(claims)
    assert claims.value.roles == [role]


async def test_data_api_does_not_expose_the_reflective_schema() -> None:
    async with _client() as client:
        response = await client.get("/rest/v1/topics", headers={"Accept-Profile": "reflective"})
    assert response.status_code == 406
    assert response.json()["code"] == "PGRST106"
