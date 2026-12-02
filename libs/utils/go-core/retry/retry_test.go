package retry_test

import (
	"context"
	"errors"
	"strings"
	"testing"
	"time"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry"
)

func TestDoOutcomes(t *testing.T) {
	t.Parallel()

	sentinelTransient := errors.New("temporary failure")
	sentinelFatal := errors.New("validation failed")
	typedErr := apperror.New(apperror.CodeUnavailable, "backend unavailable")

	tests := []struct {
		name            string
		cfg             func(recorded *[]time.Duration) retry.Config
		fn              func(attempts *int) func(context.Context) (int, error)
		wantVal         int
		wantAttempts    int
		wantErrIs       error
		wantErrAsCode   apperror.ErrorCode
		wantErrContains string
		wantDelays      []time.Duration
	}{
		{
			name: "immediate success",
			cfg: func(_ *[]time.Duration) retry.Config {
				return retry.DefaultConfig()
			},
			fn: func(attempts *int) func(context.Context) (int, error) {
				return func(context.Context) (int, error) {
					*attempts++
					return 7, nil
				}
			},
			wantVal:      7,
			wantAttempts: 1,
		},
		{
			name: "retries then succeeds with deterministic capped backoff",
			cfg: func(recorded *[]time.Duration) retry.Config {
				return retry.Config{
					MaxAttempts:  4,
					InitialDelay: 10 * time.Millisecond,
					MaxDelay:     25 * time.Millisecond,
					Multiplier:   2.0,
					JitterFactor: 0.0,
					Sleep: func(_ context.Context, d time.Duration) error {
						*recorded = append(*recorded, d)
						return nil
					},
				}
			},
			fn: func(attempts *int) func(context.Context) (int, error) {
				return func(context.Context) (int, error) {
					*attempts++
					if *attempts < 4 {
						return 0, sentinelTransient
					}
					return 42, nil
				}
			},
			wantVal:      42,
			wantAttempts: 4,
			wantDelays: []time.Duration{
				10 * time.Millisecond,
				20 * time.Millisecond,
				25 * time.Millisecond,
			},
		},
		{
			name: "exhausts attempts and wraps last error with %w",
			cfg: func(_ *[]time.Duration) retry.Config {
				return retry.Config{
					MaxAttempts: 3,
					Sleep:       func(context.Context, time.Duration) error { return nil },
				}
			},
			fn: func(attempts *int) func(context.Context) (int, error) {
				return func(context.Context) (int, error) {
					*attempts++
					return 0, typedErr
				}
			},
			wantAttempts:    3,
			wantErrIs:       typedErr,
			wantErrAsCode:   apperror.CodeUnavailable,
			wantErrContains: "exhausted 3 attempts",
		},
		{
			name: "stops immediately when ShouldRetry returns false and wraps with %w",
			cfg: func(_ *[]time.Duration) retry.Config {
				return retry.Config{
					MaxAttempts: 5,
					ShouldRetry: func(err error) bool { return !errors.Is(err, sentinelFatal) },
					Sleep:       func(context.Context, time.Duration) error { return nil },
				}
			},
			fn: func(attempts *int) func(context.Context) (int, error) {
				return func(context.Context) (int, error) {
					*attempts++
					return 0, sentinelFatal
				}
			},
			wantAttempts:    1,
			wantErrIs:       sentinelFatal,
			wantErrContains: "non-retryable error",
		},
		{
			name: "nil operation function returns ErrNilFunc",
			cfg: func(_ *[]time.Duration) retry.Config {
				return retry.DefaultConfig()
			},
			fn: func(_ *int) func(context.Context) (int, error) {
				return nil
			},
			wantAttempts: 0,
			wantErrIs:    retry.ErrNilFunc,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			var recordedDelays []time.Duration
			attempts := 0
			val, err := retry.Do(context.Background(), tc.cfg(&recordedDelays), tc.fn(&attempts))

			if tc.wantErrIs != nil {
				if !errors.Is(err, tc.wantErrIs) {
					t.Fatalf("got err %v, want errors.Is(_, %v)", err, tc.wantErrIs)
				}
				if tc.wantErrContains != "" && !strings.Contains(err.Error(), tc.wantErrContains) {
					t.Errorf("err.Error() = %q, want substring %q", err.Error(), tc.wantErrContains)
				}
				if tc.wantErrAsCode != "" {
					var extracted *apperror.AppError
					if !errors.As(err, &extracted) {
						t.Fatalf("errors.As failed to extract *apperror.AppError from %v", err)
					}
					if extracted.Code != tc.wantErrAsCode {
						t.Errorf("extracted.Code = %q, want %q", extracted.Code, tc.wantErrAsCode)
					}
				}
			} else if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}

			if val != tc.wantVal || attempts != tc.wantAttempts {
				t.Fatalf("got (val=%d, attempts=%d), want (val=%d, attempts=%d)", val, attempts, tc.wantVal, tc.wantAttempts)
			}

			if tc.wantDelays != nil {
				if len(recordedDelays) != len(tc.wantDelays) {
					t.Fatalf("recorded %d delays, want %d", len(recordedDelays), len(tc.wantDelays))
				}
				for i, want := range tc.wantDelays {
					if recordedDelays[i] != want {
						t.Errorf("delay[%d] = %v, want %v", i, recordedDelays[i], want)
					}
				}
			}
		})
	}
}

func TestDoNilContextFallback(t *testing.T) {
	t.Parallel()

	// Passing nil context should safely fall back to context.Background().
	var nilCtx context.Context
	val, err := retry.Do(nilCtx, retry.DefaultConfig(), func(ctx context.Context) (string, error) {
		if ctx == nil {
			t.Error("expected non-nil context inside fn")
		}
		return "done", nil
	})
	if err != nil || val != "done" {
		t.Fatalf("got (%q, %v), want (\"done\", nil)", val, err)
	}
}

func TestDoHonorsContextCancellation(t *testing.T) {
	t.Parallel()

	t.Run("already canceled before start", func(t *testing.T) {
		t.Parallel()
		ctx, cancel := context.WithCancel(context.Background())
		cancel()

		calls := 0
		_, err := retry.Do(ctx, retry.DefaultConfig(), func(ctx context.Context) (int, error) {
			calls++
			return 0, nil
		})
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("got err %v, want context.Canceled", err)
		}
		if !strings.Contains(err.Error(), "before start") {
			t.Errorf("err.Error() = %q, want context wrapping message", err.Error())
		}
		if calls != 0 {
			t.Fatalf("calls = %d, want 0", calls)
		}
	})

	t.Run("canceled during operation", func(t *testing.T) {
		t.Parallel()
		ctx, cancel := context.WithCancel(context.Background())

		calls := 0
		_, err := retry.Do(ctx, retry.Config{
			MaxAttempts: 5,
			Sleep:       func(context.Context, time.Duration) error { return nil },
		}, func(ctx context.Context) (int, error) {
			calls++
			cancel()
			return 0, errors.New("boom")
		})
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("got err %v, want context.Canceled", err)
		}
		if !strings.Contains(err.Error(), "on attempt 1") {
			t.Errorf("err.Error() = %q, want attempt wrapping message", err.Error())
		}
		if calls != 1 {
			t.Fatalf("calls = %d, want 1", calls)
		}
	})

	t.Run("canceled during real default sleep", func(t *testing.T) {
		t.Parallel()
		ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
		defer cancel()

		cfg := retry.Config{
			MaxAttempts:  5,
			InitialDelay: 5 * time.Second,
			MaxDelay:     5 * time.Second,
			JitterFactor: 0,
		}
		start := time.Now()
		_, err := retry.Do(ctx, cfg, func(ctx context.Context) (int, error) {
			return 0, errors.New("transient")
		})
		if !errors.Is(err, context.DeadlineExceeded) {
			t.Fatalf("got err %v, want context.DeadlineExceeded", err)
		}
		if !strings.Contains(err.Error(), "backoff wait aborted") {
			t.Errorf("err.Error() = %q, want backoff wait wrapping message", err.Error())
		}
		if elapsed := time.Since(start); elapsed > time.Second {
			t.Fatalf("sleep did not abort promptly on deadline: elapsed=%v", elapsed)
		}
	})

	t.Run("real default sleep completes normally", func(t *testing.T) {
		t.Parallel()
		attempts := 0
		cfg := retry.Config{
			MaxAttempts:  2,
			InitialDelay: 2 * time.Millisecond,
			MaxDelay:     5 * time.Millisecond,
			JitterFactor: 0,
		}
		val, err := retry.Do(context.Background(), cfg, func(ctx context.Context) (string, error) {
			attempts++
			if attempts == 1 {
				return "", errors.New("retry me")
			}
			return "recovered", nil
		})
		if err != nil || val != "recovered" {
			t.Fatalf("got (%q, %v), want (\"recovered\", nil)", val, err)
		}
	})
}

func TestComputeDelayEdgeCasesAndJitter(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name    string
		attempt int
		cfg     retry.Config
		want    time.Duration
	}{
		{
			name:    "min jitter with MaxDelay clamped to InitialDelay and attempt < 1",
			attempt: 0,
			cfg: retry.Config{
				InitialDelay: 100 * time.Millisecond,
				MaxDelay:     50 * time.Millisecond,
				Multiplier:   2.0,
				JitterFactor: 0.5,
				RandFloat64:  func() float64 { return 0.0 },
			},
			want: 50 * time.Millisecond,
		},
		{
			name:    "max jitter at attempt 1",
			attempt: 1,
			cfg: retry.Config{
				InitialDelay: 100 * time.Millisecond,
				MaxDelay:     50 * time.Millisecond,
				Multiplier:   2.0,
				JitterFactor: 0.5,
				RandFloat64:  func() float64 { return 1.0 },
			},
			want: 150 * time.Millisecond,
		},
		{
			name:    "out-of-range JitterFactor and negative RandFloat64 clamped to 0",
			attempt: 1,
			cfg: retry.Config{
				InitialDelay: 100 * time.Millisecond,
				MaxDelay:     200 * time.Millisecond,
				Multiplier:   2.0,
				JitterFactor: 5.0,
				RandFloat64:  func() float64 { return -0.5 },
			},
			want: 0,
		},
		{
			name:    "out-of-range JitterFactor and high RandFloat64 clamped to 2x",
			attempt: 1,
			cfg: retry.Config{
				InitialDelay: 100 * time.Millisecond,
				MaxDelay:     200 * time.Millisecond,
				Multiplier:   2.0,
				JitterFactor: 5.0,
				RandFloat64:  func() float64 { return 2.5 },
			},
			want: 200 * time.Millisecond,
		},
		{
			name:    "negative JitterFactor clamped to 0 and huge exponent capped at MaxDelay",
			attempt: 1000,
			cfg: retry.Config{
				InitialDelay: 10 * time.Millisecond,
				MaxDelay:     500 * time.Millisecond,
				Multiplier:   10.0,
				JitterFactor: -1.0,
			},
			want: 500 * time.Millisecond,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			if got := retry.ComputeDelay(tc.attempt, tc.cfg); got != tc.want {
				t.Fatalf("ComputeDelay(%d) = %v, want %v", tc.attempt, got, tc.want)
			}
		})
	}
}
