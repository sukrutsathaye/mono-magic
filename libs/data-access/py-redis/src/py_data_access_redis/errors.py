"""Redis/Valkey exception translation into canonical ``DataAccessError`` envelopes."""

from __future__ import annotations

from py_data_access_interfaces import DataAccessError, ErrorCode


def map_redis_error(
    exc: Exception,
    context: str,
    *,
    provider: str = "redis",
) -> DataAccessError:
    """Translate a Redis/Valkey exception into a canonical ``DataAccessError``."""
    raw_message = str(exc)
    lower = raw_message.lower()

    code = ErrorCode.INTERNAL
    retryable = False

    if "timeout" in lower or "etimedout" in lower:
        code = ErrorCode.TIMEOUT
        retryable = True
    elif any(
        token in lower
        for token in (
            "connection refused",
            "econnrefused",
            "connection closed",
            "loading",
            "clusterdown",
            "unavailable",
        )
    ):
        code = ErrorCode.UNAVAILABLE
        retryable = True
    elif any(token in lower for token in ("noauth", "wrongpass", "auth")):
        code = ErrorCode.UNAUTHORIZED
    elif "noperm" in lower or "forbidden" in lower:
        code = ErrorCode.FORBIDDEN
    elif any(token in lower for token in ("invalid", "syntax", "wrongtype")):
        code = ErrorCode.VALIDATION

    return DataAccessError(
        code=code,
        message=f"{context}: {raw_message}",
        retryable=retryable,
        provider=provider,
        cause=repr(exc),
    )
