package health_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"monomagic/api-go-realtime-telemetry/internal/health"
)

func TestNewHandlerHealthz(t *testing.T) {
	t.Parallel()
	handler := health.NewHandler("api-go-realtime-telemetry")
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"status":"ok"`) {
		t.Fatalf("unexpected response %d: %s", rec.Code, rec.Body.String())
	}
}
