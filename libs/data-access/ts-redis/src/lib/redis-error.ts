import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import type { ErrorCode } from '@mono-magic/utils-ts-core';

/**
 * Maps an unknown Redis/Valkey client exception into a canonical {@link DataAccessError}.
 */
export function mapRedisError(
  error: unknown,
  context: string,
  provider = 'redis',
): DataAccessError {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();

  let code: ErrorCode = 'INTERNAL';
  let retryable = false;

  if (lower.includes('timeout') || lower.includes('etimedout')) {
    code = 'TIMEOUT';
    retryable = true;
  } else if (
    lower.includes('econnrefused') ||
    lower.includes('connection is closed') ||
    lower.includes('loading') ||
    lower.includes('clusterdown') ||
    lower.includes('unavailable')
  ) {
    code = 'UNAVAILABLE';
    retryable = true;
  } else if (lower.includes('noauth') || lower.includes('wrongpass') || lower.includes('auth')) {
    code = 'UNAUTHORIZED';
  } else if (lower.includes('noperm') || lower.includes('forbidden')) {
    code = 'FORBIDDEN';
  } else if (lower.includes('invalid') || lower.includes('syntax') || lower.includes('wrongtype')) {
    code = 'VALIDATION';
  }

  return {
    code,
    message: `${context}: ${rawMessage}`,
    retryable,
    details: { provider },
    cause: error,
  };
}
