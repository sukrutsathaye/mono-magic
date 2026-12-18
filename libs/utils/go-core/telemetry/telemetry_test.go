package telemetry_test

import (
	"math"
	"slices"
	"sync"
	"testing"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/telemetry"
)

func TestRingBufferTableDriven(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name     string
		capacity int
		pushes   []int
		wantCap  int
		wantLen  int
		wantSnap []int
	}{
		{
			name:     "partial fill below capacity",
			capacity: 3,
			pushes:   []int{10, 20},
			wantCap:  3,
			wantLen:  2,
			wantSnap: []int{10, 20},
		},
		{
			name:     "wrap-around overwrites oldest elements",
			capacity: 3,
			pushes:   []int{10, 20, 30, 40, 50},
			wantCap:  3,
			wantLen:  3,
			wantSnap: []int{30, 40, 50},
		},
		{
			name:     "negative capacity clamps to zero and ignores pushes",
			capacity: -5,
			pushes:   []int{1, 2},
			wantCap:  0,
			wantLen:  0,
			wantSnap: nil,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			rb := telemetry.NewRingBuffer[int](tc.capacity)
			if rb.Cap() != tc.wantCap {
				t.Fatalf("Cap() = %d, want %d", rb.Cap(), tc.wantCap)
			}
			for _, v := range tc.pushes {
				rb.Push(v)
			}
			if rb.Len() != tc.wantLen {
				t.Fatalf("Len() = %d, want %d", rb.Len(), tc.wantLen)
			}
			snap := rb.Snapshot()
			if !slices.Equal(snap, tc.wantSnap) {
				t.Fatalf("Snapshot() = %v, want %v", snap, tc.wantSnap)
			}
			if len(snap) > 0 {
				// Mutating returned snapshot must not affect buffer.
				snap[0] = 999
				if got := rb.Snapshot(); !slices.Equal(got, tc.wantSnap) {
					t.Fatalf("buffer mutated via snapshot: %v", got)
				}
			}

			rb.Reset()
			if rb.Len() != 0 || len(rb.Snapshot()) != 0 {
				t.Fatalf("expected empty buffer after Reset, Len=%d", rb.Len())
			}
		})
	}
}

func TestRingBufferConcurrentRace(t *testing.T) {
	t.Parallel()

	rb := telemetry.NewRingBuffer[int](32)
	var wg sync.WaitGroup

	for w := 0; w < 8; w++ {
		wg.Add(1)
		go func(base int) {
			defer wg.Done()
			for i := 0; i < 200; i++ {
				rb.Push(base*1000 + i)
				_ = rb.Len()
				_ = rb.Cap()
				_ = rb.Snapshot()
			}
		}(w)
	}
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := 0; i < 20; i++ {
			rb.Reset()
		}
	}()

	wg.Wait()
	if rb.Len() > rb.Cap() {
		t.Fatalf("Len(%d) exceeded Cap(%d)", rb.Len(), rb.Cap())
	}
}

func TestSlidingWindowTableDriven(t *testing.T) {
	t.Parallel()

	base := time.Date(2026, 11, 22, 12, 0, 0, 0, time.UTC)

	tests := []struct {
		name      string
		window    time.Duration
		setup     func(sw *telemetry.SlidingWindow)
		evalAt    time.Time
		wantStats telemetry.WindowStats
	}{
		{
			name:      "empty window returns zero stats",
			window:    10 * time.Second,
			setup:     func(_ *telemetry.SlidingWindow) {},
			evalAt:    base,
			wantStats: telemetry.WindowStats{},
		},
		{
			name:   "evicts expired samples and computes sum/min/max/mean/P95",
			window: 10 * time.Second,
			setup: func(sw *telemetry.SlidingWindow) {
				sw.Add(base.Add(-15*time.Second), 9999)
				sw.Add(base.Add(-11*time.Second), -9999)
				for i := 1; i <= 20; i++ {
					sw.Add(base.Add(-time.Duration(20-i)*400*time.Millisecond), float64(i))
				}
			},
			evalAt: base,
			wantStats: telemetry.WindowStats{
				Count: 20,
				Sum:   210,
				Min:   1,
				Max:   20,
				Mean:  10.5,
				P95:   19,
			},
		},
		{
			name:   "advancing far into future evicts all samples",
			window: 10 * time.Second,
			setup: func(sw *telemetry.SlidingWindow) {
				sw.Add(base, 10.0)
			},
			evalAt:    base.Add(time.Minute),
			wantStats: telemetry.WindowStats{},
		},
		{
			name:   "negative duration handles single sample",
			window: -5 * time.Second,
			setup: func(sw *telemetry.SlidingWindow) {
				sw.Add(base, 42.5)
			},
			evalAt: base,
			wantStats: telemetry.WindowStats{
				Count: 1,
				Sum:   42.5,
				Min:   42.5,
				Max:   42.5,
				Mean:  42.5,
				P95:   42.5,
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			sw := telemetry.NewSlidingWindow(tc.window)
			tc.setup(sw)
			got := sw.Stats(tc.evalAt)
			if got.Count != tc.wantStats.Count {
				t.Fatalf("Count = %d, want %d", got.Count, tc.wantStats.Count)
			}
			if got.Sum != tc.wantStats.Sum {
				t.Errorf("Sum = %v, want %v", got.Sum, tc.wantStats.Sum)
			}
			if got.Min != tc.wantStats.Min {
				t.Errorf("Min = %v, want %v", got.Min, tc.wantStats.Min)
			}
			if got.Max != tc.wantStats.Max {
				t.Errorf("Max = %v, want %v", got.Max, tc.wantStats.Max)
			}
			if math.Abs(got.Mean-tc.wantStats.Mean) > 1e-9 {
				t.Errorf("Mean = %v, want %v", got.Mean, tc.wantStats.Mean)
			}
			if got.P95 != tc.wantStats.P95 {
				t.Errorf("P95 = %v, want %v", got.P95, tc.wantStats.P95)
			}

			sw.Reset()
			if after := sw.Stats(tc.evalAt); after.Count != 0 {
				t.Fatalf("expected empty window after Reset, got %+v", after)
			}
		})
	}
}

func TestSlidingWindowConcurrentRace(t *testing.T) {
	t.Parallel()

	base := time.Now()
	sw := telemetry.NewSlidingWindow(5 * time.Second)
	var wg sync.WaitGroup

	for w := 0; w < 8; w++ {
		wg.Add(1)
		go func(worker int) {
			defer wg.Done()
			for i := 0; i < 100; i++ {
				ts := base.Add(time.Duration(i) * 10 * time.Millisecond)
				sw.Add(ts, float64(worker*100+i))
				_ = sw.Stats(ts)
			}
		}(w)
	}
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := 0; i < 10; i++ {
			sw.Reset()
		}
	}()

	wg.Wait()
}
