"""Unit, ASGI integration, and contract compliance tests for ``py-data-access-nest``."""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Annotated

import httpx
import pytest
from fastapi import APIRouter, Depends
from py_data_access_interfaces import (
    DataAccessError,
    DataRepository,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    QuerySpec,
    Result,
    SortDirection,
    SortSpec,
    UserClaims,
    err,
    is_err,
    is_ok,
    ok,
)
from py_data_access_interfaces.testing import (
    assert_auth_contract,
    assert_cache_contract,
    assert_distributed_lock_contract,
    assert_repository_contract,
)
from py_data_access_nest import (
    AUTH_PROVIDER_TOKEN,
    CACHE_PROVIDER_TOKEN,
    CONFIG_SERVICE_TOKEN,
    DISTRIBUTED_LOCK_TOKEN,
    HEALTH_REGISTRY_TOKEN,
    TRACER_TOKEN,
    AuthModule,
    ConfigModule,
    DatabaseModule,
    GraphQLModule,
    GraphQLResolverRegistry,
    InMemoryTelemetryTracer,
    NestAuthProvider,
    NestConfigService,
    NestContainer,
    NestModule,
    OpenApiConfig,
    OtelModule,
    ProviderToken,
    RedisModule,
    SqlModelRepository,
    SwaggerModule,
    create_nest_app,
    inject,
    map_nest_error,
    require_jwt_auth,
    sign_hs256_jwt,
    verify_hs256_jwt,
)
from pydantic import BaseModel, ConfigDict


class _ItemRecord(BaseModel):
    model_config = ConfigDict(frozen=True)

    id: str
    name: str
    score: int = 0
    tags: list[str] = []


@dataclass
class _PlainEntity:
    id: str
    label: str


@pytest.mark.asyncio
async def test_core_container_config_health_and_errors(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify DI container resolution, config precedence, health checks, and error mapping."""
    container = NestContainer()
    token: ProviderToken[str] = ProviderToken("GREETING")
    assert not container.has(token)
    with pytest.raises(KeyError):
        container.resolve(token)
    container.register(token, "hello")
    assert container.has(token)
    assert container.resolve(token) == "hello"

    monkeypatch.setenv("NEST_TEST_ENV", "from-env")
    cfg = NestConfigService(
        defaults={"PORT": "8000", "DEBUG": "true", "NEST_TEST_ENV": "from-default"},
        overrides={"PORT": "9000"},
    )
    assert cfg.get("PORT") == "9000"
    assert cfg.get("NEST_TEST_ENV") == "from-env"
    assert cfg.get("MISSING", "fallback") == "fallback"
    assert cfg.get_int("PORT", 3000) == 9000
    assert cfg.get_int("MISSING_INT", 3000) == 3000
    assert cfg.get_bool("DEBUG") is True
    assert cfg.get_bool("MISSING_BOOL", False) is False

    existing = DataAccessError(code=ErrorCode.CONFLICT, message="dup", provider="custom")
    assert map_nest_error(existing) is existing
    assert map_nest_error(KeyError("k")).code == ErrorCode.NOT_FOUND
    assert map_nest_error(ValueError("bad")).code == ErrorCode.VALIDATION
    assert map_nest_error(PermissionError("no")).code == ErrorCode.FORBIDDEN
    assert map_nest_error(TimeoutError("slow")).code == ErrorCode.TIMEOUT
    assert map_nest_error(RuntimeError("boom")).code == ErrorCode.INTERNAL


@pytest.mark.asyncio
async def test_auth_provider_contract_and_jwt_helpers() -> None:
    """Verify NestAuthProvider satisfies assert_auth_contract and HS256 JWT edge cases."""
    provider = NestAuthProvider(jwt_secret="super-secret-key")
    await assert_auth_contract(provider)

    google_res = await provider.sign_in_with_google(code="abc")
    assert is_ok(google_res)
    assert google_res.value.user.email is not None

    bad_signup = await provider.sign_up_with_email("invalid", "12")
    assert is_err(bad_signup)
    assert bad_signup.error.code == ErrorCode.VALIDATION

    expired = sign_hs256_jwt({"sub": "u1"}, "secret", ttl_seconds=-10)
    assert verify_hs256_jwt(expired, "secret") is None
    assert verify_hs256_jwt("not.a.valid.jwt.token", "secret") is None
    valid = sign_hs256_jwt({"sub": "u1"}, "secret", ttl_seconds=60)
    assert verify_hs256_jwt(valid, "wrong-secret") is None
    decoded = verify_hs256_jwt(valid, "secret")
    assert decoded is not None and decoded["sub"] == "u1"


@pytest.mark.asyncio
async def test_redis_module_contract_compliance() -> None:
    """Verify RedisModule providers satisfy cache and distributed lock contracts."""
    mod = RedisModule.for_root(key_prefix="test:cache:", lock_key_prefix="test:lock:")
    cache = mod.providers[CACHE_PROVIDER_TOKEN]
    lock = mod.providers[DISTRIBUTED_LOCK_TOKEN]
    await assert_cache_contract(cache)
    await assert_distributed_lock_contract(lock)


@pytest.mark.asyncio
async def test_sqlmodel_repository_contract_and_filters() -> None:
    """Verify SqlModelRepository satisfies assert_repository_contract and all QuerySpec ops."""
    repo: SqlModelRepository[_ItemRecord, str] = SqlModelRepository(id_getter=lambda r: r.id)

    def _make_item(i: int) -> _ItemRecord:
        return _ItemRecord(id=f"item-{i}", name=f"Item {i}", score=i * 10)

    def _get_item_id(record: _ItemRecord) -> str:
        return record.id

    def _make_patch(_record: _ItemRecord) -> dict[str, object]:
        return {"name": "Updated"}

    await assert_repository_contract(
        repo,
        make_entity=_make_item,
        get_id=_get_item_id,
        make_patch=_make_patch,
        missing_id="does-not-exist",
    )

    filter_repo: SqlModelRepository[_ItemRecord, str] = SqlModelRepository(id_getter=lambda r: r.id)
    await filter_repo.create(_ItemRecord(id="a", name="Alpha", score=10, tags=["go"]))
    await filter_repo.create(_ItemRecord(id="b", name="Beta", score=20, tags=["py"]))
    await filter_repo.create(_ItemRecord(id="c", name="Gamma", score=30, tags=["rs"]))

    spec = QuerySpec(
        filters=[
            FilterSpec(field="score", operator=FilterOperator.GTE, value=10),
            FilterSpec(field="score", operator=FilterOperator.LTE, value=30),
            FilterSpec(field="score", operator=FilterOperator.GT, value=10),
            FilterSpec(field="score", operator=FilterOperator.LT, value=30),
            FilterSpec(field="name", operator=FilterOperator.NEQ, value="Alpha"),
            FilterSpec(field="id", operator=FilterOperator.IN, value=["b", "c"]),
            FilterSpec(field="name", operator=FilterOperator.CONTAINS, value="et"),
        ],
        sorts=[SortSpec(field="score", direction=SortDirection.DESC)],
    )
    res = await filter_repo.find_many(spec)
    assert is_ok(res)
    assert [item.id for item in res.value.items] == ["b"]

    async def _failing_tx(
        tx_repo: DataRepository[_ItemRecord, str],
    ) -> Result[str, DataAccessError]:
        await tx_repo.create(_ItemRecord(id="d", name="Delta", score=40))
        return err(DataAccessError(code=ErrorCode.VALIDATION, message="abort", provider="test"))

    tx_res = await filter_repo.transaction(_failing_tx)
    assert is_err(tx_res)
    missing = await filter_repo.find_by_id("d")
    assert is_ok(missing) and missing.value is None

    plain_repo: SqlModelRepository[_PlainEntity, str] = SqlModelRepository(id_getter=lambda e: e.id)
    await plain_repo.create(_PlainEntity(id="p1", label="old"))
    upd = await plain_repo.update("p1", {"label": "new"})
    assert is_ok(upd) and upd.value.label == "new"


@pytest.mark.asyncio
async def test_full_fastapi_nest_app_asgi_e2e() -> None:
    """Exercise full FastAPI app with lifespan hooks, Swagger/Scalar, GraphQL, Auth, DB, OTel."""
    events: list[str] = []
    gql_registry = GraphQLResolverRegistry()

    @gql_registry.query("ping", return_type="String")
    async def _ping(name: str = "world") -> str:
        return f"pong:{name}"

    @gql_registry.mutation("echo", return_type="String")
    def _echo(text: str = "") -> str:
        return text.upper()

    repo_token: ProviderToken[SqlModelRepository[_ItemRecord, str]] = ProviderToken("ITEMS_REPO")
    items_repo: SqlModelRepository[_ItemRecord, str] = SqlModelRepository(id_getter=lambda r: r.id)

    feature_router = APIRouter(prefix="/api", tags=["Demo"])

    @feature_router.get("/me")
    async def _me(
        claims: Annotated[UserClaims, Depends(require_jwt_auth())],
    ) -> dict[str, object]:
        return {"user_id": claims.user_id, "roles": claims.roles}

    @feature_router.get("/admin")
    async def _admin(
        claims: Annotated[UserClaims, Depends(require_jwt_auth(required_roles=["admin"]))],
    ) -> dict[str, str]:
        return {"admin": claims.user_id}

    @feature_router.get("/config")
    async def _cfg(
        cfg: Annotated[NestConfigService, Depends(inject(CONFIG_SERVICE_TOKEN))],
    ) -> dict[str, str | None]:
        return {"env": cfg.get("APP_ENV")}

    async def _start(c: NestContainer) -> None:
        events.append("startup")
        registry = c.resolve(HEALTH_REGISTRY_TOKEN)

        async def _always_up() -> bool:
            return True

        registry.register("custom", _always_up)

    async def _stop(_c: NestContainer) -> None:
        events.append("shutdown")

    tracer = InMemoryTelemetryTracer(service_name="test-nest-api")
    app = create_nest_app(
        [
            ConfigModule.for_root(defaults={"APP_ENV": "test"}),
            SwaggerModule.for_root(
                OpenApiConfig(title="PyNest Demo", version="1.0.0", servers=("https://api.local",))
            ),
            GraphQLModule.for_root(registry=gql_registry),
            RedisModule.for_root(),
            AuthModule.for_root(jwt_secret="e2e-secret", default_roles=["user"]),
            DatabaseModule.for_feature({repo_token: items_repo}),
            OtelModule.for_root(tracer=tracer),
            NestModule(
                name="FeatureModule",
                routers=[feature_router],
                on_startup=_start,
                on_shutdown=_stop,
            ),
        ]
    )

    container: NestContainer = app.state.nest_container
    async with app.router.lifespan_context(app):
        assert events == ["startup"]
        assert container.resolve(TRACER_TOKEN) is tracer
        auth_provider = container.resolve(AUTH_PROVIDER_TOKEN)
        signup = await auth_provider.sign_up_with_email("ada@mono-magic.dev", "secret123")
        assert is_ok(signup)
        token = signup.value.access_token

        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            live = await client.get("/health/live")
            assert live.status_code == 200
            assert "x-trace-id" in live.headers

            ready = await client.get("/health/ready")
            assert ready.status_code == 200
            assert ready.json()["status"] == "ok"
            assert ready.json()["indicators"]["redis"]["healthy"] is True

            scalar = await client.get("/docs/scalar")
            assert scalar.status_code == 200
            assert "Scalar API Reference" in scalar.text

            openapi = await client.get("/openapi.json")
            assert openapi.status_code == 200
            assert "bearerAuth" in openapi.json()["components"]["securitySchemes"]

            gql_ok = await client.post(
                "/graphql",
                json={"query": "{ ping }", "variables": {"name": "nest"}},
            )
            assert gql_ok.status_code == 200
            assert gql_ok.json()["data"] == {"ping": "pong:nest"}

            gql_mut = await client.post(
                "/graphql",
                json={"query": "mutation { echo }", "variables": {"text": "hi"}},
            )
            assert gql_mut.json()["data"] == {"echo": "HI"}

            gql_err = await client.post("/graphql", json={"query": "{ unknown }"})
            assert gql_err.json()["errors"] is not None

            gql_sdl = await client.get("/graphql/sdl")
            assert "type Query" in gql_sdl.json()["sdl"]
            assert "type Mutation" in gql_sdl.json()["sdl"]

            unauth = await client.get("/api/me")
            assert unauth.status_code == 401

            me = await client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
            assert me.status_code == 200
            assert me.json()["roles"] == ["user"]

            forbidden = await client.get("/api/admin", headers={"Authorization": f"Bearer {token}"})
            assert forbidden.status_code == 403

            cfg_res = await client.get("/api/config")
            assert cfg_res.json() == {"env": "test"}

    assert events == ["startup", "shutdown"]
    assert len(tracer.spans) >= 5
    parsed_span = json.loads(tracer.spans[0].to_json())
    assert parsed_span["service"] == "test-nest-api"
    tracer.clear()
    assert tracer.spans == ()

    async def _commit_tx(
        _tx_repo: DataRepository[_ItemRecord, str],
    ) -> Result[str, DataAccessError]:
        return ok("committed")

    committed = await items_repo.transaction(_commit_tx)
    assert is_ok(committed) and committed.value == "committed"
