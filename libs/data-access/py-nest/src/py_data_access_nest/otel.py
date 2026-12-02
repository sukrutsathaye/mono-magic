"""Structured OpenTelemetry-compatible tracing and FastAPI middleware for ``py-nest``."""

from __future__ import annotations

import json
import time
import uuid
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any

from fastapi import FastAPI, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

from .core import NestContainer, NestModule, ProviderToken


def _empty_attrs() -> dict[str, Any]:
    return {}


@dataclass(slots=True)
class TelemetrySpan:
    """In-memory representation of a recorded OpenTelemetry-compatible span."""

    name: str
    trace_id: str
    span_id: str
    service_name: str
    start_time_ns: int
    end_time_ns: int | None = None
    status: str = "OK"
    attributes: dict[str, Any] = field(default_factory=_empty_attrs)

    @property
    def duration_ms(self) -> float:
        """Return span duration in milliseconds (0.0 if unfinished)."""
        if self.end_time_ns is None:
            return 0.0
        return (self.end_time_ns - self.start_time_ns) / 1_000_000.0

    def to_json(self) -> str:
        """Serialize the span to a structured JSON log record."""
        return json.dumps(
            {
                "service": self.service_name,
                "span": self.name,
                "trace_id": self.trace_id,
                "span_id": self.span_id,
                "status": self.status,
                "duration_ms": round(self.duration_ms, 3),
                "attributes": self.attributes,
            },
            sort_keys=True,
        )


class InMemoryTelemetryTracer:
    """Deterministic OpenTelemetry-compatible tracer collecting structured spans."""

    def __init__(self, service_name: str = "py-nest-service") -> None:
        self.service_name = service_name
        self._spans: list[TelemetrySpan] = []

    @property
    def spans(self) -> tuple[TelemetrySpan, ...]:
        """Return an immutable snapshot of all recorded spans."""
        return tuple(self._spans)

    def start_span(
        self,
        name: str,
        *,
        trace_id: str | None = None,
        attributes: dict[str, Any] | None = None,
    ) -> TelemetrySpan:
        """Create and record a new :class:`TelemetrySpan`."""
        span = TelemetrySpan(
            name=name,
            trace_id=trace_id or uuid.uuid4().hex,
            span_id=uuid.uuid4().hex[:16],
            service_name=self.service_name,
            start_time_ns=time.time_ns(),
            attributes=dict(attributes or {}),
        )
        self._spans.append(span)
        return span

    def finish_span(
        self,
        span: TelemetrySpan,
        *,
        status: str = "OK",
        attributes: dict[str, Any] | None = None,
    ) -> TelemetrySpan:
        """Finalize ``span`` with end timestamp, status, and optional extra attributes."""
        span.end_time_ns = time.time_ns()
        span.status = status
        if attributes:
            span.attributes.update(attributes)
        return span

    def clear(self) -> None:
        """Clear all recorded spans."""
        self._spans.clear()


TRACER_TOKEN: ProviderToken[InMemoryTelemetryTracer] = ProviderToken("NEST_OTEL_TRACER")


class OtelRequestMiddleware(BaseHTTPMiddleware):
    """FastAPI ASGI middleware recording request spans and propagating ``X-Trace-Id``."""

    def __init__(self, app: Any, *, tracer: InMemoryTelemetryTracer) -> None:
        super().__init__(app)
        self._tracer = tracer

    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        """Record a span around each HTTP request and inject ``X-Trace-Id``."""
        incoming_trace = request.headers.get("x-trace-id")
        span = self._tracer.start_span(
            f"{request.method} {request.url.path}",
            trace_id=incoming_trace,
            attributes={"http.method": request.method, "http.target": request.url.path},
        )
        try:
            response = await call_next(request)
        except Exception as exc:
            self._tracer.finish_span(
                span,
                status="ERROR",
                attributes={"error.type": exc.__class__.__name__},
            )
            raise
        self._tracer.finish_span(
            span,
            status="ERROR" if response.status_code >= 500 else "OK",
            attributes={"http.status_code": response.status_code},
        )
        response.headers["x-trace-id"] = span.trace_id
        return response


class OtelModule:
    """NestJS-style telemetry module attaching structured tracing middleware."""

    @staticmethod
    def for_root(
        *,
        service_name: str = "py-nest-service",
        tracer: InMemoryTelemetryTracer | None = None,
    ) -> NestModule:
        """Create a :class:`NestModule` providing :class:`InMemoryTelemetryTracer`."""
        resolved = tracer or InMemoryTelemetryTracer(service_name=service_name)

        def _configure(app: FastAPI, _container: NestContainer) -> None:
            app.add_middleware(OtelRequestMiddleware, tracer=resolved)

        return NestModule(
            name="OtelModule",
            providers={TRACER_TOKEN: resolved},
            configure_app=_configure,
        )


__all__ = [
    "TRACER_TOKEN",
    "InMemoryTelemetryTracer",
    "OtelModule",
    "OtelRequestMiddleware",
    "TelemetrySpan",
]
