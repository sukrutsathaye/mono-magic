"""NestJS-inspired modular Python framework silo over FastAPI + lifespan DI singletons."""

from __future__ import annotations

from .auth import (
    AUTH_PROVIDER_TOKEN,
    AuthModule,
    NestAuthProvider,
    require_jwt_auth,
    sign_hs256_jwt,
    verify_hs256_jwt,
)
from .core import (
    CONFIG_SERVICE_TOKEN,
    HEALTH_REGISTRY_TOKEN,
    ConfigModule,
    HealthCheckRegistry,
    HealthIndicatorResult,
    HealthReport,
    NestConfigService,
    NestContainer,
    NestModule,
    ProviderToken,
    create_nest_app,
    get_container,
    inject,
    map_nest_error,
)
from .db import (
    DatabaseModule,
    InMemorySqlSessionAdapter,
    SqlModelRepository,
    SqlSessionAdapter,
)
from .graphql import (
    GRAPHQL_REGISTRY_TOKEN,
    GraphQLFieldDefinition,
    GraphQLModule,
    GraphQLRequest,
    GraphQLResolverRegistry,
    GraphQLResponse,
)
from .otel import (
    TRACER_TOKEN,
    InMemoryTelemetryTracer,
    OtelModule,
    OtelRequestMiddleware,
    TelemetrySpan,
)
from .redis import (
    CACHE_PROVIDER_TOKEN,
    DISTRIBUTED_LOCK_TOKEN,
    REDIS_CLIENT_TOKEN,
    RedisModule,
)
from .swagger import (
    OPENAPI_CONFIG_TOKEN,
    OpenApiConfig,
    SwaggerModule,
    create_scalar_reference_html,
)

__all__ = [
    "AUTH_PROVIDER_TOKEN",
    "CACHE_PROVIDER_TOKEN",
    "CONFIG_SERVICE_TOKEN",
    "DISTRIBUTED_LOCK_TOKEN",
    "GRAPHQL_REGISTRY_TOKEN",
    "HEALTH_REGISTRY_TOKEN",
    "OPENAPI_CONFIG_TOKEN",
    "REDIS_CLIENT_TOKEN",
    "TRACER_TOKEN",
    "AuthModule",
    "ConfigModule",
    "DatabaseModule",
    "GraphQLFieldDefinition",
    "GraphQLModule",
    "GraphQLRequest",
    "GraphQLResolverRegistry",
    "GraphQLResponse",
    "HealthCheckRegistry",
    "HealthIndicatorResult",
    "HealthReport",
    "InMemorySqlSessionAdapter",
    "InMemoryTelemetryTracer",
    "NestAuthProvider",
    "NestConfigService",
    "NestContainer",
    "NestModule",
    "OpenApiConfig",
    "OtelModule",
    "OtelRequestMiddleware",
    "ProviderToken",
    "RedisModule",
    "SqlModelRepository",
    "SqlSessionAdapter",
    "SwaggerModule",
    "TelemetrySpan",
    "create_nest_app",
    "create_scalar_reference_html",
    "get_container",
    "inject",
    "map_nest_error",
    "require_jwt_auth",
    "sign_hs256_jwt",
    "verify_hs256_jwt",
]
