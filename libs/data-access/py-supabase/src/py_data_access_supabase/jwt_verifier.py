"""Verify Supabase Auth access tokens and map them to ``UserClaims``.

Supports both signing modes Supabase uses:

- **Asymmetric keys (hosted projects)**: tokens signed with ES256/RS256, checked against
  the project's JWKS at ``<project-url>/auth/v1/.well-known/jwks.json``.
- **Shared secret (local CLI stack, legacy projects)**: HS256 with the JWT secret.

Roles come only from ``app_metadata`` (``role`` or ``roles``), which users cannot edit
themselves; ``user_metadata`` is never trusted for authorization.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from typing import Any, Protocol, cast

import jwt
from py_data_access_interfaces import DataAccessError, ErrorCode, Result, UserClaims, err, ok

_PROVIDER = "supabase"
_ASYMMETRIC_ALGORITHMS = ["ES256", "RS256", "EdDSA"]


class SigningKeyResolver(Protocol):
    """Resolves the public signing key for a token (``jwt.PyJWKClient`` satisfies this)."""

    def get_signing_key_from_jwt(self, token: str) -> Any:
        """Return the signing key for ``token``, chosen by its ``kid`` header.

        Args:
            token: Encoded JWT whose header names the key.

        Returns:
            An object with a ``key`` attribute usable by ``jwt.decode``.
        """
        ...


def claims_from_payload(payload: Mapping[str, Any]) -> UserClaims:
    """Map a decoded Supabase JWT payload to normalized ``UserClaims``.

    Args:
        payload: Decoded, already-verified token claims.

    Returns:
        ``UserClaims`` with roles taken from ``app_metadata`` only.
    """
    app_meta = cast(Mapping[str, Any], payload.get("app_metadata") or {})
    user_meta = cast(Mapping[str, Any], payload.get("user_metadata") or {})
    roles: list[str] = []
    single = app_meta.get("role")
    if isinstance(single, str) and single:
        roles.append(single)
    many = app_meta.get("roles")
    if isinstance(many, list):
        roles.extend(r for r in cast(list[Any], many) if isinstance(r, str) and r not in roles)
    display_name = user_meta.get("full_name") or user_meta.get("name")
    avatar = user_meta.get("avatar_url")
    return UserClaims(
        user_id=str(payload["sub"]),
        email=payload.get("email") or None,
        email_verified=bool(user_meta.get("email_verified", False)),
        display_name=display_name if isinstance(display_name, str) else None,
        avatar_url=avatar if isinstance(avatar, str) else None,
        roles=roles,
        custom_claims={
            "aal": payload.get("aal"),
            "is_anonymous": bool(payload.get("is_anonymous", False)),
            "session_id": payload.get("session_id"),
        },
    )


class SupabaseJwtVerifier:
    """Validates Supabase access tokens (signature, expiry, audience, issuer)."""

    def __init__(
        self,
        *,
        jwt_secret: str | None = None,
        jwks_url: str | None = None,
        key_resolver: SigningKeyResolver | None = None,
        audience: str = "authenticated",
        issuer: str | None = None,
        leeway_seconds: int = 10,
    ) -> None:
        """Configure exactly one key source.

        Args:
            jwt_secret: HS256 shared secret (local stack or legacy projects).
            jwks_url: JWKS endpoint for asymmetric keys (hosted projects).
            key_resolver: Injected resolver, mainly for tests; overrides ``jwks_url``.
            audience: Expected ``aud`` claim.
            issuer: Expected ``iss`` claim, e.g. ``https://<ref>.supabase.co/auth/v1``.
            leeway_seconds: Clock-skew tolerance for ``exp``/``iat``.
        """
        sources = [jwt_secret is not None, jwks_url is not None or key_resolver is not None]
        if sum(sources) != 1:
            raise ValueError("Pass either jwt_secret or jwks_url/key_resolver (exactly one).")
        self._secret = jwt_secret
        self._resolver: SigningKeyResolver | None = key_resolver or (
            jwt.PyJWKClient(jwks_url, cache_keys=True) if jwks_url else None
        )
        self._audience = audience
        self._issuer = issuer
        self._leeway = leeway_seconds

    def _decode(self, token: str) -> dict[str, Any]:
        options: Any = {"require": ["exp", "sub", "aud"]}
        if self._secret is not None:
            return jwt.decode(
                token,
                self._secret,
                algorithms=["HS256"],
                audience=self._audience,
                issuer=self._issuer,
                leeway=self._leeway,
                options=options,
            )
        assert self._resolver is not None
        signing_key = self._resolver.get_signing_key_from_jwt(token)
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=_ASYMMETRIC_ALGORITHMS,
            audience=self._audience,
            issuer=self._issuer,
            leeway=self._leeway,
            options=options,
        )

    async def verify_token(self, token: str) -> Result[UserClaims, DataAccessError]:
        """Validate ``token`` and return its ``UserClaims``, or ``Err(UNAUTHORIZED)``."""
        if not token.strip():
            return err(self._unauthorized("Missing bearer token.", "EmptyToken"))
        try:
            payload = await asyncio.to_thread(self._decode, token)
            return ok(claims_from_payload(payload))
        except jwt.ExpiredSignatureError as exc:
            return err(self._unauthorized("Access token has expired.", type(exc).__name__))
        except jwt.PyJWKClientConnectionError as exc:
            return err(
                DataAccessError(
                    code=ErrorCode.UNAVAILABLE,
                    message="Could not fetch the Supabase signing keys.",
                    provider=_PROVIDER,
                    retryable=True,
                    cause=type(exc).__name__,
                )
            )
        except (jwt.PyJWTError, KeyError, ValueError) as exc:
            return err(self._unauthorized("Access token is invalid.", type(exc).__name__))

    @staticmethod
    def _unauthorized(message: str, cause: str) -> DataAccessError:
        return DataAccessError(
            code=ErrorCode.UNAUTHORIZED, message=message, provider=_PROVIDER, cause=cause
        )
