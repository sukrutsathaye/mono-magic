"""Strawberry-compatible modular GraphQL registry and FastAPI router for ``py-nest``."""

from __future__ import annotations

import inspect
import re
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

from .core import NestModule, ProviderToken

ResolverFn = Callable[..., Any | Awaitable[Any]]


@dataclass(frozen=True, slots=True)
class GraphQLFieldDefinition:
    """Metadata describing a registered GraphQL query or mutation resolver."""

    name: str
    operation: str
    return_type: str
    resolver: ResolverFn


class GraphQLRequest(BaseModel):
    """Standard GraphQL HTTP POST request payload."""

    model_config = ConfigDict(frozen=True)

    query: str = Field(min_length=1)
    variables: dict[str, Any] = Field(default_factory=dict)
    operation_name: str | None = Field(default=None, alias="operationName")


class GraphQLResponse(BaseModel):
    """Standard GraphQL HTTP response envelope."""

    model_config = ConfigDict(frozen=True)

    data: dict[str, Any] | None = None
    errors: list[dict[str, str]] | None = None


_OPERATION_RE = re.compile(r"^\s*(?:(query|mutation)\s*(?:\w+\s*)?)?\{\s*(\w+)")


class GraphQLResolverRegistry:
    """Modular registry for GraphQL query/mutation resolvers and SDL generation."""

    def __init__(self) -> None:
        self._queries: dict[str, GraphQLFieldDefinition] = {}
        self._mutations: dict[str, GraphQLFieldDefinition] = {}

    def query(
        self,
        name: str,
        *,
        return_type: str = "String",
    ) -> Callable[[ResolverFn], ResolverFn]:
        """Decorator registering a GraphQL query field resolver."""

        def _decorator(fn: ResolverFn) -> ResolverFn:
            self._queries[name] = GraphQLFieldDefinition(
                name=name,
                operation="query",
                return_type=return_type,
                resolver=fn,
            )
            return fn

        return _decorator

    def mutation(
        self,
        name: str,
        *,
        return_type: str = "String",
    ) -> Callable[[ResolverFn], ResolverFn]:
        """Decorator registering a GraphQL mutation field resolver."""

        def _decorator(fn: ResolverFn) -> ResolverFn:
            self._mutations[name] = GraphQLFieldDefinition(
                name=name,
                operation="mutation",
                return_type=return_type,
                resolver=fn,
            )
            return fn

        return _decorator

    def build_sdl(self) -> str:
        """Render a valid GraphQL Schema Definition Language (SDL) document."""
        blocks: list[str] = []
        if self._queries:
            lines = [f"  {f.name}: {f.return_type}" for f in self._queries.values()]
            blocks.append("type Query {\n" + "\n".join(lines) + "\n}")
        if self._mutations:
            lines = [f"  {f.name}: {f.return_type}" for f in self._mutations.values()]
            blocks.append("type Mutation {\n" + "\n".join(lines) + "\n}")
        return "\n\n".join(blocks)

    async def execute(
        self,
        query: str,
        *,
        variables: dict[str, Any] | None = None,
    ) -> GraphQLResponse:
        """Execute a single-root GraphQL query or mutation against registered resolvers."""
        match = _OPERATION_RE.match(query)
        if not match:
            return GraphQLResponse(errors=[{"message": "Invalid GraphQL query syntax."}])
        op = match.group(1) or "query"
        field_name = match.group(2)
        table = self._mutations if op == "mutation" else self._queries
        definition = table.get(field_name)
        if definition is None:
            return GraphQLResponse(
                errors=[{"message": f"Unknown {op} field '{field_name}'."}],
            )
        try:
            kwargs = variables or {}
            sig = inspect.signature(definition.resolver)
            accepted = {k: v for k, v in kwargs.items() if k in sig.parameters}
            result = definition.resolver(**accepted)
            if inspect.isawaitable(result):
                result = await result
            return GraphQLResponse(data={field_name: result})
        except Exception as exc:
            return GraphQLResponse(errors=[{"message": str(exc)}])


GRAPHQL_REGISTRY_TOKEN: ProviderToken[GraphQLResolverRegistry] = ProviderToken(
    "NEST_GRAPHQL_REGISTRY"
)


class GraphQLModule:
    """NestJS-style module exposing a Strawberry-compatible ``/graphql`` endpoint."""

    @staticmethod
    def for_root(
        *,
        registry: GraphQLResolverRegistry | None = None,
        path: str = "/graphql",
    ) -> NestModule:
        """Create a :class:`NestModule` mounting ``POST <path>`` and ``GET <path>/sdl``."""
        resolved = registry or GraphQLResolverRegistry()
        router = APIRouter(tags=["GraphQL"])

        @router.post(path, response_model=GraphQLResponse)
        async def _graphql_endpoint(payload: GraphQLRequest) -> GraphQLResponse:
            return await resolved.execute(payload.query, variables=payload.variables)

        @router.get(f"{path}/sdl")
        async def _graphql_sdl() -> dict[str, str]:
            return {"sdl": resolved.build_sdl()}

        return NestModule(
            name="GraphQLModule",
            providers={GRAPHQL_REGISTRY_TOKEN: resolved},
            routers=[router],
        )


__all__ = [
    "GRAPHQL_REGISTRY_TOKEN",
    "GraphQLFieldDefinition",
    "GraphQLModule",
    "GraphQLRequest",
    "GraphQLResolverRegistry",
    "GraphQLResponse",
    "ResolverFn",
]
