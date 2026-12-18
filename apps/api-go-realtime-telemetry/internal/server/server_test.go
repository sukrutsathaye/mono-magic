package server

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/logging"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry"
	"monomagic/api-go-realtime-telemetry/internal/aggregator"
	"monomagic/api-go-realtime-telemetry/internal/router"
)

func TestTelemetryServerEndToEnd(t *testing.T) {
	var logBuf bytes.Buffer
	logger := logging.NewJSONLogger(&logBuf, slog.LevelInfo)
	agg := aggregator.NewRoomAggregator(16, 60*time.Second)
	evRouter := router.NewEventRouter(
		func(_ context.Context, _ router.WebhookSubscription, _ aggregator.TelemetryEvent) error {
			return nil
		},
		retry.Config{MaxAttempts: 1},
		logger,
	)
	handler := NewHandler("api-go-realtime-telemetry", agg, evRouter, logger)

	// Health check + correlation ID header
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	req.Header.Set("X-Correlation-ID", "corr-e2e")
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK || rec.Header().Get("X-Correlation-ID") != "corr-e2e" {
		t.Fatalf("unexpected health response: code=%d corr=%s", rec.Code, rec.Header().Get("X-Correlation-ID"))
	}

	// Register webhook
	subBody := bytes.NewBufferString(`{"id":"wh-1","room_id":"room-alpha","target_url":"https://example.test/hook"}`)
	req = httptest.NewRequest(http.MethodPost, "/v1/webhooks", subBody)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusCreated {
		t.Fatalf("expected 201 for webhook creation, got %d", rec.Code)
	}

	// List webhooks
	req = httptest.NewRequest(http.MethodGet, "/v1/webhooks", nil)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 for webhook list, got %d", rec.Code)
	}

	// Ingest telemetry event
	evBody := bytes.NewBufferString(`{"room_id":"room-alpha","metric":"packet_loss","value":1.5}`)
	req = httptest.NewRequest(http.MethodPost, "/v1/telemetry/events", evBody)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusAccepted {
		t.Fatalf("expected 202 for telemetry ingest, got %d", rec.Code)
	}

	// List rooms
	req = httptest.NewRequest(http.MethodGet, "/v1/telemetry/rooms", nil)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 for room list, got %d", rec.Code)
	}

	// Fetch room stats
	req = httptest.NewRequest(http.MethodGet, "/v1/telemetry/rooms/room-alpha/stats", nil)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 for room stats, got %d", rec.Code)
	}
	var snap aggregator.RoomSnapshot
	if err := json.NewDecoder(rec.Body).Decode(&snap); err != nil {
		t.Fatalf("failed to decode snapshot: %v", err)
	}
	if snap.RoomID != "room-alpha" || snap.Metrics["packet_loss"].Count != 1 {
		t.Fatalf("unexpected snapshot: %+v", snap)
	}

	// Missing room returns 404 envelope
	req = httptest.NewRequest(http.MethodGet, "/v1/telemetry/rooms/unknown/stats", nil)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for unknown room, got %d", rec.Code)
	}

	// Invalid JSON returns 400 envelope
	req = httptest.NewRequest(http.MethodPost, "/v1/telemetry/events", bytes.NewBufferString(`{bad`))
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid json, got %d", rec.Code)
	}
}
