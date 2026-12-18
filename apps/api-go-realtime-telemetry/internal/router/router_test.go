package router

import (
	"bytes"
	"context"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/logging"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry"
	"monomagic/api-go-realtime-telemetry/internal/aggregator"
)

func TestEventRouterSubscribeAndDispatchRetry(t *testing.T) {
	var attempts atomic.Int32
	var logBuf bytes.Buffer
	logger := logging.NewJSONLogger(&logBuf, slog.LevelInfo)

	cfg := retry.Config{
		MaxAttempts:  3,
		InitialDelay: time.Millisecond,
		MaxDelay:     5 * time.Millisecond,
		Sleep:        func(_ context.Context, _ time.Duration) error { return nil },
	}
	r := NewEventRouter(func(_ context.Context, sub WebhookSubscription, _ aggregator.TelemetryEvent) error {
		if sub.ID == "sub-fail" {
			return apperror.New(apperror.CodeUnavailable, "down", apperror.WithRetryable(true))
		}
		if attempts.Add(1) == 1 {
			return apperror.New(apperror.CodeUnavailable, "transient", apperror.WithRetryable(true))
		}
		return nil
	}, cfg, logger)

	if _, err := r.Subscribe(WebhookSubscription{}); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for empty id, got %v", err)
	}
	if _, err := r.Subscribe(WebhookSubscription{ID: "x"}); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for empty target_url, got %v", err)
	}

	sub1, err := r.Subscribe(WebhookSubscription{
		ID:        "sub-ok",
		RoomID:    "room-1",
		TargetURL: "https://hooks.local/ok",
	})
	if err != nil || sub1.EventType != "*" {
		t.Fatalf("unexpected subscribe result: %+v, err=%v", sub1, err)
	}
	if _, err := r.Subscribe(WebhookSubscription{
		ID:        "sub-ok",
		TargetURL: "https://hooks.local/dup",
	}); !apperror.IsCode(err, apperror.CodeConflict) {
		t.Fatalf("expected conflict error for duplicate id, got %v", err)
	}
	if _, err := r.Subscribe(WebhookSubscription{
		ID:        "sub-fail",
		TargetURL: "https://hooks.local/fail",
	}); err != nil {
		t.Fatalf("unexpected subscribe error: %v", err)
	}
	if len(r.Subscriptions()) != 2 {
		t.Fatalf("expected 2 subscriptions")
	}

	ctx := logging.WithCorrelationID(context.Background(), "corr-123")
	results := r.Dispatch(ctx, aggregator.TelemetryEvent{
		RoomID:    "room-1",
		EventType: "metric.sample",
		Metric:    "jitter_ms",
		Value:     4.2,
	})
	if len(results) != 2 {
		t.Fatalf("expected 2 delivery results, got %d", len(results))
	}
	if !results[0].Delivered || results[1].Delivered {
		t.Fatalf("unexpected delivery results: %+v", results)
	}
	if attempts.Load() != 2 {
		t.Fatalf("expected 2 attempts with retry, got %d", attempts.Load())
	}
}

func TestDefaultHTTPDelivery(t *testing.T) {
	statusCode := http.StatusOK
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(statusCode)
	}))
	defer ts.Close()

	r := NewEventRouter(nil, retry.Config{
		MaxAttempts: 1,
		Sleep:       func(_ context.Context, _ time.Duration) error { return nil },
	}, nil)
	_, _ = r.Subscribe(WebhookSubscription{ID: "http-sub", TargetURL: ts.URL})

	okRes := r.Dispatch(context.Background(), aggregator.TelemetryEvent{RoomID: "r1", EventType: "e", Metric: "m", Value: 1})
	if len(okRes) != 1 || !okRes[0].Delivered {
		t.Fatalf("expected successful HTTP delivery, got %+v", okRes)
	}

	statusCode = http.StatusBadRequest
	badRes := r.Dispatch(context.Background(), aggregator.TelemetryEvent{RoomID: "r1", EventType: "e", Metric: "m", Value: 1})
	if len(badRes) != 1 || badRes[0].Delivered {
		t.Fatalf("expected 400 failure, got %+v", badRes)
	}

	statusCode = http.StatusServiceUnavailable
	unavailRes := r.Dispatch(context.Background(), aggregator.TelemetryEvent{RoomID: "r1", EventType: "e", Metric: "m", Value: 1})
	if len(unavailRes) != 1 || unavailRes[0].Delivered {
		t.Fatalf("expected 503 failure, got %+v", unavailRes)
	}
}
