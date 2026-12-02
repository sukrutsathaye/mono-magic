package apperror_test

import (
	"encoding/json"
	"errors"
	"fmt"
	"testing"

	"github.com/sukrutsathaye/mono-magic/libs/utils/go-core/apperror"
)

func TestDefaultRetryable(t *testing.T) {
	t.Parallel()

	cases := []struct {
		name      string
		code      apperror.ErrorCode
		retryable bool
	}{
		{"validation", apperror.CodeValidation, false},
		{"not found", apperror.CodeNotFound, false},
		{"unauthorized", apperror.CodeUnauthorized, false},
		{"forbidden", apperror.CodeForbidden, false},
		{"conflict", apperror.CodeConflict, false},
		{"rate limited", apperror.CodeRateLimited, true},
		{"timeout", apperror.CodeTimeout, true},
		{"unavailable", apperror.CodeUnavailable, true},
		{"internal", apperror.CodeInternal, false},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			if got := apperror.DefaultRetryable(tc.code); got != tc.retryable {
				t.Errorf("DefaultRetryable(%q) = %v, want %v", tc.code, got, tc.retryable)
			}
		})
	}
}

func TestNewAndWrap(t *testing.T) {
	t.Parallel()

	sentinel := errors.New("db connection refused")

	tests := []struct {
		name          string
		build         func() *apperror.AppError
		wantCode      apperror.ErrorCode
		wantRetryable bool
		wantErrorStr  string
		wantCause     error
	}{
		{
			name: "Wrap with explicit WithRetryable(false) and nil option ignored",
			build: func() *apperror.AppError {
				return apperror.Wrap(
					apperror.CodeUnavailable,
					"database unavailable",
					sentinel,
					nil,
					apperror.WithRetryable(false),
				)
			},
			wantCode:      apperror.CodeUnavailable,
			wantRetryable: false,
			wantErrorStr:  "[UNAVAILABLE] database unavailable: db connection refused",
			wantCause:     sentinel,
		},
		{
			name: "New without cause",
			build: func() *apperror.AppError {
				return apperror.New(apperror.CodeNotFound, "user not found")
			},
			wantCode:      apperror.CodeNotFound,
			wantRetryable: false,
			wantErrorStr:  "[NOT_FOUND] user not found",
			wantCause:     nil,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			err := tc.build()
			if err.Code != tc.wantCode {
				t.Fatalf("Code = %q, want %q", err.Code, tc.wantCode)
			}
			if err.Retryable != tc.wantRetryable {
				t.Fatalf("Retryable = %v, want %v", err.Retryable, tc.wantRetryable)
			}
			if got := err.Error(); got != tc.wantErrorStr {
				t.Fatalf("Error() = %q, want %q", got, tc.wantErrorStr)
			}
			if tc.wantCause != nil {
				if !errors.Is(err, tc.wantCause) {
					t.Fatalf("errors.Is(err, sentinel) = false, want true")
				}
			} else if err.Unwrap() != nil {
				t.Fatalf("Unwrap() = %v, want nil", err.Unwrap())
			}
		})
	}
}

func TestDetailsDefensiveCloning(t *testing.T) {
	t.Parallel()

	t.Run("nested maps and slices are isolated from caller and CloneDetails mutations", func(t *testing.T) {
		t.Parallel()

		input := map[string]any{
			"field": "email",
			"nested": map[string]any{
				"min": 3,
			},
			"items": []any{"a", map[string]any{"k": "v"}},
		}

		err := apperror.New(apperror.CodeValidation, "invalid input", apperror.WithDetails(input))

		// Mutate original input after construction.
		input["field"] = "mutated"
		input["nested"].(map[string]any)["min"] = 99
		input["items"].([]any)[0] = "z"
		input["items"].([]any)[1].(map[string]any)["k"] = "mutated"

		cloned := err.CloneDetails()
		if cloned["field"] != "email" {
			t.Fatalf("Details[field] mutated to %v", cloned["field"])
		}
		if cloned["nested"].(map[string]any)["min"] != 3 {
			t.Fatalf("Details[nested][min] mutated to %v", cloned["nested"].(map[string]any)["min"])
		}
		if cloned["items"].([]any)[0] != "a" {
			t.Fatalf("Details[items][0] mutated to %v", cloned["items"].([]any)[0])
		}
		if cloned["items"].([]any)[1].(map[string]any)["k"] != "v" {
			t.Fatalf("Details[items][1][k] mutated to %v", cloned["items"].([]any)[1].(map[string]any)["k"])
		}

		// Mutate CloneDetails result and verify err.Details is unaffected.
		cloned["field"] = "mutated-again"
		if err.Details["field"] != "email" {
			t.Fatalf("err.Details mutated via CloneDetails")
		}
	})

	t.Run("nil details map stays nil", func(t *testing.T) {
		t.Parallel()
		nilDetailsErr := apperror.New(apperror.CodeInternal, "boom", apperror.WithDetails(nil))
		if nilDetailsErr.CloneDetails() != nil {
			t.Fatalf("CloneDetails() = %v, want nil", nilDetailsErr.CloneDetails())
		}
	})

	t.Run("nil []any slice stays nil", func(t *testing.T) {
		t.Parallel()
		var nilSlice []any
		nilSliceErr := apperror.New(apperror.CodeInternal, "boom", apperror.WithDetails(map[string]any{"s": nilSlice}))
		if got, ok := nilSliceErr.Details["s"].([]any); !ok || got != nil {
			t.Fatalf("expected nil []any slice to stay nil, got %#v", nilSliceErr.Details["s"])
		}
	})
}

func TestErrorsIsAsAndHelpers(t *testing.T) {
	t.Parallel()

	root := errors.New("socket timeout")
	appErr := apperror.Wrap(apperror.CodeTimeout, "upstream timed out", root)
	wrapped := fmt.Errorf("request failed: %w", appErr)

	isCases := []struct {
		name   string
		err    error
		target error
		want   bool
	}{
		{"matches by Code", wrapped, &apperror.AppError{Code: apperror.CodeTimeout}, true},
		{"matches by Code and Message", wrapped, &apperror.AppError{Code: apperror.CodeTimeout, Message: "upstream timed out"}, true},
		{"rejects mismatched Message", wrapped, &apperror.AppError{Code: apperror.CodeTimeout, Message: "different"}, false},
		{"rejects mismatched Code", wrapped, &apperror.AppError{Code: apperror.CodeNotFound}, false},
		{"rejects non-AppError", appErr, errors.New("other"), false},
		{"rejects typed nil *AppError", appErr, (*apperror.AppError)(nil), false},
	}

	for _, tc := range isCases {
		t.Run("errors.Is/"+tc.name, func(t *testing.T) {
			t.Parallel()
			if got := errors.Is(tc.err, tc.target); got != tc.want {
				t.Fatalf("errors.Is(%v, %v) = %v, want %v", tc.err, tc.target, got, tc.want)
			}
		})
	}

	t.Run("errors.As extracts *AppError", func(t *testing.T) {
		t.Parallel()
		var extracted *apperror.AppError
		if !errors.As(wrapped, &extracted) {
			t.Fatalf("errors.As failed to extract *AppError")
		}
		if extracted.Code != apperror.CodeTimeout {
			t.Fatalf("extracted.Code = %q, want %q", extracted.Code, apperror.CodeTimeout)
		}
	})

	helperCases := []struct {
		name          string
		err           error
		checkCode     apperror.ErrorCode
		wantIsCode    bool
		wantRetryable bool
	}{
		{"wrapped timeout matches timeout and is retryable", wrapped, apperror.CodeTimeout, true, true},
		{"wrapped timeout does not match conflict", wrapped, apperror.CodeConflict, false, true},
		{"plain error matches no code and is not retryable", errors.New("plain"), apperror.CodeInternal, false, false},
	}

	for _, tc := range helperCases {
		t.Run("helpers/"+tc.name, func(t *testing.T) {
			t.Parallel()
			if got := apperror.IsCode(tc.err, tc.checkCode); got != tc.wantIsCode {
				t.Errorf("IsCode = %v, want %v", got, tc.wantIsCode)
			}
			if got := apperror.IsRetryable(tc.err); got != tc.wantRetryable {
				t.Errorf("IsRetryable = %v, want %v", got, tc.wantRetryable)
			}
		})
	}
}

func TestMarshalJSONAndEnvelope(t *testing.T) {
	t.Parallel()

	err := apperror.Wrap(
		apperror.CodeRateLimited,
		"too many requests",
		errors.New("quota exceeded"),
		apperror.WithDetails(map[string]any{"retry_after_sec": 30}),
	)

	raw, marshalErr := json.Marshal(err)
	if marshalErr != nil {
		t.Fatalf("json.Marshal failed: %v", marshalErr)
	}

	var env apperror.Envelope
	if unmarshalErr := json.Unmarshal(raw, &env); unmarshalErr != nil {
		t.Fatalf("json.Unmarshal failed: %v", unmarshalErr)
	}

	if env.Code != apperror.CodeRateLimited {
		t.Errorf("env.Code = %q, want %q", env.Code, apperror.CodeRateLimited)
	}
	if env.Message != "too many requests" {
		t.Errorf("env.Message = %q", env.Message)
	}
	if !env.Retryable {
		t.Errorf("env.Retryable = false, want true")
	}
	if env.Cause != "quota exceeded" {
		t.Errorf("env.Cause = %q, want %q", env.Cause, "quota exceeded")
	}
	if env.Details["retry_after_sec"] != float64(30) {
		t.Errorf("env.Details[retry_after_sec] = %v, want 30", env.Details["retry_after_sec"])
	}
}

func TestNilReceiverSafety(t *testing.T) {
	t.Parallel()

	var nilErr *apperror.AppError

	tests := []struct {
		name  string
		check func(t *testing.T)
	}{
		{
			name: "Error returns empty string",
			check: func(t *testing.T) {
				if nilErr.Error() != "" {
					t.Errorf("nilErr.Error() = %q, want empty", nilErr.Error())
				}
			},
		},
		{
			name: "Unwrap returns nil",
			check: func(t *testing.T) {
				if nilErr.Unwrap() != nil {
					t.Errorf("nilErr.Unwrap() = %v, want nil", nilErr.Unwrap())
				}
			},
		},
		{
			name: "Is(nil) returns true and Is(non-nil) returns false",
			check: func(t *testing.T) {
				if !nilErr.Is(nil) {
					t.Errorf("nilErr.Is(nil) = false, want true")
				}
				if nilErr.Is(errors.New("x")) {
					t.Errorf("nilErr.Is(non-nil) = true, want false")
				}
			},
		},
		{
			name: "CloneDetails returns nil",
			check: func(t *testing.T) {
				if nilErr.CloneDetails() != nil {
					t.Errorf("nilErr.CloneDetails() = %v, want nil", nilErr.CloneDetails())
				}
			},
		},
		{
			name: "ToEnvelope returns zero value",
			check: func(t *testing.T) {
				if env := nilErr.ToEnvelope(); env.Code != "" || env.Message != "" {
					t.Errorf("nilErr.ToEnvelope() = %+v, want zero", env)
				}
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			tc.check(t)
		})
	}
}
