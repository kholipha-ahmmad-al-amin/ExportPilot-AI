// Chatbot reply quality gate, mirror of backend/chat_reply.py.
// One rule set for Bangla, English and the other 20 supported languages:
// no em dash, no en dash, no emoji, no sparkle, no slop phrasing.
// Cleaning runs again in the browser, so a reply from any source,
// model, fallback or stored history, is clean before it is shown.

export const CHAT_LANGUAGE_CODES = [
  'bn', 'en', 'zh', 'hi', 'es', 'fr', 'ar', 'pt', 'ru', 'ur',
  'id', 'de', 'ja', 'ko', 'tr', 'vi', 'th', 'it', 'nl', 'ms',
  'pl', 'fa',
] as const;
export type ChatLanguageCode = (typeof CHAT_LANGUAGE_CODES)[number];

const DASH_RE = /[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]/gu;
const HTML_TAG_RE = /<\/?[A-Za-z][^>]*>/g;
const UNSAFE_LINK_RE = /\[([^\]]+)\]\((?:javascript|data|vbscript):[^)]*\)/gi;

const SLOP_PATTERNS: RegExp[] = [
  /\bGreat question[.!]?\s*/gi,
  /\bExcellent question[.!]?\s*/gi,
  /\bCertainly[.!]?\s*/gi,
  /\bAbsolutely[.!]?\s*/gi,
  /\bOf course[.!]?\s*/gi,
  /\bSure thing[.!]?\s*/gi,
  /\bI hope this helps[.!]?\s*/gi,
  /\bHope this helps[.!]?\s*/gi,
  /\bLet me know if you (?:need|have)[^.\n]*\.?\s*/gi,
  /\bFeel free to[^.\n]*\.?\s*/gi,
  /\bIn today's (?:fast-paced|dynamic|ever-changing)[^,\n]*,\s*/gi,
  /\bdelve into\b/gi,
  /\bcutting-edge\b/gi,
  /\bgame[- ]changer\b/gi,
  /\bseamless(?:ly)?\b/gi,
  /\brobust\b/gi,
  /\bleverage\b/gi,
  /\bunlock(?:ing)?\b/gi,
  /\belevate\b/gi,
  /\bharness\b/gi,
  /\bturbocharge\b/gi,
  /\bsupercharge\b/gi,
  /^\s*অবশ্যই[।.!]?\s*/gm,
  /^\s*নিশ্চয়ই[।.!]?\s*/gm,
  /দারুণ প্রশ্ন[।.!]?\s*/g,
  /আশা করি (?:এটি|এটা) কাজে লাগবে[।.!]?\s*/g,
];

/** Strip dashes, emoji, sparkles, slop and raw HTML. Markdown stays. */
export function cleanChatReply(text: string | null | undefined): string {
  if (!text) return '';
  let out = String(text).replace(DASH_RE, '-');
  out = out.replace(EMOJI_RE, '');
  out = out.replace(UNSAFE_LINK_RE, '$1');
  out = out.replace(HTML_TAG_RE, '');
  for (const pattern of SLOP_PATTERNS) out = out.replace(pattern, '');
  out = out.replace(/[ \t]{2,}/g, ' ');
  out = out.replace(/ +\n/g, '\n');
  out = out.replace(/\n{3,}/g, '\n\n');
  out = out.replace(/^ +/gm, '');
  return out.trim();
}

/** Safe link target: internal path, https, mailto or tel only. */
export function safeChatHref(href: string): string | null {
  const value = (href || '').trim();
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (/^https:\/\//i.test(value)) return value;
  if (/^(mailto|tel):/i.test(value)) return value;
  return null;
}

const SCRIPT_HINTS: Array<[ChatLanguageCode, RegExp]> = [
  ['bn', /[\u0980-\u09FF]/g],
  ['hi', /[\u0900-\u097F]/g],
  ['th', /[\u0E00-\u0E7F]/g],
  ['ko', /[\uAC00-\uD7AF\u1100-\u11FF]/g],
  ['ja', /[\u3040-\u30FF]/g],
  ['zh', /[\u4E00-\u9FFF]/g],
  ['ru', /[\u0400-\u04FF]/g],
];
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F]/;
const LATIN_HINTS: Partial<Record<ChatLanguageCode, string[]>> = {
  es: ['el', 'la', 'los', 'las', 'una', 'para', 'con', 'precio', 'cuanto'],
  fr: ['le', 'les', 'des', 'une', 'pour', 'avec', 'prix', 'combien'],
  pt: ['o', 'os', 'as', 'uma', 'para', 'com', 'preco', 'quanto'],
  id: ['yang', 'dan', 'untuk', 'dengan', 'harga', 'berapa', 'saya'],
  de: ['der', 'die', 'das', 'und', 'fur', 'mit', 'preis', 'wie'],
  tr: ['ve', 'bir', 'icin', 'ile', 'fiyat', 'kac', 'nasil'],
  vi: ['va', 'cua', 'cho', 'gia', 'bao', 'nhieu', 'khong'],
  it: ['il', 'lo', 'gli', 'una', 'per', 'con', 'prezzo', 'quanto'],
  nl: ['het', 'een', 'voor', 'met', 'prijs', 'hoeveel', 'ik'],
  ms: ['yang', 'dan', 'untuk', 'dengan', 'harga', 'berapa', 'saya'],
  pl: ['i', 'na', 'do', 'cena', 'ile', 'jak', 'prosze'],
  en: ['the', 'and', 'for', 'with', 'price', 'how', 'what', 'export'],
};

/**
 * Detect the user message language among the 22 supported.
 * The reply follows the message language, not only the UI setting.
 * Arabic script is shared by ar, ur and fa, so the UI fallback
 * decides among those three.
 */
export function detectReplyLanguage(
  text: string | null | undefined,
  fallback: string = 'bn',
): ChatLanguageCode {
  const safeFallback = (CHAT_LANGUAGE_CODES as readonly string[]).includes(fallback)
    ? (fallback as ChatLanguageCode)
    : 'bn';
  const sample = (text || '').trim();
  if (!sample) return safeFallback;
  if (ARABIC_SCRIPT_RE.test(sample)) {
    return ['ar', 'ur', 'fa'].includes(safeFallback) ? safeFallback : 'ar';
  }
  let best: ChatLanguageCode | null = null;
  let bestHits = 0;
  for (const [code, re] of SCRIPT_HINTS) {
    const hits = (sample.match(re) || []).length;
    if (hits > bestHits) { best = code; bestHits = hits; }
  }
  if (best && bestHits >= 2) return best;
  const words = new Set(sample.toLowerCase().match(/[a-zà-ÿ]+/g) || []);
  const scored = Object.entries(LATIN_HINTS)
    .map(([code, hints]) => [hints.filter((h) => words.has(h)).length, code] as [number, string])
    .sort((a, b) => b[0] - a[0]);
  if (scored.length > 1 && scored[0][0] >= 2 && scored[0][0] > scored[1][0]) {
    return scored[0][1] as ChatLanguageCode;
  }
  if (/[A-Za-z]/.test(sample) && !/[\u0980-\u09FF]/.test(sample)) {
    return safeFallback === 'bn' && words.size >= 3 ? 'en' : safeFallback;
  }
  return safeFallback;
}

/** True when the reply carries a real Markdown table. */
export function hasChatTable(text: string): boolean {
  const lines = (text || '').split('\n');
  for (let i = 0; i + 1 < lines.length; i += 1) {
    if (lines[i].includes('|') && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      return true;
    }
  }
  return false;
}
