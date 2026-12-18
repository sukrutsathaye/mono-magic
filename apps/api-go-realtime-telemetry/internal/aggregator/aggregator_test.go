package aggregator

import (
	"math"
	"sync"
	"testing"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
)

func TestRoomAggregatorIngestAndSnapshot(t *testing.T) {
	agg := NewRoomAggregator(4, 30*time.Second)
	now := time.Now().UTC()

	if err := agg.Ingest(TelemetryEvent{Metric: "rtt_ms", Value: 10}); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for missing room_id, got %v", err)
	}
	if err := agg.Ingest(TelemetryEvent{RoomID: "room-1", Value: 10}); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for missing metric, got %v", err)
	}
	if err := agg.Ingest(TelemetryEvent{RoomID: "room-1", Metric: "rtt_ms", Value: math.NaN()}); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for NaN value, got %v", err)
	}

	samples := []float64{12, 24, 36, 48, 60}
	for _, v := range samples {
		if err := agg.Ingest(TelemetryEvent{
			RoomID:    "room-1",
			Metric:    "rtt_ms",
			Value:     v,
			Timestamp: now,
		}); err != nil {
			t.Fatalf("unexpected ingest error: %v", err)
		}
	}

	snap, err := agg.Snapshot("room-1", now)
	if err != nil {
		t.Fatalf("unexpected snapshot error: %v", err)
	}
	if snap.EventCount != 4 {
		t.Fatalf("expected ring buffer capacity 4, got %d", snap.EventCount)
	}
	stats := snap.Metrics["rtt_ms"]
	if stats.Count != 5 || stats.Min != 12 || stats.Max != 60 {
		t.Fatalf("unexpected stats: %+v", stats)
	}

	rooms := agg.ListRooms()
	if len(rooms) != 1 || rooms[0] != "room-1" {
		t.Fatalf("unexpected rooms: %v", rooms)
	}

	agg.Reset("room-1")
	if _, err := agg.Snapshot("room-1", now); !apperror.IsCode(err, apperror.CodeNotFound) {
		t.Fatalf("expected not found after reset, got %v", err)
	}
	if _, err := agg.Snapshot("", now); !apperror.IsCode(err, apperror.CodeValidation) {
		t.Fatalf("expected validation error for empty room_id, got %v", err)
	}
}

func TestRoomAggregatorConcurrentAccess(t *testing.T) {
	agg := NewRoomAggregator(0, 0)
	var wg sync.WaitGroup
	for i := range 16 {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			_ = agg.Ingest(TelemetryEvent{
				RoomID: "concurrent-room",
				Metric: "bitrate_kbps",
				Value:  float64(500 + id*10),
			})
			_, _ = agg.Snapshot("concurrent-room", time.Time{})
		}(i)
	}
	wg.Wait()
	snap, err := agg.Snapshot("concurrent-room", time.Now().UTC())
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if snap.Metrics["bitrate_kbps"].Count != 16 {
		t.Fatalf("expected 16 samples, got %d", snap.Metrics["bitrate_kbps"].Count)
	}
}
