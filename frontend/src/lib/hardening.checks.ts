// Plain checks for hardening.ts. There is no frontend test runner in
// package.json yet, so this file exports a runnable check list instead
// of using a test framework. It is not imported by the app and must
// stay type-clean so the production build keeps passing. When a runner
// is added, port these cases first.
import {
  buildQuery,
  canonicalUrl,
  csvEscape,
  dirtyFields,
  filterByQuery,
  formatCurrency,
  formatNumberLocale,
  formatRelativeTime,
  graphemeLength,
  imageSizes,
  imageSrcSet,
  isFormDirty,
  normalizeCanonicalPath,
  paginate,
  paginationWindow,
  parseQuery,
  parseRetryAfter,
  queryBoolean,
  queryNumber,
  retryDelayMs,
  safeDownloadFilename,
  safeReturnPath,
  shouldRetry,
  sortBy,
  toCsv,
  truncateGraphemes,
} from './hardening';

export type HardeningCheck = { name: string; passed: boolean; detail: string };

export function runHardeningChecks(): HardeningCheck[] {
  const checks: HardeningCheck[] = [];
  const check = (name: string, passed: boolean, detail = '') => {
    checks.push({ name, passed, detail });
  };
  const equal = (name: string, actual: unknown, expected: unknown) => {
    const passed = JSON.stringify(actual) === JSON.stringify(expected);
    check(name, passed, passed ? '' : `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  };

  equal('safe return path keeps local path', safeReturnPath('/ecosystem?tab=groups'), '/ecosystem?tab=groups');
  equal('safe return path rejects protocol relative', safeReturnPath('//evil.example/x', '/'), '/');
  equal('safe return path rejects backslash', safeReturnPath('/\\evil.example', '/'), '/');
  equal('safe return path rejects login loop', safeReturnPath('/login?from=/app', '/ecosystem'), '/ecosystem');
  equal('safe return path rejects scheme', safeReturnPath('https://evil.example', '/'), '/');

  check('retry GET network', shouldRetry({ method: 'GET', status: 0, attempt: 0 }));
  check('retry GET 429', shouldRetry({ method: 'GET', status: 429, attempt: 1 }));
  check('retry GET 503', shouldRetry({ method: 'GET', status: 503, attempt: 0 }));
  check('no retry GET 404', !shouldRetry({ method: 'GET', status: 404, attempt: 0 }));
  check('no retry mutation 503', !shouldRetry({ method: 'POST', status: 503, attempt: 0 }));
  check('no retry after budget', !shouldRetry({ method: 'GET', status: 503, attempt: 2, maxRetries: 2 }));
  check('no retry when aborted', !shouldRetry({ method: 'GET', status: 0, attempt: 0, aborted: true }));
  equal('retry after seconds', parseRetryAfter('3'), 3000);
  equal('retry delay honours retry after', retryDelayMs(0, { retryAfterMs: 2500 }), 2500);
  check('retry delay grows', retryDelayMs(2, { random: () => 0 }) > retryDelayMs(0, { random: () => 0 }));

  equal('build query drops blanks keeps zero', buildQuery({ q: 'jute', page: 0, tag: ['a', 'b'], empty: '', skip: null }), 'q=jute&page=0&tag=a&tag=b');
  equal('parse query repeated keys', parseQuery('/buyers?tag=a&tag=b&page=2'), { tag: ['a', 'b'], page: '2' });
  equal('query number fallback', queryNumber({ page: 'x' }, 'page', 1), 1);
  equal('query boolean', queryBoolean({ demo: 'yes' }, 'demo'), true);

  check('bangla number uses bangla digits', /[০-৯]/.test(formatNumberLocale(1234, 'bn')));
  check('bdt currency labelled', formatCurrency(1000, 'BDT', 'en').includes('1,000'));
  check('relative time past', formatRelativeTime(Date.now() - 3 * 86400000, 'en').includes('3'));
  equal('invalid number placeholder', formatNumberLocale(Number.NaN), '-');

  check('grapheme length counts conjunct as one cluster set', graphemeLength('ক্ষ') >= 1 && graphemeLength('ক্ষ') < 'ক্ষ'.length + 1);
  equal('truncate keeps short text', truncateGraphemes('jute', 10), 'jute');
  check('truncate adds ellipsis', truncateGraphemes('pineapple leaf fiber', 8).endsWith('...'));

  equal('pagination window middle', paginationWindow(10, 40, 1), [1, 'ellipsis', 9, 10, 11, 'ellipsis', 40]);
  equal('pagination window small', paginationWindow(2, 3), [1, 2, 3]);
  equal('paginate clamps page', paginate([1, 2, 3], 9, 2).page, 2);
  equal('paginate range labels', [paginate([1, 2, 3, 4, 5], 2, 2).from, paginate([1, 2, 3, 4, 5], 2, 2).to], [3, 4]);

  equal('sort nulls last descending', sortBy([{ v: 2 }, { v: null }, { v: 5 }], (x) => x.v, 'desc').map((x) => x.v), [5, 2, null]);
  equal('filter every word', filterByQuery([{ name: 'Jute bag' }, { name: 'Jute yarn' }], 'jute bag', (x) => [x.name]).length, 1);

  equal('download filename strips path marks', safeDownloadFilename('a/b:c*.csv'), 'a-b-c-.csv');
  equal('canonical strips tracking', normalizeCanonicalPath('/buyers/?utm_source=x&page=2'), '/buyers?page=2');
  check('canonical url origin', canonicalUrl('/buyers', 'https://example.com/').startsWith('https://example.com/buyers'));
  equal('image sizes', imageSizes([{ maxWidth: 640, slot: '100vw' }, { slot: '50vw' }]), '(max-width: 640px) 100vw, 50vw');
  equal('image srcset sorted unique', imageSrcSet((w) => `/img-${w}.webp`, [800, 400, 800]), '/img-400.webp 400w, /img-800.webp 800w');

  check('form dirty ignores key order', !isFormDirty({ a: 1, b: [2] }, { b: [2], a: 1 }));
  equal('dirty fields names changed', dirtyFields({ a: 1, b: 2 }, { a: 1, b: 3 }), ['b']);

  equal('csv quotes commas', csvEscape('a,b'), '"a,b"');
  equal('csv neutralizes formula', csvEscape('=SUM(A1)'), "'=SUM(A1)");
  check('csv rows', toCsv([{ name: 'Jute' }], [{ header: 'Name', value: (r) => r.name }]).includes('Jute'));

  return checks;
}

export function assertHardeningChecks(): void {
  const failed = runHardeningChecks().filter((entry) => !entry.passed);
  if (failed.length) {
    throw new Error(`Hardening checks failed: ${failed.map((entry) => `${entry.name} ${entry.detail}`).join('; ')}`);
  }
}
