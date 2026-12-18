"""Bearer-token authentication and role checks as FastAPI dependencies."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Annotated, Protocol

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from py_data_access_interfaces import DataAccessError, ErrorCode, Result, UserClaims

from .errors import ApiError, unwrap

STUDENT = "student"
TEACHER = "teacher"
ADMIN = "admin"


class TokenVerifier(Protocol):
    """Anything that turns a bearer token into ``UserClaims`` (``SupabaseJwtVerifier``)."""

    async def verify_token(self, token: str) -> Result[UserClaims, DataAccessError]:
        """Verify a bearer token and return the caller's claims.

        Args:
            token: Raw Supabase Auth access token, without the ``Bearer`` prefix.

        Returns:
            ``Ok`` with the verified ``UserClaims``, or ``Err`` with an ``UNAUTHORIZED``
            ``DataAccessError`` when the token is missing, expired or forged.
        """
        ...


_bearer = HTTPBearer(auto_error=False, description="Supabase Auth access token.")


async def current_user(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> UserClaims:
    """Verify the ``Authorization: Bearer`` token and return its claims."""
    if credentials is None:
        raise ApiError.of(ErrorCode.UNAUTHORIZED, "Missing bearer token.")
    verifier: TokenVerifier = request.app.state.services.verifier
    return unwrap(await verifier.verify_token(credentials.credentials))


CurrentUser = Annotated[UserClaims, Depends(current_user)]


def require_role(*allowed: str) -> Callable[[UserClaims], Awaitable[UserClaims]]:
    """Dependency factory that rejects users holding none of ``allowed``."""

    async def check(user: CurrentUser) -> UserClaims:
        """Return ``user`` when they hold at least one allowed role.

        Args:
            user: Verified caller injected by ``current_user``.

        Returns:
            The same ``UserClaims``, so routes can depend on it directly.

        Raises:
            ApiError: ``FORBIDDEN`` when none of the user's roles is in ``allowed``.
        """
        if not set(user.roles) & set(allowed):
            raise ApiError.of(ErrorCode.FORBIDDEN, f"Requires one of: {', '.join(allowed)}.")
        return user

    return check


TeacherUser = Annotated[UserClaims, Depends(require_role(TEACHER, ADMIN))]
