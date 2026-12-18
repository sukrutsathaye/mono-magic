package logging_test

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"strings"
	"sync"
	"testing"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/logging"
)

func TestCorrelationIDContextRoundTrip(t *testing.T) {
	t.Parallel()

	var nilCtx context.Context
	tests := []struct {
		name   string
		ctx    context.Context
		wantID string
		wantOK bool
	}{
		{"nil context", nilCtx, "", false},
		{"bare background context", context.Background(), "", false},
		{"WithCorrelationID on nil context", logging.WithCorrelationID(nilCtx, "req-123"), "req-123", true},
		{"WithCorrelationID with empty string", logging.WithCorrelationID(context.Background(), ""), "", false},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			id, ok := logging.CorrelationIDFromContext(tc.ctx)
			if ok != tc.wantOK || id != tc.wantID {
				t.Fatalf("CorrelationIDFromContext() = (%q, %v), want (%q, %v)", id, ok, tc.wantID, tc.wantOK)
			}
		})
	}
}

func TestNewJSONLoggerLevelsAndCorrelationID(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name              string
		minLevel          slog.Level
		logLevel          slog.Level
		correlationID     string
		msg               string
		attrs             []any
		expectEmpty       bool
		wantCorrelationID string
	}{
		{
			name:              "injects correlation_id at info level",
			minLevel:          slog.LevelInfo,
			logLevel:          slog.LevelInfo,
			correlationID:     "corr-abc-42",
			msg:               "order processed",
			attrs:             []any{slog.String("order_id", "ord-9")},
			wantCorrelationID: "corr-abc-42",
		},
		{
			name:        "filters info log when logger level is warn",
			minLevel:    slog.LevelWarn,
			logLevel:    slog.LevelInfo,
			msg:         "ignored info",
			expectEmpty: true,
		},
		{
			name:     "omits correlation_id when absent from context",
			minLevel: slog.LevelWarn,
			logLevel: slog.LevelWarn,
			msg:      "disk nearly full",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			var buf bytes.Buffer
			logger := logging.NewJSONLogger(&buf, tc.minLevel)
			ctx := context.Background()
			if tc.correlationID != "" {
				ctx = logging.WithCorrelationID(ctx, tc.correlationID)
			}

			logger.Log(ctx, tc.logLevel, tc.msg, tc.attrs...)

			if tc.expectEmpty {
				if buf.Len() != 0 {
					t.Fatalf("expected log to be filtered out, got %q", buf.String())
				}
				return
			}

			var record map[string]any
			if err := json.Unmarshal(buf.Bytes(), &record); err != nil {
				t.Fatalf("invalid JSON output %q: %v", buf.String(), err)
			}
			if record["msg"] != tc.msg {
				t.Errorf("msg = %v, want %q", record["msg"], tc.msg)
			}
			if tc.wantCorrelationID != "" {
				if record[logging.CorrelationIDAttrKey] != tc.wantCorrelationID {
					t.Errorf("correlation_id = %v, want %q", record[logging.CorrelationIDAttrKey], tc.wantCorrelationID)
				}
			} else if _, exists := record[logging.CorrelationIDAttrKey]; exists {
				t.Fatalf("expected no correlation_id attribute when absent from context")
			}
		})
	}
}

func TestWithAttrsDefensiveCopyAndWithGroup(t *testing.T) {
	t.Parallel()

	var buf bytes.Buffer
	base := logging.NewCorrelationHandler(slog.NewJSONHandler(&buf, &slog.HandlerOptions{Level: slog.LevelInfo}))

	attrs := []slog.Attr{slog.String("service", "billing")}
	derived := base.WithAttrs(attrs).WithGroup("http")

	// Mutate caller's slice after WithAttrs.
	attrs[0] = slog.String("service", "mutated")

	logger := slog.New(derived)
	ctx := logging.WithCorrelationID(context.Background(), "trace-77")
	logger.InfoContext(ctx, "request handled", slog.Int("status", 200))

	var record map[string]any
	if err := json.Unmarshal(buf.Bytes(), &record); err != nil {
		t.Fatalf("invalid JSON output: %v", err)
	}
	if record["service"] != "billing" {
		t.Errorf("service = %v, want \"billing\"", record["service"])
	}
	httpGroup, ok := record["http"].(map[string]any)
	if !ok {
		t.Fatalf("expected http group object, got %T", record["http"])
	}
	if httpGroup["status"] != float64(200) {
		t.Errorf("http.status = %v, want 200", httpGroup["status"])
	}
	if httpGroup[logging.CorrelationIDAttrKey] != "trace-77" {
		t.Errorf("http.correlation_id = %v, want \"trace-77\"", httpGroup[logging.CorrelationIDAttrKey])
	}
}

func TestNilWriterAndNilHandlerFallbacks(t *testing.T) {
	t.Parallel()

	t.Run("nil writer discards safely", func(t *testing.T) {
		t.Parallel()
		logger := logging.NewJSONLogger(nil, slog.LevelDebug)
		logger.DebugContext(logging.WithCorrelationID(context.Background(), "id-1"), "discarded safely")
	})

	t.Run("nil handler falls back to enabled Info handler", func(t *testing.T) {
		t.Parallel()
		h := logging.NewCorrelationHandler(nil)
		if !h.Enabled(context.Background(), slog.LevelInfo) {
			t.Fatalf("expected default nil handler fallback to enable Info level")
		}
	})
}

type syncBuffer struct {
	mu  sync.Mutex
	buf bytes.Buffer
}

func (s *syncBuffer) Write(p []byte) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.buf.Write(p)
}

func TestConcurrentCorrelationLoggingRaceFree(t *testing.T) {
	t.Parallel()

	out := &syncBuffer{}
	logger := logging.NewJSONLogger(out, slog.LevelInfo)

	const workers = 16
	var wg sync.WaitGroup
	wg.Add(workers)
	for i := 0; i < workers; i++ {
		go func(id int) {
			defer wg.Done()
			ctx := logging.WithCorrelationID(context.Background(), "worker-"+string(rune('A'+id)))
			logger.InfoContext(ctx, "concurrent log", slog.Int("worker", id))
		}(i)
	}
	wg.Wait()

	lines := strings.Split(strings.TrimSpace(out.buf.String()), "\n")
	if len(lines) != workers {
		t.Fatalf("got %d log lines, want %d", len(lines), workers)
	}
	for _, line := range lines {
		var rec map[string]any
		if err := json.Unmarshal([]byte(line), &rec); err != nil {
			t.Fatalf("invalid JSON line %q: %v", line, err)
		}
		if rec[logging.CorrelationIDAttrKey] == "" {
			t.Fatalf("missing correlation_id in line %q", line)
		}
	}
}
