// Package server wires the HTTP handlers, correlation-ID middleware, and JSON
// error envelopes for api-go-realtime-telemetry.
package server

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/logging"
	"monomagic/api-go-realtime-telemetry/internal/aggregator"
	"monomagic/api-go-realtime-telemetry/internal/health"
	"monomagic/api-go-realtime-telemetry/internal/router"
)

// NewHandler builds the complete HTTP handler for the telemetry aggregator and webhook router.
func NewHandler(
	serviceName string,
	agg *aggregator.RoomAggregator,
	evRouter *router.EventRouter,
	logger *slog.Logger,
) http.Handler {
	mux := http.NewServeMux()
	healthHandler := health.NewHandler(serviceName)
	mux.Handle("GET /healthz", healthHandler)

	mux.HandleFunc("POST /v1/telemetry/events", func(w http.ResponseWriter, r *http.Request) {
		var event aggregator.TelemetryEvent
		if err := json.NewDecoder(r.Body).Decode(&event); err != nil {
			writeAppError(w, apperror.Wrap(apperror.CodeValidation, "invalid json payload", err))
			return
		}
		if err := agg.Ingest(event); err != nil {
			writeAppError(w, err)
			return
		}
		deliveries := evRouter.Dispatch(r.Context(), event)
		writeJSON(w, http.StatusAccepted, map[string]any{
			"status":     "accepted",
			"room_id":    event.RoomID,
			"deliveries": deliveries,
		})
	})

	mux.HandleFunc("GET /v1/telemetry/rooms", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"rooms": agg.ListRooms(),
		})
	})

	mux.HandleFunc("GET /v1/telemetry/rooms/{roomId}/stats", func(w http.ResponseWriter, r *http.Request) {
		roomID := r.PathValue("roomId")
		snap, err := agg.Snapshot(roomID, time.Now().UTC())
		if err != nil {
			writeAppError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, snap)
	})

	mux.HandleFunc("POST /v1/webhooks", func(w http.ResponseWriter, r *http.Request) {
		var sub router.WebhookSubscription
		if err := json.NewDecoder(r.Body).Decode(&sub); err != nil {
			writeAppError(w, apperror.Wrap(apperror.CodeValidation, "invalid webhook json", err))
			return
		}
		created, err := evRouter.Subscribe(sub)
		if err != nil {
			writeAppError(w, err)
			return
		}
		writeJSON(w, http.StatusCreated, created)
	})

	mux.HandleFunc("GET /v1/webhooks", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"subscriptions": evRouter.Subscriptions(),
		})
	})

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		corrID := r.Header.Get("X-Correlation-ID")
		if corrID == "" {
			corrID = "corr-" + time.Now().UTC().Format("20060102150405.000000000")
		}
		ctx := logging.WithCorrelationID(r.Context(), corrID)
		w.Header().Set("X-Correlation-ID", corrID)
		if logger != nil {
			logger.InfoContext(ctx, "http request", "method", r.Method, "path", r.URL.Path)
		}
		mux.ServeHTTP(w, r.WithContext(ctx))
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeAppError(w http.ResponseWriter, err error) {
	var appErr *apperror.AppError
	if !errors.As(err, &appErr) {
		appErr = apperror.Wrap(apperror.CodeInternal, "internal server error", err)
	}
	status := http.StatusInternalServerError
	switch appErr.Code {
	case apperror.CodeValidation:
		status = http.StatusBadRequest
	case apperror.CodeNotFound:
		status = http.StatusNotFound
	case apperror.CodeConflict:
		status = http.StatusConflict
	case apperror.CodeUnauthorized:
		status = http.StatusUnauthorized
	case apperror.CodeForbidden:
		status = http.StatusForbidden
	case apperror.CodeRateLimited:
		status = http.StatusTooManyRequests
	case apperror.CodeTimeout:
		status = http.StatusGatewayTimeout
	case apperror.CodeUnavailable:
		status = http.StatusServiceUnavailable
	}
	writeJSON(w, status, appErr.ToEnvelope())
}
