"""Unit tests for ``SupabaseJwtVerifier`` (HS256 and asymmetric JWKS modes)."""

from __future__ import annotations

import time
from typing import Any

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from jwt.algorithms import ECAlgorithm
from py_data_access_interfaces import ErrorCode, is_err, is_ok
from py_data_access_supabase import SupabaseJwtVerifier, claims_from_payload

SECRET = "super-secret-jwt-token-with-at-least-32-characters-long"
ISSUER = "http://127.0.0.1:54321/auth/v1"


def _payload(**overrides: Any) -> dict[str, Any]:
    now = int(time.time())
    base: dict[str, Any] = {
        "sub": "user-1",
        "aud": "authenticated",
        "iss": ISSUER,
        "exp": now + 3600,
        "iat": now,
        "email": "student@example.com",
        "role": "authenticated",
        "app_metadata": {"provider": "email", "role": "teacher"},
        "user_metadata": {"full_name": "Ada", "role": "admin", "email_verified": True},
    }
    base.update(overrides)
    return base


class _StaticResolver:
    def __init__(self, key: Any) -> None:
        self._key = key

    def get_signing_key_from_jwt(self, token: str) -> Any:
        del token
        return jwt.PyJWK.from_dict(ECAlgorithm.to_jwk(self._key, as_dict=True))


class _FailingResolver:
    def get_signing_key_from_jwt(self, token: str) -> Any:
        del token
        raise jwt.PyJWKClientConnectionError("network down")


async def test_hs256_token_maps_to_claims() -> None:
    verifier = SupabaseJwtVerifier(jwt_secret=SECRET, issuer=ISSUER)
    result = await verifier.verify_token(jwt.encode(_payload(), SECRET, algorithm="HS256"))
    assert is_ok(result)
    claims = result.value
    assert claims.user_id == "user-1"
    assert claims.email == "student@example.com"
    assert claims.display_name == "Ada"
    assert claims.email_verified is True
    assert claims.roles == ["teacher"]


async def test_roles_ignore_user_metadata() -> None:
    claims = claims_from_payload(_payload(app_metadata={}))
    assert claims.roles == []
    many = claims_from_payload(_payload(app_metadata={"role": "admin", "roles": ["admin", "t"]}))
    assert many.roles == ["admin", "t"]


async def test_es256_token_verified_with_jwks_resolver() -> None:
    private_key = ec.generate_private_key(ec.SECP256R1())
    verifier = SupabaseJwtVerifier(key_resolver=_StaticResolver(private_key.public_key()))
    token = jwt.encode(_payload(), private_key, algorithm="ES256")
    result = await verifier.verify_token(token)
    assert is_ok(result)
    assert result.value.roles == ["teacher"]


@pytest.mark.parametrize(
    ("token_factory", "message"),
    [
        (lambda: jwt.encode(_payload(exp=int(time.time()) - 600), SECRET), "expired"),
        (lambda: jwt.encode(_payload(), "wrong-secret-wrong-secret-wrong-secret"), "invalid"),
        (lambda: jwt.encode(_payload(aud="anon"), SECRET), "invalid"),
        (lambda: jwt.encode(_payload(iss="https://evil.example/auth/v1"), SECRET), "invalid"),
        (lambda: "not-a-jwt", "invalid"),
        (lambda: "   ", "Missing"),
    ],
)
async def test_rejects_bad_tokens(token_factory: Any, message: str) -> None:
    verifier = SupabaseJwtVerifier(jwt_secret=SECRET, issuer=ISSUER)
    result = await verifier.verify_token(token_factory())
    assert is_err(result)
    assert result.error.code == ErrorCode.UNAUTHORIZED
    assert message in result.error.message


async def test_unreachable_jwks_is_retryable() -> None:
    verifier = SupabaseJwtVerifier(key_resolver=_FailingResolver())
    result = await verifier.verify_token(jwt.encode(_payload(), SECRET))
    assert is_err(result)
    assert result.error.code == ErrorCode.UNAVAILABLE
    assert result.error.retryable is True


def test_requires_exactly_one_key_source() -> None:
    with pytest.raises(ValueError, match="either"):
        SupabaseJwtVerifier()
    with pytest.raises(ValueError, match="either"):
        SupabaseJwtVerifier(jwt_secret=SECRET, jwks_url="http://localhost/jwks.json")


def test_jwks_url_builds_a_client() -> None:
    verifier = SupabaseJwtVerifier(jwks_url="http://127.0.0.1:1/auth/v1/.well-known/jwks.json")
    assert verifier is not None
