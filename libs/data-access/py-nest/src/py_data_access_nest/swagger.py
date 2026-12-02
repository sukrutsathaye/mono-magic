"""Automatic OpenAPI / Swagger + Scalar API Reference module for ``py-nest``."""

from __future__ import annotations

from html import escape
from typing import Any

from fastapi import APIRouter, FastAPI
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, ConfigDict, Field

from .core import NestContainer, NestModule, ProviderToken


class OpenApiConfig(BaseModel):
    """Configuration options for OpenAPI / Swagger and Scalar API documentation."""

    model_config = ConfigDict(frozen=True)

    title: str = "Mono-Magic API"
    version: str = "0.1.0"
    description: str = ""
    openapi_url: str = "/openapi.json"
    scalar_path: str = "/docs/scalar"
    bearer_auth: bool = True
    servers: tuple[str, ...] = Field(default_factory=tuple)


OPENAPI_CONFIG_TOKEN: ProviderToken[OpenApiConfig] = ProviderToken("NEST_OPENAPI_CONFIG")


def create_scalar_reference_html(*, openapi_url: str = "/openapi.json", title: str = "API") -> str:
    """Render a self-contained HTML page mounting the Scalar API Reference viewer."""
    safe_title = escape(title, quote=True)
    safe_url = escape(openapi_url, quote=True)
    return (
        "<!doctype html>\n"
        '<html lang="en">\n'
        "<head>\n"
        '  <meta charset="utf-8" />\n'
        '  <meta name="viewport" content="width=device-width, initial-scale=1" />\n'
        f"  <title>{safe_title} — Scalar API Reference</title>\n"
        "</head>\n"
        "<body>\n"
        f'  <script id="api-reference" data-url="{safe_url}"></script>\n'
        '  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>\n'
        "</body>\n"
        "</html>\n"
    )


def _apply_openapi_metadata(app: FastAPI, config: OpenApiConfig) -> None:
    app.title = config.title
    app.version = config.version
    app.description = config.description
    if config.servers:
        app.servers = [{"url": url} for url in config.servers]

    original_openapi = app.openapi

    def _custom_openapi() -> dict[str, Any]:
        schema = original_openapi()
        if config.bearer_auth:
            components = schema.setdefault("components", {})
            schemes = components.setdefault("securitySchemes", {})
            schemes.setdefault(
                "bearerAuth",
                {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"},
            )
        return schema

    app.openapi = _custom_openapi  # type: ignore[method-assign]


class SwaggerModule:
    """NestJS-style module enabling OpenAPI Bearer metadata and Scalar reference docs."""

    @staticmethod
    def for_root(config: OpenApiConfig | None = None) -> NestModule:
        """Create a :class:`NestModule` mounting Scalar docs and Bearer OpenAPI schema."""
        resolved = config or OpenApiConfig()
        router = APIRouter(tags=["Documentation"])
        html = create_scalar_reference_html(
            openapi_url=resolved.openapi_url,
            title=resolved.title,
        )

        @router.get(resolved.scalar_path, response_class=HTMLResponse, include_in_schema=False)
        async def _scalar_docs() -> HTMLResponse:
            return HTMLResponse(content=html)

        def _configure(app: FastAPI, _container: NestContainer) -> None:
            _apply_openapi_metadata(app, resolved)

        return NestModule(
            name="SwaggerModule",
            providers={OPENAPI_CONFIG_TOKEN: resolved},
            routers=[router],
            configure_app=_configure,
        )


__all__ = [
    "OPENAPI_CONFIG_TOKEN",
    "OpenApiConfig",
    "SwaggerModule",
    "create_scalar_reference_html",
]
