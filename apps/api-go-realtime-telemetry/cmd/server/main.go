package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"monomagic/api-go-realtime-telemetry/internal/health"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8081"
	}
	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           health.NewHandler("api-go-realtime-telemetry"),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Printf("api-go-realtime-telemetry listening on :%s", port)
	log.Fatal(srv.ListenAndServe())
}
