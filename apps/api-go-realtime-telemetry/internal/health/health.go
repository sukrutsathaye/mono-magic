// Package health exposes HTTP readiness handlers.
package health

import (
	"encoding/json"
	"net/http"
)

// StatusResponse describes the JSON health payload.
type StatusResponse struct {
	Status  string `json:"status"`
	Service string `json:"service"`
}

// NewHandler returns an http.Handler serving /healthz.
func NewHandler(serviceName string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(StatusResponse{Status: "ok", Service: serviceName})
	})
	return mux
}
