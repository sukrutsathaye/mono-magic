"""Core NestJS-inspired DI container, FastAPI lifespan wiring, config, and health checks."""

from __future__ import annotations

import os
from collections.abc import AsyncGenerator, Awaitable, Callable, Mapping
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from typing import Any, cast

from fastapi import APIRouter, FastAPI, Request
from py_data_access_interfaces import DataAccessError, ErrorCode
from pydantic import BaseModel, ConfigDict

LifecycleHook = Callable[["NestContainer"], Awaitable[None]]
HealthCheckFn = Callable[[], Awaitable[bool]]


@dataclass(frozen=True, slots=True)
class ProviderToken[T]:
    """Typed dependency injection token resolved from :class:`NestContainer`."""

    name: str


class NestContainer:
    """Application-scoped singleton DI container managed by FastAPI ``lifespan``."""

    def __init__(self) -> None:
        self._instances: dict[str, Any] = {}
        self._startup_hooks: list[LifecycleHook] = []
        self._shutdown_hooks: list[LifecycleHook] = []

    def register[T](self, token: ProviderToken[T], instance: T) -> None:
        """Bind ``instance`` to ``token`` in the container."""
        self._instances[token.name] = instance

    def has(self, token: ProviderToken[Any]) -> bool:
        """Return ``True`` if ``token`` has a registered singleton instance."""
        return token.name in self._instances

    def resolve[T](self, token: ProviderToken[T]) -> T:
        """Resolve a registered singleton by ``token``, raising ``KeyError`` if missing."""
        if token.name not in self._instances:
            raise KeyError(f"Provider token '{token.name}' is not registered in NestContainer.")
        return cast(T, self._instances[token.name])

    def on_startup(self, hook: LifecycleHook) -> None:
        """Register an async hook invoked during FastAPI lifespan startup."""
        self._startup_hooks.append(hook)

    def on_shutdown(self, hook: LifecycleHook) -> None:
        """Register an async hook invoked in LIFO order during FastAPI lifespan shutdown."""
        self._shutdown_hooks.append(hook)

    async def startup(self) -> None:
        """Execute all registered startup hooks in registration order."""
        for hook in self._startup_hooks:
            await hook(self)

    async def shutdown(self) -> None:
        """Execute all registered shutdown hooks in reverse (LIFO) order."""
        for hook in reversed(self._shutdown_hooks):
            await hook(self)


def _empty_providers() -> dict[ProviderToken[Any], Any]:
    return {}


def _empty_routers() -> list[APIRouter]:
    return []


def _empty_modules() -> list[NestModule]:
    return []


@dataclass(slots=True)
class NestModule:
    """Declarative NestJS-style module aggregating providers, routers, and lifecycle hooks."""

    name: str
    providers: dict[ProviderToken[Any], Any] = field(default_factory=_empty_providers)
    routers: list[APIRouter] = field(default_factory=_empty_routers)
    imports: list[NestModule] = field(default_factory=_empty_modules)
    on_startup: LifecycleHook | None = None
    on_shutdown: LifecycleHook | None = None
    configure_app: Callable[[FastAPI, NestContainer], None] | None = None


class NestConfigService:
    """Typed configuration store reading defaults, overrides, and process environment."""

    def __init__(
        self,
        defaults: Mapping[str, str] | None = None,
        overrides: Mapping[str, str] | None = None,
    ) -> None:
        self._defaults: dict[str, str] = dict(defaults or {})
        self._overrides: dict[str, str] = dict(overrides or {})

    def get(self, key: str, default: str | None = None) -> str | None:
        """Return config value with precedence: overrides -> env -> defaults -> ``default``."""
        if key in self._overrides:
            return self._overrides[key]
        env_val = os.environ.get(key)
        if env_val is not None:
            return env_val
        if key in self._defaults:
            return self._defaults[key]
        return default

    def get_int(self, key: str, default: int) -> int:
        """Return an integer configuration value or ``default``."""
        raw = self.get(key)
        return int(raw) if raw is not None else default

    def get_bool(self, key: str, default: bool = False) -> bool:
        """Return a boolean configuration value parsed from truthy strings."""
        raw = self.get(key)
        if raw is None:
            return default
        return raw.strip().lower() in {"1", "true", "yes", "on"}


CONFIG_SERVICE_TOKEN: ProviderToken[NestConfigService] = ProviderToken("NEST_CONFIG_SERVICE")


class HealthIndicatorResult(BaseModel):
    """Result payload for an individual readiness/liveness indicator."""

    model_config = ConfigDict(frozen=True)

    status: str
    healthy: bool


class HealthReport(BaseModel):
    """Aggregate health check report returned by ``/health/ready``."""

    model_config = ConfigDict(frozen=True)

    status: str
    indicators: dict[str, HealthIndicatorResult]


class HealthCheckRegistry:
    """Registry of async readiness/liveness indicators exposed via FastAPI routes."""

    def __init__(self) -> None:
        self._checks: dict[str, HealthCheckFn] = {}

    def register(self, name: str, check: HealthCheckFn) -> None:
        """Register an async health indicator callable returning ``True`` when healthy."""
        self._checks[name] = check

    async def check_all(self) -> HealthReport:
        """Execute all registered indicators and return an aggregate :class:`HealthReport`."""
        indicators: dict[str, HealthIndicatorResult] = {}
        all_healthy = True
        for name, check in self._checks.items():
            try:
                ok_result = await check()
            except Exception:
                ok_result = False
            if not ok_result:
                all_healthy = False
            indicators[name] = HealthIndicatorResult(
                status="up" if ok_result else "down",
                healthy=ok_result,
            )
        return HealthReport(status="ok" if all_healthy else "degraded", indicators=indicators)


HEALTH_REGISTRY_TOKEN: ProviderToken[HealthCheckRegistry] = ProviderToken("NEST_HEALTH_REGISTRY")


def map_nest_error(
    exc: Exception | DataAccessError,
    *,
    provider: str = "py-nest",
) -> DataAccessError:
    """Normalize an arbitrary Python exception into a canonical :class:`DataAccessError`."""
    if isinstance(exc, DataAccessError):
        return exc
    if isinstance(exc, KeyError):
        return DataAccessError(
            code=ErrorCode.NOT_FOUND,
            message=str(exc),
            provider=provider,
            retryable=False,
        )
    if isinstance(exc, ValueError):
        return DataAccessError(
            code=ErrorCode.VALIDATION,
            message=str(exc),
            provider=provider,
            retryable=False,
        )
    if isinstance(exc, PermissionError):
        return DataAccessError(
            code=ErrorCode.FORBIDDEN,
            message=str(exc),
            provider=provider,
            retryable=False,
        )
    if isinstance(exc, TimeoutError):
        return DataAccessError(
            code=ErrorCode.TIMEOUT,
            message=str(exc),
            provider=provider,
            retryable=True,
        )
    return DataAccessError(
        code=ErrorCode.INTERNAL,
        message=str(exc) or exc.__class__.__name__,
        provider=provider,
        retryable=False,
    )


def get_container(request: Request) -> NestContainer:
    """FastAPI dependency returning the lifespan-managed :class:`NestContainer`."""
    return cast(NestContainer, request.app.state.nest_container)


def inject[T](token: ProviderToken[T]) -> Callable[[Request], T]:
    """Create a FastAPI ``Depends(...)`` resolver for a registered :class:`ProviderToken`."""

    def _resolver(request: Request) -> T:
        return get_container(request).resolve(token)

    return _resolver


def _flatten_modules(modules: list[NestModule]) -> list[NestModule]:
    ordered: list[NestModule] = []
    seen: set[int] = set()

    def _visit(mod: NestModule) -> None:
        mod_id = id(mod)
        if mod_id in seen:
            return
        seen.add(mod_id)
        for child in mod.imports:
            _visit(child)
        ordered.append(mod)

    for module in modules:
        _visit(module)
    return ordered


def create_nest_app(
    modules: list[NestModule],
    *,
    title: str = "Mono-Magic Nest Service",
    version: str = "0.1.0",
    description: str = "",
    enable_health_routes: bool = True,
) -> FastAPI:
    """Compose ``modules`` into a FastAPI application with ``lifespan`` DI singletons."""
    flat_modules = _flatten_modules(modules)
    container = NestContainer()
    health_registry = HealthCheckRegistry()
    container.register(HEALTH_REGISTRY_TOKEN, health_registry)

    for mod in flat_modules:
        for token, instance in mod.providers.items():
            container.register(token, instance)
        if mod.on_startup is not None:
            container.on_startup(mod.on_startup)
        if mod.on_shutdown is not None:
            container.on_shutdown(mod.on_shutdown)

    @asynccontextmanager
    async def _lifespan(app: FastAPI) -> AsyncGenerator[None]:
        app.state.nest_container = container
        await container.startup()
        try:
            yield
        finally:
            await container.shutdown()

    app = FastAPI(
        title=title,
        version=version,
        description=description,
        lifespan=_lifespan,
    )
    app.state.nest_container = container

    if enable_health_routes:
        health_router = APIRouter(tags=["Health"])

        @health_router.get("/health/live")
        async def _live() -> dict[str, str]:
            return {"status": "ok"}

        @health_router.get("/health/ready", response_model=HealthReport)
        async def _ready() -> HealthReport:
            return await health_registry.check_all()

        app.include_router(health_router)

    for mod in flat_modules:
        for router in mod.routers:
            app.include_router(router)
        if mod.configure_app is not None:
            mod.configure_app(app, container)

    return app


class ConfigModule:
    """NestJS-style configuration module factory."""

    @staticmethod
    def for_root(
        *,
        defaults: Mapping[str, str] | None = None,
        overrides: Mapping[str, str] | None = None,
    ) -> NestModule:
        """Create a :class:`NestModule` registering :class:`NestConfigService`."""
        service = NestConfigService(defaults=defaults, overrides=overrides)
        return NestModule(name="ConfigModule", providers={CONFIG_SERVICE_TOKEN: service})


__all__ = [
    "CONFIG_SERVICE_TOKEN",
    "HEALTH_REGISTRY_TOKEN",
    "ConfigModule",
    "HealthCheckFn",
    "HealthCheckRegistry",
    "HealthIndicatorResult",
    "HealthReport",
    "LifecycleHook",
    "NestConfigService",
    "NestContainer",
    "NestModule",
    "ProviderToken",
    "create_nest_app",
    "get_container",
    "inject",
    "map_nest_error",
]
