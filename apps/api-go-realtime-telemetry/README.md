# `api-go-realtime-telemetry` (`apps/api-go-realtime-telemetry`)

> **Domain**: `apps` (`scope:app`, `type:app`, `lang:go`)  
> **Shared Core**: `go-utils-core` (`libs/utils/go-core` — `apperror`, `logging`, `retry`, `telemetry`)

High-throughput, low-latency Go (`1.24.3`) telemetry aggregator and webhook/event router for live conferencing rooms.

---

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/healthz` | Service liveness health probe. |
| `POST` | `/v1/telemetry/events` | Ingest a conferencing room telemetry sample and fan out matching webhooks with exponential-backoff retry. |
| `GET` | `/v1/telemetry/rooms` | List active conferencing room IDs. |
| `GET` | `/v1/telemetry/rooms/{roomId}/stats` | Retrieve sliding-window stats (`Count`, `Sum`, `Min`, `Max`, `Mean`, `P95`) and recent ring-buffer events for a room. |
| `POST` | `/v1/webhooks` | Register a webhook subscription (`room_id` / `event_type` wildcards supported). |
| `GET` | `/v1/webhooks` | List registered webhook subscriptions. |

---

## Verification

```bash
pnpm nx run-many -t lint test build -p api-go-realtime-telemetry
```

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `api-go-realtime-telemetry` | Go Test (`go test -race`) | **83.9%** | **83.9%** | **83.9%** | **83.9%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
