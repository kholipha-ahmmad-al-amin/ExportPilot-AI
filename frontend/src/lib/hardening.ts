// Production utilities shared across the six roles and three services.
// Pure helpers first, browser helpers guarded so server or test imports
// never throw. Estimates stay labelled by callers; these only format,
// guard and decide.

export type Lang = 'bn' | 'en';

const localeOf = (lang: Lang): string => (lang === 'bn' ? 'bn-BD' : 'en-US');

export const clamp = (value: number, min: number, max: number): number =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

// ---------------------------------------------------------------- ids

let idCounter = 0;

function randomToken(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  if (c && typeof c.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    c.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/** Request id for tracing one call end to end. Safe to log. */
export const createRequestId = (): string => randomToken();

/** Idempotency key for one mutation attempt set. Reuse it on manual retry of the same intent, never across different intents. */
export const createIdempotencyKey = (): string => randomToken();

/** DOM id safe for aria-describedby, aria-labelledby and label htmlFor. */
export function ariaId(prefix = 'ep'): string {
  const clean = prefix.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'ep';
  idCounter += 1;
  return `${clean}-${idCounter.toString(36)}-${randomToken().slice(0, 8)}`;
}

/** Join id lists for aria-describedby, dropping blanks and duplicates. */
export function describedBy(...ids: Array<string | null | undefined | false>): string | undefined {
  const unique = Array.from(new Set(ids.filter((id): id is string => Boolean(id && id.trim()))));
  return unique.length ? unique.join(' ') : undefined;
}

// ------------------------------------------------------- safe return path

/**
 * Accept only same-origin absolute paths as a post-login return target.
 * Rejects protocol-relative, backslash, control character, scheme and
 * login-loop targets. Role checks stay in access.ts loginDestination.
 */
export function safeReturnPath(
  requested: string | null | undefined,
  fallback = '/',
  blockedPaths: readonly string[] = ['/login', '/register'],
): string {
  if (!requested || typeof requested !== 'string') return fallback;
  const value = requested.trim();
  if (!value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u0020\u007f]/.test(value)) return fallback;
  try {
    const parsed = new URL(value, 'https://workspace.invalid');
    if (parsed.origin !== 'https://workspace.invalid') return fallback;
    const path = parsed.pathname.replace(/\/+$/, '') || '/';
    if (blockedPaths.includes(path)) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

// ------------------------------------------------------------ retry policy

export const IDEMPOTENT_METHODS = ['GET', 'HEAD', 'OPTIONS'] as const;
export const MUTATION_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'] as const;

export const normalizeMethod = (method: string | null | undefined): string =>
  (method || 'GET').toUpperCase();

export const isIdempotentMethod = (method: string | null | undefined): boolean =>
  (IDEMPOTENT_METHODS as readonly string[]).includes(normalizeMethod(method));

export const isMutationMethod = (method: string | null | undefined): boolean =>
  (MUTATION_METHODS as readonly string[]).includes(normalizeMethod(method));

export type RetryDecisionInput = {
  method?: string | null;
  /** HTTP status when a response arrived, null or 0 for a network failure. */
  status?: number | null;
  /** Zero-based attempt that just failed. */
  attempt: number;
  maxRetries?: number;
  /** True when the caller aborted or the request timed out. Never retried. */
  aborted?: boolean;
};

/**
 * Retry only idempotent GET requests, only on network failure, 429 or 503.
 * Mutations are never auto-retried, even with an idempotency key, so a
 * slow success is never doubled by the client.
 */
export function shouldRetry({ method, status, attempt, maxRetries = 2, aborted = false }: RetryDecisionInput): boolean {
  if (aborted || attempt >= maxRetries) return false;
  if (normalizeMethod(method) !== 'GET') return false;
  return status == null || status === 0 || status === 429 || status === 503;
}

/** Parse a Retry-After header in seconds or HTTP-date form. Returns ms or null. */
export function parseRetryAfter(header: string | null | undefined, now = Date.now()): number | null {
  if (!header) return null;
  const seconds = Number(header.trim());
  if (Number.isFinite(seconds) && seconds >= 0) return Math.round(seconds * 1000);
  const date = Date.parse(header);
  if (!Number.isNaN(date)) return Math.max(0, date - now);
  return null;
}

/** Exponential backoff with bounded jitter. Retry-After wins when present. */
export function retryDelayMs(
  attempt: number,
  options: { baseMs?: number; maxMs?: number; retryAfterMs?: number | null; random?: () => number } = {},
): number {
  const { baseMs = 400, maxMs = 8000, retryAfterMs = null, random = Math.random } = options;
  if (retryAfterMs != null && Number.isFinite(retryAfterMs)) return clamp(retryAfterMs, 0, 30000);
  const exponential = Math.min(maxMs, baseMs * 2 ** Math.max(0, attempt));
  const jitter = exponential * 0.25 * clamp(random(), 0, 1);
  return Math.round(exponential + jitter);
}

export const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, Math.max(0, ms));
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

// ------------------------------------------------------------- query string

export type QueryValue = string | number | boolean | null | undefined | Array<string | number | boolean>;

/** Build a query string without a leading question mark. Blanks are dropped, false and 0 are kept. */
export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value == null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) if (item !== '') search.append(key, String(item));
    } else {
      search.set(key, String(value));
    }
  }
  return search.toString();
}

export function withQuery(path: string, params: Record<string, QueryValue>): string {
  const query = buildQuery(params);
  if (!query) return path;
  return `${path}${path.includes('?') ? '&' : '?'}${query}`;
}

/** Parse a query string or full path into single values and repeated values. */
export function parseQuery(input: string): Record<string, string | string[]> {
  const raw = input.includes('?') ? input.slice(input.indexOf('?') + 1) : input.replace(/^\?/, '');
  const search = new URLSearchParams(raw.split('#')[0]);
  const out: Record<string, string | string[]> = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    out[key] = all.length > 1 ? all : all[0];
  }
  return out;
}

export function queryNumber(params: Record<string, string | string[]>, key: string, fallback: number): number {
  const raw = params[key];
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isFinite(value) ? value : fallback;
}

export function queryBoolean(params: Record<string, string | string[]>, key: string, fallback = false): boolean {
  const raw = params[key];
  const value = (Array.isArray(raw) ? raw[0] : raw)?.toLowerCase();
  if (value === 'true' || value === '1' || value === 'yes') return true;
  if (value === 'false' || value === '0' || value === 'no') return false;
  return fallback;
}

// ------------------------------------------------------- number and money

export function formatNumberLocale(
  value: number | null | undefined,
  lang: Lang = 'en',
  options: Intl.NumberFormatOptions = {},
): string {
  if (value == null || !Number.isFinite(value)) return '-';
  return new Intl.NumberFormat(localeOf(lang), options).format(value);
}

export function formatCompactNumber(value: number | null | undefined, lang: Lang = 'en'): string {
  return formatNumberLocale(value, lang, { notation: 'compact', maximumFractionDigits: 1 });
}

export function formatPercent(value: number | null | undefined, lang: Lang = 'en', fractionDigits = 0): string {
  if (value == null || !Number.isFinite(value)) return '-';
  return new Intl.NumberFormat(localeOf(lang), {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/**
 * Currency with an explicit code, for example BDT or USD. Bangla output
 * keeps Bangla digits. Callers label estimates as estimates.
 */
export function formatCurrency(
  value: number | null | undefined,
  currency = 'BDT',
  lang: Lang = 'en',
  options: { fractionDigits?: number } = {},
): string {
  if (value == null || !Number.isFinite(value)) return '-';
  const code = currency.toUpperCase();
  const fractionDigits = options.fractionDigits ?? (code === 'BDT' ? 0 : 2);
  try {
    return new Intl.NumberFormat(localeOf(lang), {
      style: 'currency',
      currency: code,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  } catch {
    return `${formatNumberLocale(value, lang, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })} ${code}`;
  }
}

// ------------------------------------------------------------ date and time

const toDate = (value: string | number | Date | null | undefined): Date | null => {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function formatDateLocale(
  value: string | number | Date | null | undefined,
  lang: Lang = 'en',
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string {
  const date = toDate(value);
  if (!date) return '-';
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', options).format(date);
}

export function formatDateTimeLocale(value: string | number | Date | null | undefined, lang: Lang = 'en'): string {
  return formatDateLocale(value, lang, {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 86400000],
  ['month', 30 * 86400000],
  ['week', 7 * 86400000],
  ['day', 86400000],
  ['hour', 3600000],
  ['minute', 60000],
  ['second', 1000],
];

/** Relative time in Bangla or English, for example 3 days ago. */
export function formatRelativeTime(
  value: string | number | Date | null | undefined,
  lang: Lang = 'en',
  now: number = Date.now(),
): string {
  const date = toDate(value);
  if (!date) return '-';
  const diff = date.getTime() - now;
  const formatter = new Intl.RelativeTimeFormat(localeOf(lang), { numeric: 'auto' });
  for (const [unit, ms] of RELATIVE_UNITS) {
    if (Math.abs(diff) >= ms || unit === 'second') {
      return formatter.format(Math.round(diff / ms), unit);
    }
  }
  return formatter.format(0, 'second');
}

// -------------------------------------------------------- grapheme handling

type SegmenterLike = { segment(input: string): Iterable<{ segment: string }> };

function segmenter(): SegmenterLike | null {
  const ctor = (Intl as unknown as { Segmenter?: new (locale: string, opts: object) => SegmenterLike }).Segmenter;
  try {
    return ctor ? new ctor('bn', { granularity: 'grapheme' }) : null;
  } catch {
    return null;
  }
}

/** Split into user-perceived characters so Bangla conjuncts never break. */
export function graphemes(text: string): string[] {
  if (!text) return [];
  const seg = segmenter();
  if (seg) return Array.from(seg.segment(text), (part) => part.segment);
  return Array.from(text);
}

export const graphemeLength = (text: string): number => graphemes(text).length;

/** Truncate by grapheme count, not UTF-16 units. The ellipsis counts as one. */
export function truncateGraphemes(text: string, max: number, ellipsis = '...'): string {
  if (max <= 0) return '';
  const parts = graphemes(text);
  if (parts.length <= max) return text;
  const keep = Math.max(0, max - graphemeLength(ellipsis));
  return `${parts.slice(0, keep).join('').trimEnd()}${ellipsis}`;
}

// --------------------------------------------------------------- pagination

export type PaginationItem = number | 'ellipsis';

export const clampPage = (page: number, totalPages: number): number =>
  clamp(Math.trunc(page) || 1, 1, Math.max(1, Math.trunc(totalPages) || 1));

/** Page window with ellipses, for example 1, ellipsis, 8, 9, 10, ellipsis, 40. */
export function paginationWindow(current: number, totalPages: number, siblings = 1): PaginationItem[] {
  const total = Math.max(1, Math.trunc(totalPages) || 1);
  const page = clampPage(current, total);
  const span = Math.max(0, Math.trunc(siblings));
  const pages = new Set<number>([1, total]);
  for (let p = page - span; p <= page + span; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const out: PaginationItem[] = [];
  let previous = 0;
  for (const p of sorted) {
    if (previous && p - previous > 1) out.push('ellipsis');
    out.push(p);
    previous = p;
  }
  return out;
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): {
  pageItems: T[]; page: number; totalPages: number; total: number; from: number; to: number;
} {
  const size = Math.max(1, Math.trunc(pageSize) || 1);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = clampPage(page, totalPages);
  const start = (safePage - 1) * size;
  const pageItems = items.slice(start, start + size);
  return {
    pageItems,
    page: safePage,
    totalPages,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + pageItems.length,
  };
}

// ------------------------------------------------------------ sort and filter

export type SortDirection = 'asc' | 'desc';

/**
 * Stable sort by a key selector. Null and blank values always go last,
 * strings compare with Bangla or English collation, numbers numerically.
 */
export function sortBy<T>(
  items: readonly T[],
  selector: (item: T) => string | number | null | undefined,
  direction: SortDirection = 'asc',
  lang: Lang = 'en',
): T[] {
  const collator = new Intl.Collator(localeOf(lang), { numeric: true, sensitivity: 'base' });
  const sign = direction === 'desc' ? -1 : 1;
  return items
    .map((item, index) => ({ item, index, key: selector(item) }))
    .sort((a, b) => {
      const aBlank = a.key == null || a.key === '';
      const bBlank = b.key == null || b.key === '';
      if (aBlank && bBlank) return a.index - b.index;
      if (aBlank) return 1;
      if (bBlank) return -1;
      const compared = typeof a.key === 'number' && typeof b.key === 'number'
        ? a.key - b.key
        : collator.compare(String(a.key), String(b.key));
      return compared === 0 ? a.index - b.index : compared * sign;
    })
    .map((entry) => entry.item);
}

const normalizeSearch = (value: string): string =>
  value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();

/** Every word in the query must appear in one of the selected fields. */
export function filterByQuery<T>(
  items: readonly T[],
  query: string,
  fields: (item: T) => Array<string | number | null | undefined>,
): T[] {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (!words.length) return [...items];
  return items.filter((item) => {
    const haystack = normalizeSearch(fields(item).filter((f) => f != null).join(' '));
    return words.every((word) => haystack.includes(word));
  });
}

export function uniqueBy<T, K>(items: readonly T[], selector: (item: T) => K): T[] {
  const seen = new Set<K>();
  return items.filter((item) => {
    const key = selector(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function groupBy<T, K extends string>(items: readonly T[], selector: (item: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const item of items) {
    const key = selector(item);
    (out[key] ||= []).push(item);
  }
  return out;
}

// ------------------------------------------------------------- safe storage

const memoryStore = new Map<string, string>();

function webStorage(kind: 'local' | 'session'): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    const store = kind === 'local' ? window.localStorage : window.sessionStorage;
    const probe = '__ep_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

export type SafeStorage = {
  get<T>(key: string, fallback: T): T;
  set(key: string, value: unknown): boolean;
  remove(key: string): void;
};

/**
 * JSON storage that never throws on quota, privacy mode or corrupt data.
 * Falls back to memory for the session. Never store tokens or passwords.
 */
export function createSafeStorage(prefix = 'exportpilot', kind: 'local' | 'session' = 'local'): SafeStorage {
  const namespaced = (key: string) => `${prefix}:${key}`;
  return {
    get<T>(key: string, fallback: T): T {
      try {
        const raw = webStorage(kind)?.getItem(namespaced(key)) ?? memoryStore.get(namespaced(key)) ?? null;
        if (raw == null) return fallback;
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    set(key: string, value: unknown): boolean {
      try {
        const raw = JSON.stringify(value);
        const store = webStorage(kind);
        if (store) store.setItem(namespaced(key), raw);
        else memoryStore.set(namespaced(key), raw);
        return true;
      } catch {
        try {
          memoryStore.set(namespaced(key), JSON.stringify(value));
          return true;
        } catch {
          return false;
        }
      }
    },
    remove(key: string): void {
      try {
        webStorage(kind)?.removeItem(namespaced(key));
      } catch {
        // Storage may be unavailable. Memory copy is still cleared below.
      }
      memoryStore.delete(namespaced(key));
    },
  };
}

export const safeStorage = createSafeStorage();

// ---------------------------------------------------------------- clipboard

/**
 * Copy text with a fallback for older browsers and non-secure contexts.
 * Returns false instead of throwing so callers can show the text to copy
 * by hand. Must be called from a user gesture for the fallback path.
 */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea path.
  }
  try {
    if (typeof document === 'undefined') return false;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

// ----------------------------------------------------------------- download

/** Safe download filename: keeps Bangla letters, strips path and shell marks. */
export function safeDownloadFilename(name: string, fallback = 'exportpilot-download'): string {
  const cleaned = name
    .normalize('NFKC')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^\.+|-+$/g, '')
    .slice(0, 120);
  return cleaned || fallback;
}

export function downloadBlob(blob: Blob, filename: string): boolean {
  try {
    if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeDownloadFilename(filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------ keyboard guard

/** True when the event target is a field where typing should win over shortcuts. */
export function isTypingTarget(target: EventTarget | null | undefined): boolean {
  if (!target || typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName.toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag !== 'input') return false;
  const type = (target as HTMLInputElement).type.toLowerCase();
  return !['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'range', 'color'].includes(type);
}

/**
 * Guard for single-key and modified shortcuts. By default shortcuts do
 * not fire while typing, during IME composition, or with a modifier the
 * caller did not ask for.
 */
export function shouldHandleShortcut(
  event: Pick<KeyboardEvent, 'key' | 'target' | 'metaKey' | 'ctrlKey' | 'altKey' | 'isComposing' | 'defaultPrevented'>,
  options: { allowWhileTyping?: boolean; requireModifier?: boolean } = {},
): boolean {
  if (event.defaultPrevented || event.isComposing) return false;
  if (!options.allowWhileTyping && isTypingTarget(event.target)) return false;
  const hasModifier = event.metaKey || event.ctrlKey || event.altKey;
  if (options.requireModifier && !hasModifier) return false;
  if (!options.requireModifier && hasModifier && event.key.length === 1) return false;
  return true;
}

export const isActivationKey = (key: string): boolean => key === 'Enter' || key === ' ' || key === 'Spacebar';
export const isEscapeKey = (key: string): boolean => key === 'Escape' || key === 'Esc';

// --------------------------------------------------- motion and connectivity

export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function onReducedMotionChange(listener: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handler = (event: MediaQueryListEvent) => listener(event.matches);
  query.addEventListener?.('change', handler);
  return () => query.removeEventListener?.('change', handler);
}

export const isOnline = (): boolean =>
  typeof navigator === 'undefined' ? true : navigator.onLine !== false;

export function onOnlineChange(listener: (online: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const up = () => listener(true);
  const down = () => listener(false);
  window.addEventListener('online', up);
  window.addEventListener('offline', down);
  return () => {
    window.removeEventListener('online', up);
    window.removeEventListener('offline', down);
  };
}

// ------------------------------------------------------------ canonical urls

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];

/** Canonical path: one leading slash, no trailing slash except root, no tracking params, sorted query. */
export function normalizeCanonicalPath(path: string): string {
  try {
    const parsed = new URL(path || '/', 'https://workspace.invalid');
    for (const param of TRACKING_PARAMS) parsed.searchParams.delete(param);
    parsed.searchParams.sort();
    const pathname = `/${parsed.pathname.replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '/');
    const query = parsed.searchParams.toString();
    return `${pathname === '' ? '/' : pathname}${query ? `?${query}` : ''}`;
  } catch {
    return '/';
  }
}

export function canonicalUrl(path: string, origin?: string): string {
  const base = origin
    || (typeof window !== 'undefined' ? window.location.origin : 'https://exportpilot.equisaas-bd.com');
  return `${base.replace(/\/+$/, '')}${normalizeCanonicalPath(path)}`;
}

// -------------------------------------------------------------- image sizing

/**
 * Build a sizes attribute from breakpoint widths, widest last.
 * Example input: [{ maxWidth: 640, slot: '100vw' }, { slot: '50vw' }]
 */
export function imageSizes(breakpoints: Array<{ maxWidth?: number; slot: string }>): string {
  return breakpoints
    .map(({ maxWidth, slot }) => (maxWidth ? `(max-width: ${Math.trunc(maxWidth)}px) ${slot}` : slot))
    .join(', ');
}

/** Build a srcset from a url builder and candidate widths, deduplicated and sorted. */
export function imageSrcSet(urlForWidth: (width: number) => string, widths: readonly number[]): string {
  const unique = Array.from(new Set(widths.map((w) => Math.trunc(w)).filter((w) => w > 0))).sort((a, b) => a - b);
  return unique.map((width) => `${urlForWidth(width)} ${width}w`).join(', ');
}

// --------------------------------------------------------------- form dirty

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a == null || b == null) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b)
      && a.length === b.length
      && a.every((item, index) => deepEqual(item, b[index]));
  }
  if (typeof a === 'object') {
    const aKeys = Object.keys(a as Record<string, unknown>).sort();
    const bKeys = Object.keys(b as Record<string, unknown>).sort();
    return aKeys.length === bKeys.length
      && aKeys.every((key, index) => key === bKeys[index]
        && deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
  }
  return false;
}

/** True when current form values differ from the saved snapshot. Key order does not matter. */
export const isFormDirty = <T>(initial: T, current: T): boolean => !deepEqual(initial, current);

/** Names of top-level fields that changed, for summaries and partial saves. */
export function dirtyFields<T extends Record<string, unknown>>(initial: T, current: T): Array<keyof T> {
  const keys = new Set([...Object.keys(initial), ...Object.keys(current)]);
  return Array.from(keys).filter((key) => !deepEqual(initial[key], current[key])) as Array<keyof T>;
}

// --------------------------------------------------------- debounce throttle

export type Debounced<Args extends unknown[]> = {
  (...args: Args): void;
  cancel(): void;
  flush(): void;
  pending(): boolean;
};

export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  waitMs = 300,
): Debounced<Args> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Args | null = null;
  const run = () => {
    timer = null;
    if (lastArgs) {
      const args = lastArgs;
      lastArgs = null;
      fn(...args);
    }
  };
  const debounced = ((...args: Args) => {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(run, Math.max(0, waitMs));
  }) as Debounced<Args>;
  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    lastArgs = null;
  };
  debounced.flush = () => {
    if (timer) clearTimeout(timer);
    run();
  };
  debounced.pending = () => timer !== null;
  return debounced;
}

export function throttle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  waitMs = 300,
): Debounced<Args> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Args | null = null;
  let lastRun = 0;
  const schedule = () => {
    const remaining = waitMs - (Date.now() - lastRun);
    timer = setTimeout(() => {
      timer = null;
      if (lastArgs) {
        const args = lastArgs;
        lastArgs = null;
        lastRun = Date.now();
        fn(...args);
      }
    }, Math.max(0, remaining));
  };
  const throttled = ((...args: Args) => {
    const now = Date.now();
    if (!timer && now - lastRun >= waitMs) {
      lastRun = now;
      fn(...args);
      return;
    }
    lastArgs = args;
    if (!timer) schedule();
  }) as Debounced<Args>;
  throttled.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    lastArgs = null;
  };
  throttled.flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (lastArgs) {
      const args = lastArgs;
      lastArgs = null;
      lastRun = Date.now();
      fn(...args);
    }
  };
  throttled.pending = () => timer !== null;
  return throttled;
}

// ---------------------------------------------------------------------- csv

/**
 * Escape one CSV cell. Quotes when needed and neutralizes spreadsheet
 * formula injection from user-entered text starting with =, +, - or @.
 */
export function csvEscape(value: string | number | boolean | null | undefined): string {
  if (value == null) return '';
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\n\r]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv<T>(
  rows: readonly T[],
  columns: Array<{ header: string; value: (row: T) => string | number | boolean | null | undefined }>,
): string {
  const lines = [columns.map((column) => csvEscape(column.header)).join(',')];
  for (const row of rows) lines.push(columns.map((column) => csvEscape(column.value(row))).join(','));
  return lines.join('\r\n');
}
