// Round 3 shared UI and chatbot helpers. Pure functions, no fake claims.
// Estimates and demo data stay labelled by callers. PII is masked before
// any chatbot request leaves the browser.
import { graphemeLength, truncateGraphemes } from './hardening';

export type Lang = 'bn' | 'en';
export type UserRole = 'producer' | 'new_exporter' | 'licensed_exporter' | 'factory_owner' | 'verified_buyer' | 'compliance_auditor' | 'admin' | 'guest';
export const USER_ROLES: UserRole[] = ['producer', 'new_exporter', 'licensed_exporter', 'factory_owner', 'verified_buyer', 'compliance_auditor'];
export const CHAT_MAX_CHARS = 1000;
export const TOUCH_TARGET_PX = 44;
export const MOTION_MS = { fast: 120, base: 180, slow: 260 } as const;

export const pick = (lang: Lang, bn: string, en: string): string => (lang === 'bn' ? bn : en);

// ------------------------------------------------------------- microcopy
export const MICROCOPY = {
  loading: { bn: 'লোড হচ্ছে', en: 'Loading' },
  retry: { bn: 'আবার চেষ্টা করুন', en: 'Try again' },
  empty: { bn: 'এখানে এখনো কিছু নেই', en: 'Nothing here yet' },
  saved: { bn: 'সংরক্ষণ হয়েছে', en: 'Saved' },
  checkSource: { bn: 'কাজের আগে উৎস যাচাই করুন', en: 'Check the source before acting' },
  estimate: { bn: 'আনুমানিক হিসাব', en: 'Estimate' },
  demo: { bn: 'ডেমো তথ্য', en: 'Demo data' },
  required: { bn: 'বাধ্যতামূলক', en: 'required' },
  optional: { bn: 'ঐচ্ছিক', en: 'optional' },
  search: { bn: 'খুঁজুন', en: 'Search' },
  clearFilters: { bn: 'ফিল্টার মুছুন', en: 'Clear filters' },
  noResults: { bn: 'কিছু পাওয়া যায়নি। খোঁজ বদলে দেখুন।', en: 'No results. Try a different search.' },
  offline: { bn: 'ইন্টারনেট সংযোগ নেই', en: 'You are offline' },
  sessionExpired: { bn: 'আবার লগইন করুন', en: 'Please log in again' },
} as const;
export type MicrocopyKey = keyof typeof MICROCOPY;
export const microcopy = (key: MicrocopyKey, lang: Lang): string => MICROCOPY[key][lang];

// ------------------------------------------------------------- PII guard
const PII_PATTERNS: Array<{ kind: string; re: RegExp; mask: string }> = [
  { kind: 'nid', re: /\b\d{10}\b|\b\d{13}\b|\b\d{17}\b/g, mask: '[NID masked]' },
  { kind: 'phone', re: /(?:\+?880|0)1[3-9]\d{8}\b/g, mask: '[phone masked]' },
  { kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, mask: '[email masked]' },
  { kind: 'tin', re: /\b(?:e-?TIN|TIN)[:\s]*\d{9,12}\b/gi, mask: '[TIN masked]' },
  { kind: 'passport', re: /\b[A-Z]{1,2}\d{7,8}\b/g, mask: '[passport masked]' },
  { kind: 'bank', re: /\b\d{13,19}\b/g, mask: '[account masked]' },
];
export function maskPii(text: string): { text: string; count: number; kinds: string[] } {
  let out = text || '';
  let count = 0;
  const kinds: string[] = [];
  for (const p of PII_PATTERNS) {
    out = out.replace(p.re, () => { count += 1; if (!kinds.includes(p.kind)) kinds.push(p.kind); return p.mask; });
  }
  return { text: out, count, kinds };
}
export const containsPii = (text: string): boolean => maskPii(text).count > 0;

// ------------------------------------------------- grounded claim guard
const UNGROUNDED = [
  /\bguaranteed\b/i, /\b100%\s*(?:sure|guarantee|success)\b/i,
  /নিশ্চিত লাভ/, /গ্যারান্টি/, /\blive buyer\b/i, /\bverified phonebook\b/i,
  /\bpayment (?:is )?live\b/i, /\bcourier booked\b/i,
];
export function flagUngroundedClaims(text: string): string[] {
  return UNGROUNDED.filter((re) => re.test(text || '')).map((re) => re.source);
}
export function groundedDisclaimer(lang: Lang): string {
  return pick(lang,
    'এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। দাম ও নিয়ম কাজের আগে যাচাই করুন। ডেমো তথ্য ডেমো হিসেবেই দেখানো হয়।',
    'General information, not legal advice. Check prices and rules before acting. Demo data is labelled demo.');
}
export function sourceLabel(lang: Lang, source?: string): string {
  return source ? `${pick(lang, 'উৎস', 'Source')}: ${source}` : pick(lang, 'উৎস যাচাই করুন', 'Check the source');
}
export function confidenceLabel(lang: Lang, level: 'high' | 'medium' | 'low' | 'unknown'): string {
  const map = { high: ['বেশি নিশ্চিত', 'High confidence'], medium: ['মাঝারি নিশ্চিত', 'Medium confidence'], low: ['কম নিশ্চিত', 'Low confidence'], unknown: ['নিশ্চিত নয়', 'Not certain'] } as const;
  return pick(lang, map[level][0], map[level][1]);
}

// ------------------------------------------------------- chatbot routing
export type ChatIntent = 'pricing' | 'license' | 'group' | 'buyer' | 'catalog' | 'roles' | 'password' | 'carbon' | 'payment' | 'logistics' | 'general';
const INTENTS: Array<{ intent: ChatIntent; words: string[] }> = [
  { intent: 'password', words: ['password', 'forgot', 'পাসওয়ার্ড', 'লগইন'] },
  { intent: 'license', words: ['license', 'licence', 'erc', 'trade licence', 'লাইসেন্স', 'কাগজ'] },
  { intent: 'group', words: ['group', 'lot', 'shipment', 'গ্রুপ', 'লট', 'চালান'] },
  { intent: 'buyer', words: ['buyer', 'rfq', 'ক্রেতা', 'বায়ার'] },
  { intent: 'pricing', words: ['price', 'cost', '1000', '১,০০০', 'দাম', 'খরচ', 'ফি'] },
  { intent: 'catalog', words: ['sector', 'catalog', '86', 'খাত', 'ক্যাটালগ'] },
  { intent: 'roles', words: ['role', 'admin', 'রোল', 'ভূমিকা'] },
  { intent: 'carbon', words: ['carbon', 'cbam', 'কার্বন'] },
  { intent: 'payment', words: ['lc', 'l/c', 'payment', 'এলসি', 'পেমেন্ট'] },
  { intent: 'logistics', words: ['port', 'container', 'freight', 'বন্দর', 'কনটেইনার'] },
];
export function detectChatIntent(text: string): ChatIntent {
  const lower = (text || '').toLowerCase();
  for (const item of INTENTS) if (item.words.some((w) => lower.includes(w))) return item.intent;
  return 'general';
}
export function escalationPath(lang: Lang, intent: ChatIntent): string {
  if (intent === 'password') return pick(lang, 'লগইন পেজে Forgot password দিন, admin কল করে যাচাই করবে।', 'Use Forgot password on the login page. An admin will call to verify.');
  if (intent === 'license') return pick(lang, 'লাইসেন্স সেবার পেজে ধাপগুলো দেখুন।', 'See the steps on the licence service page.');
  return pick(lang, 'নিশ্চিত না হলে মানুষের কাছে যাচাই করুন।', 'If unsure, check with a person.');
}

export type ChatSuggestion = { bn: string; en: string };
const ROLE_SUGGESTIONS: Record<string, ChatSuggestion[]> = {
  producer: [
    { bn: 'আমার ছোট লট গ্রুপ চালানে কীভাবে যোগ দেবে?', en: 'How does my small lot join a group shipment?' },
    { bn: 'কাছের উৎপাদক কীভাবে খুঁজব?', en: 'How do I find nearby producers?' },
    { bn: 'আমার পণ্যের তালিকা কীভাবে ঠিক রাখব?', en: 'How do I keep my product listing correct?' },
  ],
  new_exporter: [
    { bn: 'রপ্তানি লাইসেন্সের জন্য কোন কাগজ লাগবে?', en: 'Which papers do I need for an export licence?' },
    { bn: 'প্রথম ধাপ কোনটা, ট্রেড লাইসেন্স নাকি e-TIN?', en: 'What is the first step, trade licence or e-TIN?' },
    { bn: 'কাগজের মেয়াদ শেষ হলে কী হবে?', en: 'What happens when a document expires?' },
  ],
  licensed_exporter: [
    { bn: 'গ্রুপ চালান গ্রহণে ফি কত রাখা যায়?', en: 'What fee can I set to accept a group shipment?' },
    { bn: 'ক্রেতার দেশের ভাষায় ডকুমেন্ট কীভাবে তৈরি হবে?', en: 'How are documents prepared in the buyer country language?' },
    { bn: 'চালানের ধাপ কীভাবে এগিয়ে নেব?', en: 'How do I move a shipment to the next stage?' },
  ],
  factory_owner: [
    { bn: 'আমার কারখানার ধারণক্ষমতা কীভাবে হালনাগাদ করব?', en: 'How do I update my factory capacity?' },
    { bn: 'পণ্যের HS কোড কীভাবে যাচাই করব?', en: 'How do I check a product HS code?' },
    { bn: 'কার্বন হিসাব বিদ্যুৎ বিল থেকে কীভাবে হবে?', en: 'How is carbon calculated from the electricity bill?' },
  ],
  verified_buyer: [
    { bn: 'আমি কীভাবে RFQ দেব?', en: 'How do I post an RFQ?' },
    { bn: 'উৎপাদকের সঙ্গে যোগাযোগের সম্মতি কীভাবে কাজ করে?', en: 'How does contact consent with a producer work?' },
    { bn: 'দাম আনুমানিক নাকি নিশ্চিত, কীভাবে বুঝব?', en: 'How do I know if a price is an estimate?' },
  ],
  compliance_auditor: [
    { bn: 'অডিট সারিতে কাজ কীভাবে পাব?', en: 'How do I get work in the audit queue?' },
    { bn: 'প্রমাণের লেবেল কীভাবে দেব?', en: 'How do I label evidence?' },
    { bn: 'মানুষের সিদ্ধান্ত কোথায় লিখব?', en: 'Where do I record the human decision?' },
  ],
  admin: [
    { bn: 'Password reset অনুরোধ কোথায় দেখব?', en: 'Where do I see password reset requests?' },
    { bn: 'ব্যবহারকারীর ফোন নম্বর কে দেখতে পারে?', en: 'Who can see a user phone number?' },
  ],
  guest: [
    { bn: 'তিনটি main service কী কী?', en: 'What are the three main services?' },
    { bn: 'দাম কত, মাসে ১,০০০ টাকা আর ১ শতাংশ কীভাবে?', en: 'What does 1,000 BDT per month plus 1% mean?' },
    { bn: 'ছয়টি user role কী কী?', en: 'What are the six user roles?' },
  ],
};
const PAGE_SUGGESTIONS: Array<{ match: string; items: ChatSuggestion[] }> = [
  { match: '/services/license', items: [{ bn: 'ERC করতে কোন কাগজ আগে লাগবে?', en: 'Which paper comes first for ERC?' }, { bn: 'ভয়েসে লাইসেন্স পরামর্শ কীভাবে নেব?', en: 'How do I get licence advice by voice?' }] },
  { match: '/services/producers', items: [{ bn: 'এক লটে কতজন উৎপাদক মিলতে পারে?', en: 'How many producers can join one lot?' }] },
  { match: '/services/buyers', items: [{ bn: 'ক্রেতার প্রত্যাশা অনুযায়ী pitch কীভাবে তৈরি হয়?', en: 'How is a pitch prepared to buyer expectations?' }] },
  { match: '/login', items: [{ bn: 'Password ভুলে গেলে কী করব?', en: 'What if I forgot my password?' }] },
  { match: '/pitch-deck', items: [{ bn: 'পাঁচ slide এ কী কী আছে?', en: 'What is in the five slides?' }] },
  { match: '/docs', items: [{ bn: 'Docs এ তিন service কোথায়?', en: 'Where are the three services in docs?' }] },
  { match: '/ecosystem', items: [{ bn: 'জেলা দিয়ে উৎপাদক কীভাবে খুঁজব?', en: 'How do I search producers by district?' }] },
  { match: '/buyers', items: [{ bn: 'ক্রেতা তালিকায় ডেমো তথ্য কোনটা?', en: 'Which buyer data is demo?' }] },
  { match: '/profile', items: [{ bn: 'প্রোফাইল ছবি কীভাবে বদলাব?', en: 'How do I change my profile photo?' }] },
  { match: '/admin', items: [{ bn: 'Reset queue তে কল বাটন কোথায়?', en: 'Where is the call button in the reset queue?' }] },
];
export function chatSuggestions(role: string | null | undefined, pathname: string): ChatSuggestion[] {
  const page = PAGE_SUGGESTIONS.find((p) => pathname.startsWith(p.match))?.items || [];
  const roleItems = ROLE_SUGGESTIONS[role || 'guest'] || ROLE_SUGGESTIONS.guest;
  const seen = new Set<string>();
  return [...page, ...roleItems].filter((s) => (seen.has(s.en) ? false : (seen.add(s.en), true))).slice(0, 4);
}
export const chatCharState = (text: string): { count: number; remaining: number; over: boolean } => {
  const count = graphemeLength(text || '');
  return { count, remaining: CHAT_MAX_CHARS - count, over: count > CHAT_MAX_CHARS };
};
export const plainSpeechText = (text: string): string =>
  truncateGraphemes((text || '').replace(/```[\s\S]*?```/g, ' ').replace(/[#*`[\]()]/g, ' ').replace(/\s+/g, ' ').trim(), 1200, '');

// ------------------------------------------------------------------ forms
export const inputModeFor = (kind: 'phone' | 'email' | 'number' | 'text'): string =>
  kind === 'phone' ? 'tel' : kind === 'email' ? 'email' : kind === 'number' ? 'decimal' : 'text';
export const autoCompleteFor = (kind: string): string =>
  ({ phone: 'tel', email: 'email', name: 'name', password: 'current-password', newPassword: 'new-password', district: 'address-level2' } as Record<string, string>)[kind] || 'off';
export function fieldErrorSummary(errors: Record<string, string | null | undefined>): string[] {
  return Object.entries(errors).filter(([, v]) => Boolean(v)).map(([k, v]) => `${k}: ${v}`);
}
export const charCountLabel = (text: string, max: number, lang: Lang): string =>
  pick(lang, `${graphemeLength(text)} / ${max} অক্ষর`, `${graphemeLength(text)} / ${max} characters`);

// ----------------------------------------------------------- tables cards
export type SortState = { key: string; direction: 'asc' | 'desc' } | null;
export function nextSort(current: SortState, key: string): SortState {
  if (!current || current.key !== key) return { key, direction: 'asc' };
  return current.direction === 'asc' ? { key, direction: 'desc' } : null;
}
export const ariaSort = (current: SortState, key: string): 'ascending' | 'descending' | 'none' =>
  current?.key !== key ? 'none' : current.direction === 'asc' ? 'ascending' : 'descending';
export const densityClass = (density: 'comfortable' | 'compact'): string =>
  density === 'compact' ? 'px-3 py-2 text-sm' : 'px-4 py-3 text-sm';
export const cardTitle = (title: string, max = 64): string => truncateGraphemes(title || '', max);

// ------------------------------------------------------ navigation widgets
export function breadcrumbs(pathname: string, lang: Lang): Array<{ label: string; href: string }> {
  const labels: Record<string, [string, string]> = {
    services: ['সেবা', 'Services'], producers: ['উৎপাদক', 'Producers'], license: ['লাইসেন্স', 'Licence'],
    buyers: ['ক্রেতা', 'Buyers'], docs: ['ডকস', 'Docs'], profile: ['প্রোফাইল', 'Profile'],
    ecosystem: ['ইকোসিস্টেম', 'Ecosystem'], admin: ['অ্যাডমিন', 'Admin'], 'pitch-deck': ['পিচ ডেক', 'Pitch deck'],
  };
  const parts = pathname.split('/').filter(Boolean);
  const out = [{ label: pick(lang, 'হোম', 'Home'), href: '/' }];
  parts.forEach((part, i) => {
    const pair = labels[part];
    out.push({ label: pair ? pick(lang, pair[0], pair[1]) : part, href: `/${parts.slice(0, i + 1).join('/')}` });
  });
  return out;
}
export function dashboardWidgetOrder(role: string | null | undefined): string[] {
  const map: Record<string, string[]> = {
    producer: ['next-step', 'groups', 'listings', 'notifications'],
    new_exporter: ['license-progress', 'documents', 'next-step', 'notifications'],
    licensed_exporter: ['groups', 'buyers', 'documents', 'notifications'],
    factory_owner: ['capacity', 'products', 'quality', 'notifications'],
    verified_buyer: ['rfq', 'catalog', 'consent', 'notifications'],
    compliance_auditor: ['audit-queue', 'evidence', 'decisions', 'notifications'],
    admin: ['reset-queue', 'users', 'security', 'docs-toggle'],
  };
  return map[role || ''] || ['next-step', 'services', 'notifications'];
}
export const isCurrentPath = (pathname: string, href: string): boolean =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

// ------------------------------------------------------------ notifications
export type Notice = { id: string; title: string; body?: string; read?: boolean; createdAt: string; href?: string };
export const unreadCount = (items: Notice[]): number => items.filter((n) => !n.read).length;
export function groupNotices(items: Notice[]): { unread: Notice[]; read: Notice[] } {
  return { unread: items.filter((n) => !n.read), read: items.filter((n) => n.read) };
}
export function emptyStateCopy(kind: string, lang: Lang): { title: string; body: string } {
  const map: Record<string, [[string, string], [string, string]]> = {
    listings: [['কোনো তালিকা নেই', 'No listings yet'], ['প্রথম পণ্যের তালিকা যোগ করুন।', 'Add your first product listing.']],
    groups: [['কোনো গ্রুপ চালান নেই', 'No group shipments yet'], ['নতুন গ্রুপ শুরু করুন বা একটিতে যোগ দিন।', 'Start a group or join one.']],
    notifications: [['নতুন খবর নেই', 'No new notifications'], ['নতুন কিছু হলে এখানে দেখা যাবে।', 'New updates will appear here.']],
    documents: [['কোনো কাগজ নেই', 'No documents yet'], ['লাইসেন্সের কাগজ যোগ করুন।', 'Add your licence documents.']],
    rfq: [['কোনো RFQ নেই', 'No RFQs yet'], ['প্রথম RFQ তৈরি করুন।', 'Create your first RFQ.']],
  };
  const pair = map[kind] || [[MICROCOPY.empty.bn, MICROCOPY.empty.en], ['', '']];
  return { title: pick(lang, pair[0][0], pair[0][1]), body: pick(lang, pair[1][0], pair[1][1]) };
}

// ------------------------------------------------------ motion a11y mobile
export const motionDuration = (reduced: boolean, size: keyof typeof MOTION_MS = 'base'): number =>
  reduced ? 0 : MOTION_MS[size];
export const focusRingClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';
export const touchClass = 'min-h-11 min-w-11';
export function trapTabIndex(count: number, current: number, shift: boolean): number {
  if (count <= 0) return -1;
  if (shift && current <= 0) return count - 1;
  if (!shift && current >= count - 1) return 0;
  return current;
}
export const safeAreaPadding = 'pb-[env(safe-area-inset-bottom)]';
export const textScaleClass = (scale: 'normal' | 'large'): string => (scale === 'large' ? 'text-base leading-7' : 'text-sm leading-6');

// ------------------------------------------------------------- voice guide
export function voiceChapterLabel(index: number, total: number, lang: Lang): string {
  return pick(lang, `অধ্যায় ${index + 1} / ${total}`, `Chapter ${index + 1} of ${total}`);
}
export const voiceRateOptions = [0.85, 1, 1.15] as const;
export function nextVoiceRate(current: number): number {
  const idx = voiceRateOptions.findIndex((r) => r === current);
  return voiceRateOptions[(idx + 1) % voiceRateOptions.length];
}
export const transcriptToggleLabel = (open: boolean, lang: Lang): string =>
  open ? pick(lang, 'লেখা লুকান', 'Hide transcript') : pick(lang, 'লেখা দেখুন', 'Show transcript');
