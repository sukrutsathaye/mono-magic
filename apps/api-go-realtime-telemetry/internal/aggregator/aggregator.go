// Package aggregator provides thread-safe, per-room conferencing telemetry
// aggregation backed by go-utils-core RingBuffer and SlidingWindow primitives.
package aggregator

import (
	"math"
	"sort"
	"sync"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/telemetry"
)

// TelemetryEvent represents a single conferencing room telemetry sample.
type TelemetryEvent struct {
	RoomID        string            `json:"room_id"`
	ParticipantID string            `json:"participant_id,omitempty"`
	EventType     string            `json:"event_type"`
	Metric        string            `json:"metric"`
	Value         float64           `json:"value"`
	Timestamp     time.Time         `json:"timestamp"`
	Attributes    map[string]string `json:"attributes,omitempty"`
}

// RoomSnapshot captures aggregated sliding-window statistics and recent events for a room.
type RoomSnapshot struct {
	RoomID       string                           `json:"room_id"`
	EventCount   int                              `json:"event_count"`
	Metrics      map[string]telemetry.WindowStats `json:"metrics"`
	RecentEvents []TelemetryEvent                 `json:"recent_events"`
}

type roomState struct {
	buffer  *telemetry.RingBuffer[TelemetryEvent]
	windows map[string]*telemetry.SlidingWindow
}

// RoomAggregator maintains lock-safe telemetry ring buffers and sliding windows per room.
type RoomAggregator struct {
	mu             sync.RWMutex
	bufferCapacity int
	windowDuration time.Duration
	rooms          map[string]*roomState
}

// NewRoomAggregator constructs a RoomAggregator with the given per-room ring capacity
// and sliding window duration.
func NewRoomAggregator(bufferCapacity int, windowDuration time.Duration) *RoomAggregator {
	if bufferCapacity <= 0 {
		bufferCapacity = 256
	}
	if windowDuration <= 0 {
		windowDuration = 60 * time.Second
	}
	return &RoomAggregator{
		bufferCapacity: bufferCapacity,
		windowDuration: windowDuration,
		rooms:          make(map[string]*roomState),
	}
}

// Ingest validates and records a TelemetryEvent into its room's ring buffer and metric window.
func (a *RoomAggregator) Ingest(event TelemetryEvent) error {
	if event.RoomID == "" {
		return apperror.New(apperror.CodeValidation, "room_id is required")
	}
	if event.Metric == "" {
		return apperror.New(apperror.CodeValidation, "metric is required")
	}
	if math.IsNaN(event.Value) || math.IsInf(event.Value, 0) {
		return apperror.New(apperror.CodeValidation, "value must be a finite number")
	}
	if event.Timestamp.IsZero() {
		event.Timestamp = time.Now().UTC()
	}
	if event.EventType == "" {
		event.EventType = "metric.sample"
	}

	a.mu.Lock()
	defer a.mu.Unlock()

	rs, ok := a.rooms[event.RoomID]
	if !ok {
		rs = &roomState{
			buffer:  telemetry.NewRingBuffer[TelemetryEvent](a.bufferCapacity),
			windows: make(map[string]*telemetry.SlidingWindow),
		}
		a.rooms[event.RoomID] = rs
	}
	rs.buffer.Push(event)

	win, ok := rs.windows[event.Metric]
	if !ok {
		win = telemetry.NewSlidingWindow(a.windowDuration)
		rs.windows[event.Metric] = win
	}
	win.Add(event.Timestamp, event.Value)
	return nil
}

// Snapshot returns aggregated metric statistics and recent buffered events for roomID.
func (a *RoomAggregator) Snapshot(roomID string, now time.Time) (RoomSnapshot, error) {
	if roomID == "" {
		return RoomSnapshot{}, apperror.New(apperror.CodeValidation, "room_id is required")
	}
	if now.IsZero() {
		now = time.Now().UTC()
	}

	a.mu.RLock()
	defer a.mu.RUnlock()

	rs, ok := a.rooms[roomID]
	if !ok {
		return RoomSnapshot{}, apperror.New(apperror.CodeNotFound, "room not found")
	}

	metrics := make(map[string]telemetry.WindowStats, len(rs.windows))
	for name, win := range rs.windows {
		metrics[name] = win.Stats(now)
	}
	recent := rs.buffer.Snapshot()
	return RoomSnapshot{
		RoomID:       roomID,
		EventCount:   len(recent),
		Metrics:      metrics,
		RecentEvents: recent,
	}, nil
}

// ListRooms returns sorted room identifiers currently tracked by the aggregator.
func (a *RoomAggregator) ListRooms() []string {
	a.mu.RLock()
	defer a.mu.RUnlock()

	ids := make([]string, 0, len(a.rooms))
	for id := range a.rooms {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	return ids
}

// Reset removes all telemetry state for roomID.
func (a *RoomAggregator) Reset(roomID string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	delete(a.rooms, roomID)
}
