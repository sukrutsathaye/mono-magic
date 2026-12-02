package main

import (
	"log/slog"
	"net/http"
	"os"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/logging"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry"
	"monomagic/api-go-realtime-telemetry/internal/aggregator"
	"monomagic/api-go-realtime-telemetry/internal/router"
	"monomagic/api-go-realtime-telemetry/internal/server"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8081"
	}
	logger := logging.NewJSONLogger(os.Stdout, slog.LevelInfo)
	agg := aggregator.NewRoomAggregator(512, 60*time.Second)
	evRouter := router.NewEventRouter(nil, retry.DefaultConfig(), logger)

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           server.NewHandler("api-go-realtime-telemetry", agg, evRouter, logger),
		ReadHeaderTimeout: 5 * time.Second,
	}
	logger.Info("api-go-realtime-telemetry listening", "port", port)
	if err := srv.ListenAndServe(); err != nil {
		logger.Error("server exited", "error", err.Error())
		os.Exit(1)
	}
}
