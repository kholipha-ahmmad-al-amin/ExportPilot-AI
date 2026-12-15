// Shared API client: one timeout, one error shape, no silent failures.
// Every page should surface ApiError.message to the user with a retry action.
//
// Hardening rules:
// - Every request carries an X-Request-Id for end to end tracing.
// - Every mutation carries an Idempotency-Key, generated once per
//   apiFetch call, so a manual retry of the same intent can reuse the
//   key the caller passes in headers and never double-submit blindly.
// - Only idempotent GET requests auto-retry, and only on network
//   failure, 429 or 503, with backoff that honours Retry-After.
// - Mutations, timeouts and caller aborts are never auto-retried.
import {
  createIdempotencyKey,
  createRequestId,
  isMutationMethod,
  normalizeMethod,
  parseRetryAfter,
  retryDelayMs,
  shouldRetry,
  sleep,
} from './hardening';

export class ApiError extends Error {
  status: number;
  code: string;
  requestId: string;
  constructor(message: string, status = 0, code = 'network', requestId = '') {
    super(message);
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

const DEFAULT_TIMEOUT_MS = 20000;
const MAX_RETRIES = 2;

function buildHeaders(init: RequestInit, method: string, requestId: string): Headers {
  const headers = new Headers(init.headers || {});
  if (!headers.has('X-Request-Id')) headers.set('X-Request-Id', requestId);
  if (isMutationMethod(method) && !headers.has('Idempotency-Key')) {
    headers.set('Idempotency-Key', createIdempotencyKey());
  }
  const body = init.body;
  const isFormLike = typeof FormData !== 'undefined' && body instanceof FormData
    || typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams
    || typeof Blob !== 'undefined' && body instanceof Blob;
  if (body != null && !isFormLike && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

function errorMessage(status: number, detail: unknown): string {
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (status === 401) return 'Please log in again to continue.';
  if (status === 403) return 'Your role does not have access to this.';
  if (status === 429) return 'Too many requests. Wait a moment and try again.';
  if (status === 503) return 'The service is busy right now. Try again in a moment.';
  return 'The request could not be completed. Try again.';
}

async function attemptOnce<T>(
  path: string,
  init: RequestInit,
  headers: Headers,
  requestId: string,
  timeoutMs: number,
): Promise<{ data: T; retryAfterMs: number | null }> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onOuterAbort = () => controller.abort();
  init.signal?.addEventListener('abort', onOuterAbort, { once: true });
  try {
    const res = await fetch(path, {
      credentials: 'same-origin',
      ...init,
      headers,
      signal: controller.signal,
    });
    const text = await res.text();
    let data: unknown = null;
    if (text) {
      try { data = JSON.parse(text); } catch { data = text; }
    }
    if (!res.ok) {
      const detail = (data as { detail?: unknown; message?: unknown } | null)?.detail
        ?? (data as { message?: unknown } | null)?.message;
      const err = new ApiError(errorMessage(res.status, detail), res.status, `http_${res.status}`, requestId);
      (err as ApiError & { retryAfterMs?: number | null }).retryAfterMs =
        parseRetryAfter(res.headers.get('Retry-After'));
      throw err;
    }
    return { data: data as T, retryAfterMs: null };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if ((err as Error)?.name === 'AbortError') {
      if (init.signal?.aborted && !timedOut) {
        throw new ApiError('The request was cancelled.', 0, 'aborted', requestId);
      }
      throw new ApiError('The request timed out. Check your connection and try again.', 0, 'timeout', requestId);
    }
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0, 'network', requestId);
  } finally {
    window.clearTimeout(timer);
    init.signal?.removeEventListener('abort', onOuterAbort);
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  const method = normalizeMethod(init.method);
  const callerHeaders = new Headers(init.headers || {});
  const requestId = callerHeaders.get('X-Request-Id') || createRequestId();
  // Headers are built once so the request id and any idempotency key
  // stay identical across automatic GET retries.
  const headers = buildHeaders(init, method, requestId);

  for (let attempt = 0; ; attempt += 1) {
    try {
      const { data } = await attemptOnce<T>(path, init, headers, requestId, timeoutMs);
      return data;
    } catch (err) {
      const apiErr = err instanceof ApiError
        ? err
        : new ApiError('Could not reach the server. Check your connection and try again.', 0, 'network', requestId);
      const aborted = apiErr.code === 'timeout' || apiErr.code === 'aborted' || Boolean(init.signal?.aborted);
      if (!shouldRetry({ method, status: apiErr.status, attempt, maxRetries: MAX_RETRIES, aborted })) {
        throw apiErr;
      }
      const retryAfterMs = (apiErr as ApiError & { retryAfterMs?: number | null }).retryAfterMs ?? null;
      try {
        await sleep(retryDelayMs(attempt, { retryAfterMs }), init.signal ?? undefined);
      } catch {
        throw new ApiError('The request was cancelled.', 0, 'aborted', requestId);
      }
    }
  }
}

export function isAuthError(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 401 || err.status === 403);
}
