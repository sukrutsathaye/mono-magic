"""Reusable pytest contract compliance assertions for data-access providers."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from ..auth import AuthProvider, OAuthProvider
from ..caching import CacheProvider, DistributedLock
from ..common import DataAccessError, Err, ErrorCode, Ok, QuerySpec, Result, err, is_err, is_ok, ok
from ..payments import Money, PaymentProvider, PaymentStatus
from ..proto import (
    auth_session_from_proto,
    auth_session_to_proto,
    cache_entry_from_proto,
    cache_entry_to_proto,
    cache_stats_from_proto,
    cache_stats_to_proto,
    data_access_error_from_proto,
    data_access_error_to_proto,
    lock_lease_from_proto,
    lock_lease_to_proto,
    payment_intent_from_proto,
    payment_intent_to_proto,
    presence_state_from_proto,
    presence_state_to_proto,
    query_spec_from_proto,
    query_spec_to_proto,
    realtime_envelope_from_proto,
    realtime_envelope_to_proto,
    roundtrip_proto_bytes,
    signed_url_response_from_proto,
    signed_url_response_to_proto,
    storage_object_meta_from_proto,
    storage_object_meta_to_proto,
    user_claims_from_proto,
    user_claims_to_proto,
)
from ..realtime import RealtimeEnvelope, RealtimeProvider
from ..repository import DataRepository
from ..storage import StorageProvider


def _unwrap_ok[TVal](result: Result[TVal, DataAccessError], context: str) -> TVal:
    assert is_ok(result), f"Expected Ok for {context}, got Err: {result}"
    return result.value


def _unwrap_err(
    result: Result[Any, DataAccessError],
    expected_code: ErrorCode,
    context: str,
) -> DataAccessError:
    assert is_err(result), f"Expected Err({expected_code}) for {context}, got Ok: {result}"
    assert result.error.code == expected_code, (
        f"Expected {expected_code} for {context}, got {result.error.code}: {result.error.message}"
    )
    rt_err = data_access_error_from_proto(
        roundtrip_proto_bytes(data_access_error_to_proto(result.error))
    )
    assert rt_err.code == result.error.code
    assert rt_err.message == result.error.message
    assert rt_err.retryable == result.error.retryable
    return result.error


async def assert_repository_contract[TEntity, TId](
    repo_or_factory: DataRepository[TEntity, TId] | Callable[[], DataRepository[TEntity, TId]],
    *,
    make_entity: Callable[[int], TEntity],
    get_id: Callable[[TEntity], TId],
    make_patch: Callable[[TEntity], dict[str, Any]],
    missing_id: TId,
    verify_patched: Callable[[TEntity], bool] | None = None,
) -> None:
    """Verify Liskov Substitution for any ``DataRepository`` implementation.

    Exercises missing reads, create, duplicate-create ``CONFLICT``, partial update,
    missing-update ``NOT_FOUND``, paginated ``find_many``, delete, missing-delete
    ``NOT_FOUND``, and atomic transaction commit + rollback semantics.
    """
    repo = repo_or_factory() if callable(repo_or_factory) else repo_or_factory
    assert isinstance(repo, DataRepository), "Repository must satisfy DataRepository protocol."

    # 1. Reading a missing ID returns Ok(None)
    missing = _unwrap_ok(await repo.find_by_id(missing_id), "find_by_id(missing)")
    assert missing is None

    # 2. Create and retrieve
    entity_1 = make_entity(1)
    id_1 = get_id(entity_1)
    created = _unwrap_ok(await repo.create(entity_1), "create(entity_1)")
    assert get_id(created) == id_1

    found = _unwrap_ok(await repo.find_by_id(id_1), "find_by_id(entity_1)")
    assert found is not None
    assert get_id(found) == id_1

    # 3. Duplicate create fails with CONFLICT
    _unwrap_err(await repo.create(entity_1), ErrorCode.CONFLICT, "duplicate create")

    # 4. Update existing and reject missing
    updated = _unwrap_ok(await repo.update(id_1, make_patch(entity_1)), "update(entity_1)")
    assert get_id(updated) == id_1
    if verify_patched is not None:
        assert verify_patched(updated), "Patched entity failed verify_patched predicate."

    _unwrap_err(
        await repo.update(missing_id, make_patch(entity_1)),
        ErrorCode.NOT_FOUND,
        "update(missing_id)",
    )

    # 5. Pagination via find_many
    entity_2 = make_entity(2)
    entity_3 = make_entity(3)
    _unwrap_ok(await repo.create(entity_2), "create(entity_2)")
    _unwrap_ok(await repo.create(entity_3), "create(entity_3)")

    query_1 = QuerySpec(limit=2, offset=0)
    rt_query_1 = query_spec_from_proto(roundtrip_proto_bytes(query_spec_to_proto(query_1)))
    assert rt_query_1 == query_1

    page_1 = _unwrap_ok(
        await repo.find_many(query_1),
        "find_many(limit=2, offset=0)",
    )
    assert len(page_1.items) == 2
    assert page_1.total >= 3
    assert page_1.has_more is True

    page_2 = _unwrap_ok(
        await repo.find_many(QuerySpec(limit=2, offset=2)),
        "find_many(limit=2, offset=2)",
    )
    assert len(page_2.items) >= 1

    # 6. Delete existing and reject missing
    _unwrap_ok(await repo.delete(id_1), "delete(entity_1)")
    after_delete = _unwrap_ok(await repo.find_by_id(id_1), "find_by_id after delete")
    assert after_delete is None
    _unwrap_err(await repo.delete(missing_id), ErrorCode.NOT_FOUND, "delete(missing_id)")

    # 7. Transaction commit persists writes
    entity_4 = make_entity(4)
    id_4 = get_id(entity_4)

    async def _commit_tx(tx_repo: DataRepository[TEntity, TId]) -> Result[TId, DataAccessError]:
        tx_res = await tx_repo.create(entity_4)
        if isinstance(tx_res, Err):
            return tx_res
        return ok(get_id(tx_res.value))

    tx_id = _unwrap_ok(await repo.transaction(_commit_tx), "transaction commit")
    assert tx_id == id_4
    committed = _unwrap_ok(await repo.find_by_id(id_4), "find_by_id after tx commit")
    assert committed is not None

    # 8. Transaction rollback reverts writes on Err
    entity_5 = make_entity(5)
    id_5 = get_id(entity_5)

    async def _rollback_tx(tx_repo: DataRepository[TEntity, TId]) -> Result[None, DataAccessError]:
        tx_res = await tx_repo.create(entity_5)
        if isinstance(tx_res, Err):
            return tx_res
        return err(DataAccessError(code=ErrorCode.VALIDATION, message="intentional rollback"))

    _unwrap_err(await repo.transaction(_rollback_tx), ErrorCode.VALIDATION, "transaction rollback")
    rolled_back = _unwrap_ok(await repo.find_by_id(id_5), "find_by_id after tx rollback")
    assert rolled_back is None


async def assert_auth_contract(
    provider: AuthProvider,
    *,
    email: str = "contract-user@example.com",
    password: str = "StrongPass!123",
    oauth_provider: OAuthProvider = OAuthProvider.GOOGLE,
) -> None:
    """Verify Liskov Substitution for any ``AuthProvider`` implementation.

    Exercises email sign-up, duplicate sign-up ``CONFLICT``, bad-password
    ``UNAUTHORIZED``, email sign-in, token verification, session lookup,
    refresh token lifecycle, OAuth sign-in, and sign-out invalidation.
    """
    assert isinstance(provider, AuthProvider), "Provider must satisfy AuthProvider protocol."

    # 1. Sign up
    signup_session = _unwrap_ok(
        await provider.sign_up_with_email(email, password, display_name="Contract User"),
        "sign_up_with_email",
    )
    assert signup_session.access_token
    assert signup_session.user.email == email

    # 2. Duplicate sign up returns CONFLICT
    _unwrap_err(
        await provider.sign_up_with_email(email, password),
        ErrorCode.CONFLICT,
        "duplicate sign_up_with_email",
    )

    # 3. Wrong password returns UNAUTHORIZED
    _unwrap_err(
        await provider.sign_in_with_email(email, "incorrect-password-xyz"),
        ErrorCode.UNAUTHORIZED,
        "sign_in_with_email wrong password",
    )

    # 4. Valid sign in
    session = _unwrap_ok(
        await provider.sign_in_with_email(email, password),
        "sign_in_with_email",
    )
    assert session.user.email == email
    rt_session = auth_session_from_proto(roundtrip_proto_bytes(auth_session_to_proto(session)))
    assert rt_session.access_token == session.access_token
    assert rt_session.user.user_id == session.user.user_id

    # 5. Verify valid & invalid tokens
    claims = _unwrap_ok(await provider.verify_token(session.access_token), "verify_token(valid)")
    assert claims.user_id == session.user.user_id
    rt_claims = user_claims_from_proto(roundtrip_proto_bytes(user_claims_to_proto(claims)))
    assert rt_claims.user_id == claims.user_id
    assert rt_claims.email == claims.email
    _unwrap_err(
        await provider.verify_token("invalid-access-token"),
        ErrorCode.UNAUTHORIZED,
        "verify_token(invalid)",
    )

    # 6. Get current session
    current = _unwrap_ok(
        await provider.get_current_session(session.access_token),
        "get_current_session",
    )
    assert current is not None
    assert current.user.user_id == session.user.user_id

    # 7. Refresh token if issued
    if session.refresh_token is not None:
        refreshed = _unwrap_ok(
            await provider.refresh_token(session.refresh_token),
            "refresh_token(valid)",
        )
        assert refreshed.user.user_id == session.user.user_id
        _unwrap_err(
            await provider.refresh_token("invalid-refresh-token"),
            ErrorCode.UNAUTHORIZED,
            "refresh_token(invalid)",
        )

    # 8. OAuth sign in
    oauth_session = _unwrap_ok(
        await provider.sign_in_with_oauth(oauth_provider, code="contract-oauth-code"),
        "sign_in_with_oauth",
    )
    assert oauth_session.access_token

    # 9. Sign out revokes active token
    _unwrap_ok(await provider.sign_out(session.access_token), "sign_out")
    _unwrap_err(
        await provider.verify_token(session.access_token),
        ErrorCode.UNAUTHORIZED,
        "verify_token after sign_out",
    )
    after_signout = await provider.get_current_session(session.access_token)
    assert (isinstance(after_signout, Ok) and after_signout.value is None) or (
        isinstance(after_signout, Err) and after_signout.error.code == ErrorCode.UNAUTHORIZED
    ), f"Expected empty session or UNAUTHORIZED after sign_out, got {after_signout}"


async def assert_storage_contract(
    provider: StorageProvider,
    *,
    prefix: str = "contract-test",
) -> None:
    """Verify Liskov Substitution for any ``StorageProvider`` implementation.

    Exercises upload, download, missing-download ``NOT_FOUND``, pre-signed URLs,
    prefix-scoped listing, delete, and missing-delete ``NOT_FOUND``.
    """
    assert isinstance(provider, StorageProvider), "Provider must satisfy StorageProvider protocol."

    key_1 = f"{prefix}/hello.txt"
    key_2 = f"{prefix}/nested/data.bin"
    payload = b"hello mono-magic storage"

    # 1. Upload & download
    meta = _unwrap_ok(
        await provider.upload(
            key_1,
            payload,
            content_type="text/plain",
            metadata={"env": "contract"},
        ),
        "upload(key_1)",
    )
    assert meta.key == key_1
    assert meta.size_bytes == len(payload)
    assert meta.content_type == "text/plain"
    rt_meta = storage_object_meta_from_proto(
        roundtrip_proto_bytes(storage_object_meta_to_proto(meta))
    )
    assert rt_meta.key == meta.key
    assert rt_meta.size_bytes == meta.size_bytes
    assert rt_meta.content_type == meta.content_type

    downloaded = _unwrap_ok(await provider.download(key_1), "download(key_1)")
    assert downloaded == payload
    _unwrap_err(
        await provider.download(f"{prefix}/missing.txt"),
        ErrorCode.NOT_FOUND,
        "download(missing)",
    )

    # 2. Signed URL
    signed = _unwrap_ok(
        await provider.get_signed_url(key_1, expires_in_seconds=120, method="GET"),
        "get_signed_url",
    )
    assert signed.url
    assert signed.method == "GET"
    rt_signed = signed_url_response_from_proto(
        roundtrip_proto_bytes(signed_url_response_to_proto(signed))
    )
    assert rt_signed.url == signed.url
    assert rt_signed.method == signed.method

    # 3. List objects with prefix
    _unwrap_ok(await provider.upload(key_2, b"\x00\x01\x02"), "upload(key_2)")
    listed = _unwrap_ok(await provider.list_objects(prefix=f"{prefix}/"), "list_objects")
    listed_keys = {item.key for item in listed.items}
    assert key_1 in listed_keys
    assert key_2 in listed_keys

    # 4. Delete & verify removal
    _unwrap_ok(await provider.delete(key_1), "delete(key_1)")
    _unwrap_err(await provider.download(key_1), ErrorCode.NOT_FOUND, "download after delete")
    _unwrap_err(
        await provider.delete(f"{prefix}/never-existed.txt"),
        ErrorCode.NOT_FOUND,
        "delete(missing)",
    )


async def assert_realtime_contract(
    provider: RealtimeProvider,
    *,
    channel: str = "contract-room",
) -> None:
    """Verify Liskov Substitution for any ``RealtimeProvider`` implementation."""
    assert isinstance(provider, RealtimeProvider), (
        "Provider must satisfy RealtimeProvider protocol."
    )

    received: list[RealtimeEnvelope] = []

    async def _handler(envelope: RealtimeEnvelope) -> None:
        received.append(envelope)

    unsubscribe = _unwrap_ok(
        await provider.subscribe(channel, _handler),
        "subscribe",
    )
    published = _unwrap_ok(
        await provider.publish(channel, "ping", {"seq": 1}, sender_id="tester"),
        "publish(1)",
    )
    assert published.channel == channel
    assert published.event == "ping"
    assert len(received) == 1
    assert received[0].payload == {"seq": 1}
    rt_envelope = realtime_envelope_from_proto(
        roundtrip_proto_bytes(realtime_envelope_to_proto(published))
    )
    assert rt_envelope.channel == published.channel
    assert rt_envelope.event == published.event
    assert rt_envelope.payload == published.payload

    presence_list = _unwrap_ok(await provider.presence(channel), "presence")
    assert isinstance(presence_list, list)
    for presence_item in presence_list:
        rt_presence = presence_state_from_proto(
            roundtrip_proto_bytes(presence_state_to_proto(presence_item))
        )
        assert rt_presence.user_id == presence_item.user_id
        assert rt_presence.channel == presence_item.channel

    await unsubscribe()
    _unwrap_ok(await provider.publish(channel, "ping", {"seq": 2}), "publish(2) after unsub")
    assert len(received) == 1


async def assert_payment_contract(
    provider: PaymentProvider,
    *,
    amount_minor: int = 2500,
    currency: str = "USD",
) -> None:
    """Verify Liskov Substitution for any ``PaymentProvider`` implementation."""
    assert isinstance(provider, PaymentProvider), "Provider must satisfy PaymentProvider protocol."

    created = _unwrap_ok(
        await provider.create_payment_intent(
            Money(amount_minor=amount_minor, currency=currency),
            customer_id="cust_contract",
            description="Contract compliance charge",
        ),
        "create_payment_intent",
    )
    assert created.amount.amount_minor == amount_minor
    assert created.amount.currency == currency
    rt_created = payment_intent_from_proto(roundtrip_proto_bytes(payment_intent_to_proto(created)))
    assert rt_created.id == created.id
    assert rt_created.amount == created.amount

    fetched = _unwrap_ok(await provider.get_payment_intent(created.id), "get_payment_intent")
    assert fetched.id == created.id

    _unwrap_err(
        await provider.get_payment_intent("missing-intent-id"),
        ErrorCode.NOT_FOUND,
        "get_payment_intent(missing)",
    )

    confirmed = _unwrap_ok(
        await provider.confirm_payment_intent(created.id, payment_method_id="pm_test"),
        "confirm_payment_intent",
    )
    assert confirmed.status == PaymentStatus.SUCCEEDED
    rt_confirmed = payment_intent_from_proto(
        roundtrip_proto_bytes(payment_intent_to_proto(confirmed))
    )
    assert rt_confirmed.status == PaymentStatus.SUCCEEDED

    refunded = _unwrap_ok(
        await provider.refund_payment(created.id, amount_minor=amount_minor, reason="test"),
        "refund_payment",
    )
    assert refunded.status == PaymentStatus.REFUNDED
    rt_refunded = payment_intent_from_proto(
        roundtrip_proto_bytes(payment_intent_to_proto(refunded))
    )
    assert rt_refunded.status == PaymentStatus.REFUNDED


async def assert_cache_contract(
    provider_or_factory: CacheProvider | Callable[[], CacheProvider],
) -> None:
    """Verify Liskov Substitution for any ``CacheProvider`` implementation."""
    cache = provider_or_factory() if callable(provider_or_factory) else provider_or_factory
    assert isinstance(cache, CacheProvider), "Provider must satisfy CacheProvider protocol."

    assert _unwrap_ok(await cache.get("missing:key"), "get(missing)") is None
    assert _unwrap_ok(await cache.exists("missing:key"), "exists(missing)") is False
    assert _unwrap_ok(await cache.get_entry("missing:key"), "get_entry(missing)") is None

    entry = _unwrap_ok(
        await cache.set("user:42", {"role": "teacher", "active": True}, ttl_seconds=60),
        "set(user:42)",
    )
    assert entry.key == "user:42"
    assert entry.ttl_seconds == 60
    rt_entry = cache_entry_from_proto(roundtrip_proto_bytes(cache_entry_to_proto(entry)))
    assert rt_entry.key == entry.key
    assert rt_entry.value == entry.value
    assert rt_entry.ttl_seconds == entry.ttl_seconds

    assert _unwrap_ok(await cache.exists("user:42"), "exists(user:42)") is True
    fetched = _unwrap_ok(await cache.get("user:42"), "get(user:42)")
    assert fetched == {"role": "teacher", "active": True}

    fetched_entry = _unwrap_ok(await cache.get_entry("user:42"), "get_entry(user:42)")
    assert fetched_entry is not None
    assert fetched_entry.key == "user:42"

    stats = _unwrap_ok(await cache.get_stats(), "get_stats")
    assert stats.hits >= 1
    assert stats.misses >= 1
    assert stats.key_count >= 1
    rt_stats = cache_stats_from_proto(roundtrip_proto_bytes(cache_stats_to_proto(stats)))
    assert rt_stats == stats

    assert _unwrap_ok(await cache.delete("user:42"), "delete(user:42)") is True
    assert _unwrap_ok(await cache.delete("user:42"), "delete(user:42) again") is False
    assert _unwrap_ok(await cache.exists("user:42"), "exists(deleted)") is False

    _unwrap_ok(await cache.set("temp:1", "a"), "set(temp:1)")
    _unwrap_ok(await cache.set("temp:2", "b"), "set(temp:2)")
    _unwrap_ok(await cache.clear(), "clear()")
    assert _unwrap_ok(await cache.exists("temp:1"), "exists(temp:1 after clear)") is False
    assert _unwrap_ok(await cache.exists("temp:2"), "exists(temp:2 after clear)") is False

    _unwrap_err(await cache.set("   ", "bad"), ErrorCode.VALIDATION, "set(blank key)")


async def assert_distributed_lock_contract(
    lock_or_factory: DistributedLock | Callable[[], DistributedLock],
) -> None:
    """Verify Liskov Substitution for any ``DistributedLock`` implementation."""
    lock = lock_or_factory() if callable(lock_or_factory) else lock_or_factory
    assert isinstance(lock, DistributedLock), "Lock must satisfy DistributedLock protocol."

    assert _unwrap_ok(await lock.is_locked("order:100"), "is_locked(free)") is False

    lease = _unwrap_ok(await lock.acquire("order:100", 5000), "acquire(order:100)")
    assert lease.resource_key == "order:100"
    assert lease.token
    assert lease.ttl_ms == 5000
    rt_lease = lock_lease_from_proto(roundtrip_proto_bytes(lock_lease_to_proto(lease)))
    assert rt_lease.resource_key == lease.resource_key
    assert rt_lease.token == lease.token
    assert rt_lease.ttl_ms == lease.ttl_ms
    assert _unwrap_ok(await lock.is_locked("order:100"), "is_locked(held)") is True

    _unwrap_err(
        await lock.acquire("order:100", 5000),
        ErrorCode.CONFLICT,
        "acquire(contested)",
    )

    renewed = _unwrap_ok(await lock.renew(lease, 10000), "renew(valid)")
    assert renewed.token == lease.token
    assert renewed.ttl_ms == 10000

    forged = lease.model_copy(update={"token": "forged-token"})
    _unwrap_err(await lock.renew(forged, 5000), ErrorCode.FORBIDDEN, "renew(forged)")
    _unwrap_err(await lock.release(forged), ErrorCode.FORBIDDEN, "release(forged)")

    _unwrap_ok(await lock.release(renewed), "release(valid)")
    assert _unwrap_ok(await lock.is_locked("order:100"), "is_locked(released)") is False

    _unwrap_err(await lock.release(renewed), ErrorCode.NOT_FOUND, "release(already released)")

    second = _unwrap_ok(await lock.acquire("order:100", 5000), "re-acquire(order:100)")
    assert second.token != lease.token
    _unwrap_ok(await lock.release(second), "release(second)")

    _unwrap_err(await lock.acquire("order:100", 0), ErrorCode.VALIDATION, "acquire(ttl<=0)")
