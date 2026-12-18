// Package router routes live conferencing telemetry events to registered webhook
// subscribers with context-aware retry/backoff and correlation-ID JSON logging.
package router

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"sync"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry"
	"monomagic/api-go-realtime-telemetry/internal/aggregator"
)

// WebhookSubscription defines a target URL subscribed to a room and event type.
type WebhookSubscription struct {
	ID        string `json:"id"`
	RoomID    string `json:"room_id"`    // "*" matches all rooms
	EventType string `json:"event_type"` // "*" matches all event types
	TargetURL string `json:"target_url"`
}

// DeliveryResult captures the outcome of dispatching an event to a subscription.
type DeliveryResult struct {
	SubscriptionID string `json:"subscription_id"`
	Delivered      bool   `json:"delivered"`
	Error          string `json:"error,omitempty"`
}

// DeliveryFunc performs a single webhook delivery attempt.
type DeliveryFunc func(ctx context.Context, sub WebhookSubscription, event aggregator.TelemetryEvent) error

// EventRouter manages webhook subscriptions and reliable event fan-out.
type EventRouter struct {
	mu          sync.RWMutex
	subs        []WebhookSubscription
	deliver     DeliveryFunc
	retryConfig retry.Config
	logger      *slog.Logger
}

// NewEventRouter constructs an EventRouter with optional custom delivery transport,
// retry configuration, and structured logger.
func NewEventRouter(deliver DeliveryFunc, cfg retry.Config, logger *slog.Logger) *EventRouter {
	if deliver == nil {
		deliver = defaultHTTPDelivery(&http.Client{Timeout: 5 * time.Second})
	}
	if cfg.MaxAttempts <= 0 {
		cfg = retry.DefaultConfig()
		cfg.MaxAttempts = 3
		cfg.InitialDelay = 25 * time.Millisecond
		cfg.MaxDelay = 250 * time.Millisecond
	}
	if logger == nil {
		logger = slog.Default()
	}
	return &EventRouter{
		deliver:     deliver,
		retryConfig: cfg,
		logger:      logger,
	}
}

func defaultHTTPDelivery(client *http.Client) DeliveryFunc {
	return func(ctx context.Context, sub WebhookSubscription, event aggregator.TelemetryEvent) error {
		body, err := json.Marshal(event)
		if err != nil {
			return apperror.Wrap(apperror.CodeInternal, "failed to marshal event", err)
		}
		req, err := http.NewRequestWithContext(ctx, http.MethodPost, sub.TargetURL, bytes.NewReader(body))
		if err != nil {
			return apperror.Wrap(apperror.CodeValidation, "invalid webhook target url", err)
		}
		req.Header.Set("Content-Type", "application/json")
		resp, err := client.Do(req)
		if err != nil {
			return apperror.Wrap(apperror.CodeUnavailable, "webhook delivery request failed", err)
		}
		defer resp.Body.Close()
		if resp.StatusCode >= 500 || resp.StatusCode == http.StatusTooManyRequests {
			return apperror.New(
				apperror.CodeUnavailable,
				fmt.Sprintf("webhook target returned %d", resp.StatusCode),
			)
		}
		if resp.StatusCode >= 400 {
			return apperror.New(
				apperror.CodeValidation,
				fmt.Sprintf("webhook target rejected payload with %d", resp.StatusCode),
				apperror.WithRetryable(false),
			)
		}
		return nil
	}
}

// Subscribe registers a new WebhookSubscription after validation.
func (r *EventRouter) Subscribe(sub WebhookSubscription) (WebhookSubscription, error) {
	if sub.ID == "" {
		return WebhookSubscription{}, apperror.New(apperror.CodeValidation, "subscription id is required")
	}
	if sub.TargetURL == "" {
		return WebhookSubscription{}, apperror.New(apperror.CodeValidation, "target_url is required")
	}
	if sub.RoomID == "" {
		sub.RoomID = "*"
	}
	if sub.EventType == "" {
		sub.EventType = "*"
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	for _, existing := range r.subs {
		if existing.ID == sub.ID {
			return WebhookSubscription{}, apperror.New(apperror.CodeConflict, "subscription id already exists")
		}
	}
	r.subs = append(r.subs, sub)
	return sub, nil
}

// Subscriptions returns a defensive copy of all registered webhook subscriptions.
func (r *EventRouter) Subscriptions() []WebhookSubscription {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]WebhookSubscription, len(r.subs))
	copy(out, r.subs)
	return out
}

// Dispatch fans out event to all matching subscriptions using go-utils-core retry.Do.
func (r *EventRouter) Dispatch(ctx context.Context, event aggregator.TelemetryEvent) []DeliveryResult {
	r.mu.RLock()
	matched := make([]WebhookSubscription, 0, len(r.subs))
	for _, sub := range r.subs {
		if (sub.RoomID == "*" || sub.RoomID == event.RoomID) &&
			(sub.EventType == "*" || sub.EventType == event.EventType) {
			matched = append(matched, sub)
		}
	}
	r.mu.RUnlock()

	results := make([]DeliveryResult, 0, len(matched))
	for _, sub := range matched {
		_, err := retry.Do(ctx, r.retryConfig, func(attemptCtx context.Context) (struct{}, error) {
			return struct{}{}, r.deliver(attemptCtx, sub, event)
		})
		if err != nil {
			r.logger.WarnContext(ctx, "webhook delivery failed",
				"subscription_id", sub.ID,
				"room_id", event.RoomID,
				"error", err.Error(),
			)
			results = append(results, DeliveryResult{
				SubscriptionID: sub.ID,
				Delivered:      false,
				Error:          err.Error(),
			})
			continue
		}
		r.logger.InfoContext(ctx, "webhook delivered",
			"subscription_id", sub.ID,
			"room_id", event.RoomID,
			"metric", event.Metric,
		)
		results = append(results, DeliveryResult{
			SubscriptionID: sub.ID,
			Delivered:      true,
		})
	}
	return results
}
