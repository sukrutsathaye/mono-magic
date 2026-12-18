"""HS256 JWT authentication provider, FastAPI RBAC guard, and AuthModule for ``py-nest``."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import time
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any, cast

from fastapi import HTTPException, Request
from py_data_access_interfaces import (
    AuthSession,
    BaseSocialAuthProvider,
    DataAccessError,
    Err,
    ErrorCode,
    OAuthProvider,
    Result,
    UserClaims,
    err,
    ok,
)

from .core import NestModule, ProviderToken, get_container


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def sign_hs256_jwt(payload: dict[str, Any], secret: str, *, ttl_seconds: int = 3600) -> str:
    """Sign a JSON payload as an HS256 JWT with ``iat`` and ``exp`` claims."""
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    body = {**payload, "iat": now, "exp": now + ttl_seconds}
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    body_b64 = _b64url_encode(json.dumps(body, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{body_b64}".encode("ascii")
    sig = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{body_b64}.{_b64url_encode(sig)}"


def verify_hs256_jwt(token: str, secret: str) -> dict[str, Any] | None:
    """Verify an HS256 JWT signature and expiry, returning decoded claims or ``None``."""
    parts = token.split(".")
    if len(parts) != 3:
        return None
    header_b64, body_b64, sig_b64 = parts
    try:
        signing_input = f"{header_b64}.{body_b64}".encode("ascii")
        expected_sig = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, actual_sig):
            return None
        payload = json.loads(_b64url_decode(body_b64).decode("utf-8"))
    except Exception:
        return None
    if not isinstance(payload, dict):
        return None
    typed_payload = cast(dict[str, Any], payload)
    exp = typed_payload.get("exp")
    if isinstance(exp, (int, float)) and int(time.time()) > int(exp):
        return None
    return typed_payload


@dataclass(slots=True)
class _StoredUser:
    user_id: str
    email: str
    password_hash: str
    display_name: str | None
    roles: list[str]


def _hash_password(password: str, salt: str) -> str:
    return hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
    ).hex()


class NestAuthProvider(BaseSocialAuthProvider):
    """HS256 JWT & OAuth authentication provider implementing ``BaseSocialAuthProvider``."""

    def __init__(
        self,
        *,
        jwt_secret: str,
        access_ttl_seconds: int = 3600,
        default_roles: list[str] | None = None,
    ) -> None:
        self._jwt_secret = jwt_secret
        self._access_ttl_seconds = access_ttl_seconds
        self._default_roles = list(default_roles or ["user"])
        self._users_by_email: dict[str, _StoredUser] = {}
        self._sessions_by_access: dict[str, AuthSession] = {}
        self._sessions_by_refresh: dict[str, AuthSession] = {}
        self._revoked_tokens: set[str] = set()
        self._current_access_token: str | None = None

    def _issue_session(self, user: _StoredUser) -> AuthSession:
        claims = UserClaims(
            user_id=user.user_id,
            email=user.email,
            email_verified=True,
            display_name=user.display_name,
            roles=list(user.roles),
        )
        access_token = sign_hs256_jwt(
            {
                "sub": claims.user_id,
                "email": claims.email,
                "display_name": claims.display_name,
                "roles": claims.roles,
                "jti": secrets.token_hex(8),
            },
            self._jwt_secret,
            ttl_seconds=self._access_ttl_seconds,
        )
        refresh_token = f"rt_{secrets.token_urlsafe(24)}"
        session = AuthSession(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="Bearer",
            expires_at=datetime.now(tz=UTC) + timedelta(seconds=self._access_ttl_seconds),
            user=claims,
        )
        self._sessions_by_access[access_token] = session
        self._sessions_by_refresh[refresh_token] = session
        self._current_access_token = access_token
        return session

    async def sign_up_with_email(
        self,
        email: str,
        password: str,
        *,
        display_name: str | None = None,
    ) -> Result[AuthSession, DataAccessError]:
        """Register a new user account and return a freshly signed :class:`AuthSession`."""
        normalized = email.strip().lower()
        if not normalized or "@" not in normalized or len(password) < 4:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="Valid email and password (min 4 chars) are required.",
                    provider="py-nest",
                )
            )
        if normalized in self._users_by_email:
            return err(
                DataAccessError(
                    code=ErrorCode.CONFLICT,
                    message=f"User '{normalized}' already exists.",
                    provider="py-nest",
                )
            )
        user_id = f"usr_{secrets.token_hex(8)}"
        stored = _StoredUser(
            user_id=user_id,
            email=normalized,
            password_hash=_hash_password(password, user_id),
            display_name=display_name,
            roles=list(self._default_roles),
        )
        self._users_by_email[normalized] = stored
        return ok(self._issue_session(stored))

    async def sign_in_with_email(
        self,
        email: str,
        password: str,
    ) -> Result[AuthSession, DataAccessError]:
        """Authenticate an existing user with email and password credentials."""
        normalized = email.strip().lower()
        stored = self._users_by_email.get(normalized)
        if stored is None or not hmac.compare_digest(
            stored.password_hash,
            _hash_password(password, stored.user_id),
        ):
            return err(
                DataAccessError(
                    code=ErrorCode.UNAUTHORIZED,
                    message="Invalid email or password.",
                    provider="py-nest",
                )
            )
        return ok(self._issue_session(stored))

    async def sign_in_with_oauth(
        self,
        provider: OAuthProvider,
        *,
        redirect_uri: str | None = None,
        code: str | None = None,
    ) -> Result[AuthSession, DataAccessError]:
        """Authenticate or provision a federated OAuth user session."""
        email = f"{provider.value}_{code or 'user'}@oauth.mono-magic.local"
        stored = self._users_by_email.get(email)
        if stored is None:
            user_id = f"oauth_{provider.value}_{secrets.token_hex(6)}"
            stored = _StoredUser(
                user_id=user_id,
                email=email,
                password_hash="",
                display_name=f"{provider.value.title()} User",
                roles=list(self._default_roles),
            )
            self._users_by_email[email] = stored
        return ok(self._issue_session(stored))

    async def sign_out(
        self,
        access_token: str | None = None,
    ) -> Result[None, DataAccessError]:
        """Revoke ``access_token`` (or the active session token) and clear session state."""
        token = access_token or self._current_access_token
        if token is not None:
            self._revoked_tokens.add(token)
            session = self._sessions_by_access.pop(token, None)
            if session is not None and session.refresh_token is not None:
                self._sessions_by_refresh.pop(session.refresh_token, None)
            if self._current_access_token == token:
                self._current_access_token = None
        return ok(None)

    async def get_current_session(
        self,
        access_token: str | None = None,
    ) -> Result[AuthSession | None, DataAccessError]:
        """Return the active :class:`AuthSession` if valid, otherwise ``Ok(None)``."""
        token = access_token or self._current_access_token
        if token is None or token in self._revoked_tokens:
            return ok(None)
        if verify_hs256_jwt(token, self._jwt_secret) is None:
            return ok(None)
        return ok(self._sessions_by_access.get(token))

    async def refresh_token(
        self,
        refresh_token: str,
    ) -> Result[AuthSession, DataAccessError]:
        """Rotate a valid refresh token for a renewed :class:`AuthSession`."""
        existing = self._sessions_by_refresh.pop(refresh_token, None)
        if existing is None:
            return err(
                DataAccessError(
                    code=ErrorCode.UNAUTHORIZED,
                    message="Invalid or expired refresh token.",
                    provider="py-nest",
                )
            )
        email = existing.user.email or ""
        stored = self._users_by_email.get(email)
        if stored is None:
            stored = _StoredUser(
                user_id=existing.user.user_id,
                email=email,
                password_hash="",
                display_name=existing.user.display_name,
                roles=list(existing.user.roles),
            )
        return ok(self._issue_session(stored))

    async def verify_token(
        self,
        token: str,
    ) -> Result[UserClaims, DataAccessError]:
        """Validate an HS256 access token and return normalized :class:`UserClaims`."""
        if not token or token in self._revoked_tokens:
            return err(
                DataAccessError(
                    code=ErrorCode.UNAUTHORIZED,
                    message="Token is missing or revoked.",
                    provider="py-nest",
                )
            )
        payload = verify_hs256_jwt(token, self._jwt_secret)
        if payload is None or not isinstance(payload.get("sub"), str):
            return err(
                DataAccessError(
                    code=ErrorCode.UNAUTHORIZED,
                    message="Invalid or expired access token.",
                    provider="py-nest",
                )
            )
        raw_roles = payload.get("roles", [])
        roles = [str(r) for r in cast(list[Any], raw_roles)] if isinstance(raw_roles, list) else []
        return ok(
            UserClaims(
                user_id=str(payload["sub"]),
                email=str(payload["email"]) if payload.get("email") is not None else None,
                email_verified=True,
                display_name=(
                    str(payload["display_name"])
                    if payload.get("display_name") is not None
                    else None
                ),
                roles=roles,
            )
        )


AUTH_PROVIDER_TOKEN: ProviderToken[NestAuthProvider] = ProviderToken("NEST_AUTH_PROVIDER")


def require_jwt_auth(
    *,
    required_roles: list[str] | None = None,
) -> Callable[[Request], Any]:
    """FastAPI ``Depends`` guard verifying Bearer HS256 JWTs and optional RBAC roles."""
    needed = set(required_roles or [])

    async def _guard(request: Request) -> UserClaims:
        auth_header = request.headers.get("authorization", "")
        if not auth_header.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Missing Bearer authorization header.")
        token = auth_header[7:].strip()
        provider = get_container(request).resolve(AUTH_PROVIDER_TOKEN)
        result = await provider.verify_token(token)
        if isinstance(result, Err):
            raise HTTPException(status_code=401, detail=result.error.message)
        claims = result.value
        if needed and not needed.issubset(set(claims.roles)):
            raise HTTPException(status_code=403, detail="Insufficient role permissions.")
        return claims

    return _guard


class AuthModule:
    """NestJS-style authentication module registering :class:`NestAuthProvider`."""

    @staticmethod
    def for_root(
        *,
        jwt_secret: str,
        access_ttl_seconds: int = 3600,
        default_roles: list[str] | None = None,
    ) -> NestModule:
        """Create a :class:`NestModule` providing :class:`NestAuthProvider`."""
        provider = NestAuthProvider(
            jwt_secret=jwt_secret,
            access_ttl_seconds=access_ttl_seconds,
            default_roles=default_roles,
        )
        return NestModule(
            name="AuthModule",
            providers={AUTH_PROVIDER_TOKEN: provider},
        )


__all__ = [
    "AUTH_PROVIDER_TOKEN",
    "AuthModule",
    "NestAuthProvider",
    "require_jwt_auth",
    "sign_hs256_jwt",
    "verify_hs256_jwt",
]
