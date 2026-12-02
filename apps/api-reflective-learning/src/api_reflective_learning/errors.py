"""Map ``DataAccessError`` results to HTTP responses with a stable ``ErrorOut`` body."""

from __future__ import annotations

from typing import Any, cast

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from py_data_access_interfaces import DataAccessError, Err, ErrorCode, Result

from .wire import ErrorOut

STATUS_BY_CODE: dict[ErrorCode, int] = {
    ErrorCode.VALIDATION: 422,
    ErrorCode.NOT_FOUND: 404,
    ErrorCode.UNAUTHORIZED: 401,
    ErrorCode.FORBIDDEN: 403,
    ErrorCode.CONFLICT: 409,
    ErrorCode.RATE_LIMITED: 429,
    ErrorCode.TIMEOUT: 504,
    ErrorCode.UNAVAILABLE: 503,
    ErrorCode.INTERNAL: 500,
}

ERROR_RESPONSES: dict[int | str, dict[str, object]] = {
    status: {"model": ErrorOut} for status in (401, 403, 404, 422, 503)
}
"""OpenAPI ``responses`` entry shared by every route."""


class ApiError(Exception):
    """Raised inside handlers to return a ``DataAccessError`` as an HTTP error."""

    def __init__(self, error: DataAccessError) -> None:
        """Wrap ``error`` so the error handlers can render it.

        Args:
            error: Data-access error to return to the client.
        """
        super().__init__(error.message)
        self.error = error

    @classmethod
    def of(cls, code: ErrorCode, message: str) -> ApiError:
        """Build an ``ApiError`` from a code and message."""
        return cls(DataAccessError(code=code, message=message, provider="api-reflective-learning"))


def unwrap[TValue](result: Result[TValue, DataAccessError]) -> TValue:
    """Return the ``Ok`` value or raise ``ApiError`` for an ``Err``."""
    if isinstance(result, Err):
        raise ApiError(result.error)
    return result.value


def _body(code: ErrorCode, message: str, retryable: bool) -> dict[str, object]:
    """Build the JSON body of an ``ErrorOut`` response.

    Args:
        code: Wire error code.
        message: Human-readable explanation.
        retryable: Whether the client may retry the same request.

    Returns:
        The camelCase ``ErrorOut`` payload as a plain dict.
    """
    return ErrorOut(code=code.value, message=message, retryable=retryable).model_dump(by_alias=True)


def install_error_handlers(app: FastAPI) -> None:
    """Register handlers so every error uses the ``ErrorOut`` shape."""

    async def on_api_error(_request: Request, exc: Exception) -> JSONResponse:
        """Render an ``ApiError`` with the HTTP status mapped from its code.

        Adds ``WWW-Authenticate: Bearer`` to ``UNAUTHORIZED`` responses.
        """
        assert isinstance(exc, ApiError)
        error = exc.error
        headers = {"WWW-Authenticate": "Bearer"} if error.code == ErrorCode.UNAUTHORIZED else None
        return JSONResponse(
            status_code=STATUS_BY_CODE.get(error.code, 500),
            content=_body(error.code, error.message, error.retryable),
            headers=headers,
        )

    async def on_validation_error(_request: Request, exc: Exception) -> JSONResponse:
        """Render a request validation failure as a ``VALIDATION`` error.

        Only the first issue is reported, prefixed with its location (``body.url``).
        """
        assert isinstance(exc, RequestValidationError)
        issues = cast(list[dict[str, Any]], list(exc.errors()))
        first: dict[str, Any] = issues[0] if issues else {}
        location = ".".join(str(part) for part in cast(tuple[Any, ...], first.get("loc", ())))
        message = f"{location}: {first.get('msg', 'invalid request')}".strip(": ")
        return JSONResponse(status_code=422, content=_body(ErrorCode.VALIDATION, message, False))

    app.add_exception_handler(ApiError, on_api_error)
    app.add_exception_handler(RequestValidationError, on_validation_error)
