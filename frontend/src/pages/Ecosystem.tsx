import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, BadgeCheck, Bell, BookOpen, Boxes, FileCheck2, FolderLock,
  GraduationCap, Landmark, LayoutGrid, MapPin, PackageCheck, RefreshCw,
  Search, ShieldCheck, Ship, Sparkles, Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { DistrictMarker } from '../components/DistrictMap';

// Lazy: Leaflet stays out of the first bundle until discovery renders.
const DistrictMap = React.lazy(() => import('../components/DistrictMap'));

/*
  ExportPilot AI ecosystem dashboard.
  One role aware page for producer, new_exporter, licensed_exporter,
  factory_owner, verified_buyer, compliance_auditor and admin.
  Backend prefix is /api/v1/ecosystem and auth is cookie based, so every
  request sends credentials: 'include'. Responses are read defensively:
  a bare array, or an object wrapping the list under items, results, data
  or a section specific key, are all accepted. That keeps this page working
  while the backend payload shapes settle, with no new dependencies.
  Copy rule for this file: hyphen-minus only, no em dash, no en dash.
*/

type AnyRecord = Record<string, unknown>;

const API = '/api/v1/ecosystem';
const GREEN = '#006A4E';
const RED = '#F42A41';

const ALL_ROLES = [
  'producer', 'new_exporter', 'licensed_exporter', 'factory_owner',
  'verified_buyer', 'compliance_auditor', 'admin',
] as const;

const ROLE_LABELS: Record<string, { bn: string; en: string }> = {
  producer: { bn: 'উৎপাদক', en: 'Producer' },
  new_exporter: { bn: 'নতুন রপ্তানিকারক', en: 'New exporter' },
  licensed_exporter: { bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', en: 'Licensed exporter' },
  factory_owner: { bn: 'কারখানার মালিক', en: 'Factory owner' },
  verified_buyer: { bn: 'যাচাইকৃত ক্রেতা', en: 'Verified buyer' },
  compliance_auditor: { bn: 'কমপ্লায়েন্স অডিটর', en: 'Compliance auditor' },
  admin: { bn: 'প্রশাসক', en: 'Admin' },
};

const ROLE_FOCUS: Record<string, { bn: string; en: string; actions: { bn: string; en: string; href: string }[] }> = {
  producer: {
    bn: 'আপনার উৎপাদন একা ছোট হলেও দল বেঁধে রপ্তানির পরিমাণে পৌঁছানো যায়। কাছের উৎপাদকদের সঙ্গে গ্রুপ শিপমেন্টে যোগ দিন, লাইসেন্সপ্রাপ্ত রপ্তানিকারক খুঁজুন।',
    en: 'Your production may be small on its own, but together it can reach export volume. Join a group shipment with nearby producers and find a licensed exporter.',
    actions: [
      { bn: 'গ্রুপ শিপমেন্ট দেখুন', en: 'See group shipments', href: '#eco-groups' },
      { bn: 'রপ্তানিকারক খুঁজুন', en: 'Find an exporter', href: '#eco-discovery' },
      { bn: 'পণ্যের খাত দেখুন', en: 'Browse product sectors', href: '#eco-catalog' },
    ],
  },
  new_exporter: {
    bn: 'লাইসেন্সের ধাপগুলো একে একে শেষ করুন। কোন কাগজ কোথা থেকে পাবেন, কোনটি জমা হয়েছে আর পরের কাজ কী, সব এখানে দেখা যাবে।',
    en: 'Work through the license steps one by one. See where each document comes from, what is submitted, and what your next single action is.',
    actions: [
      { bn: 'লাইসেন্সের ধাপ দেখুন', en: 'Open license checklist', href: '#eco-license' },
      { bn: 'শেখা শুরু করুন', en: 'Start training', href: '#eco-training' },
      { bn: 'কাগজের ভল্ট', en: 'Document vault', href: '#eco-vault' },
    ],
  },
  licensed_exporter: {
    bn: 'প্রস্তুত গ্রুপ শিপমেন্ট গ্রহণ করুন, স্বচ্ছ ফি শতাংশ ঠিক করুন, আর উৎপাদক ও অন্য রপ্তানিকারকদের খুঁজে নিন।',
    en: 'Accept ready group shipments under your license, set a transparent fee percent, and discover producers and fellow exporters.',
    actions: [
      { bn: 'গ্রুপ গ্রহণ করুন', en: 'Review group shipments', href: '#eco-groups' },
      { bn: 'উৎপাদক খুঁজুন', en: 'Discover producers', href: '#eco-discovery' },
      { bn: 'কাগজের মেয়াদ দেখুন', en: 'Check document expiry', href: '#eco-vault' },
    ],
  },
  factory_owner: {
    bn: 'আপনার কারখানার সক্ষমতার পাশাপাশি উৎপাদক, গ্রুপ শিপমেন্ট আর ক্রেতার চাহিদা এক জায়গায় দেখুন।',
    en: 'See producers, group shipment capacity and buyer demand alongside your factory workspace, all in one place.',
    actions: [
      { bn: 'উৎপাদক খুঁজুন', en: 'Discover producers', href: '#eco-discovery' },
      { bn: 'গ্রুপ শিপমেন্ট', en: 'Group shipments', href: '#eco-groups' },
      { bn: 'মূল ওয়ার্কস্পেস', en: 'Main workspace', href: '/app' },
    ],
  },
  verified_buyer: {
    bn: 'যাচাইকৃত কারখানা, প্রস্তুত গ্রুপ শিপমেন্ট আর পণ্যের খাত দেখুন। যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই দেখানো হয়।',
    en: 'Browse verified factories, ready group shipments and product sectors. Contact details are shown only after both sides agree.',
    actions: [
      { bn: 'সরবরাহকারী খুঁজুন', en: 'Find suppliers', href: '#eco-discovery' },
      { bn: 'প্রস্তুত গ্রুপ দেখুন', en: 'See ready groups', href: '#eco-groups' },
      { bn: 'ক্রেতা ক্যাটালগ', en: 'Buyer catalog', href: '/buyers' },
    ],
  },
  compliance_auditor: {
    bn: 'কাগজের মেয়াদ, লাইসেন্সের অবস্থা আর সাম্প্রতিক কার্যক্রম এক নজরে যাচাই করুন।',
    en: 'Review document expiry, license status and recent activity at a glance.',
    actions: [
      { bn: 'মেয়াদের তালিকা', en: 'Expiry queue', href: '#eco-vault' },
      { bn: 'লাইসেন্সের অবস্থা', en: 'License status', href: '#eco-license' },
      { bn: 'অডিট পেজ', en: 'Audit page', href: '/audit' },
    ],
  },
  admin: {
    bn: 'পুরো ইকোসিস্টেমের সংখ্যা, কার্যক্রম আর যাচাইয়ের কাজ এক জায়গা থেকে দেখুন।',
    en: 'Watch ecosystem totals, activity and verification work from one place.',
    actions: [
      { bn: 'সারসংক্ষেপ দেখুন', en: 'See summary', href: '#eco-analytics' },
      { bn: 'কার্যক্রম দেখুন', en: 'See activity', href: '#eco-activity' },
      { bn: 'অ্যাডমিন প্যানেল', en: 'Admin panel', href: '/admin' },
    ],
  },
};

const DISTRICTS = [
  'Dhaka', 'Gazipur', 'Narayanganj', 'Chattogram', 'Khulna', 'Rajshahi',
  'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh', 'Cumilla', 'Jashore',
  'Bogura', 'Tangail', 'Faridpur', 'Pabna', 'Kushtia', 'Dinajpur',
  'Cox\'s Bazar', 'Sirajganj', 'Narsingdi', 'Munshiganj', 'Manikganj',
];

const BUSINESS_TYPES = [
  { value: 'proprietor', bn: 'একক মালিকানা', en: 'Proprietorship' },
  { value: 'partnership', bn: 'অংশীদারি প্রতিষ্ঠান', en: 'Partnership firm' },
  { value: 'limited_company', bn: 'লিমিটেড কোম্পানি', en: 'Limited company' },
  { value: 'manufacturer', bn: 'উৎপাদক বা কারখানা', en: 'Manufacturer or factory' },
];

const LICENSE_STATUSES = [
  { value: 'licensed', bn: 'লাইসেন্সপ্রাপ্ত', en: 'Licensed' },
  { value: 'verified', bn: 'যাচাইকৃত', en: 'Verified' },
  { value: 'pending', bn: 'অপেক্ষমাণ', en: 'Pending' },
  { value: 'in_progress', bn: 'চলমান', en: 'In progress' },
  { value: 'not_started', bn: 'শুরু হয়নি', en: 'Not started' },
  { value: 'expired', bn: 'মেয়াদ শেষ', en: 'Expired' },
];

const STATUS_BN: Record<string, string> = {
  forming: 'দল গঠন হচ্ছে', ready: 'প্রস্তুত', exporter_review: 'রপ্তানিকারক দেখছেন',
  accepted: 'গৃহীত', quality_check: 'মান যাচাই', documents: 'কাগজপত্র চলছে',
  ready_to_ship: 'পাঠানোর জন্য প্রস্তুত', completed: 'সম্পন্ন', cancelled: 'বাতিল',
  uploaded: 'আপলোড হয়েছে', under_review: 'যাচাই চলছে', needs_fix: 'ঠিক করতে হবে',
  approved: 'অনুমোদিত', submitted: 'জমা হয়েছে', issued: 'ইস্যু হয়েছে',
  pending: 'অপেক্ষমাণ', in_progress: 'চলমান', not_started: 'শুরু হয়নি',
  licensed: 'লাইসেন্সপ্রাপ্ত', verified: 'যাচাইকৃত', expired: 'মেয়াদ শেষ',
  active: 'সক্রিয়', done: 'সম্পন্ন', unread: 'পড়া হয়নি', read: 'পড়া হয়েছে',
};

const METRIC_BN: Record<string, string> = {
  producers: 'উৎপাদক', producer_count: 'উৎপাদক', total_producers: 'মোট উৎপাদক',
  exporters: 'রপ্তানিকারক', licensed_exporters: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক',
  new_exporters: 'নতুন রপ্তানিকারক', factories: 'কারখানা', factory_owners: 'কারখানার মালিক',
  buyers: 'ক্রেতা', verified_buyers: 'যাচাইকৃত ক্রেতা', auditors: 'অডিটর',
  group_shipments: 'গ্রুপ শিপমেন্ট', open_group_shipments: 'খোলা গ্রুপ শিপমেন্ট',
  ready_group_shipments: 'প্রস্তুত গ্রুপ', my_group_shipments: 'আমার গ্রুপ শিপমেন্ট',
  total_quantity: 'মোট পরিমাণ', my_quantity: 'আমার পরিমাণ', quantity_tons: 'পরিমাণ (টন)',
  license_progress: 'লাইসেন্সের অগ্রগতি', license_progress_percent: 'লাইসেন্সের অগ্রগতি (%)',
  documents: 'কাগজপত্র', expiring_documents: 'মেয়াদ শেষের পথে কাগজ',
  expiring_soon: 'শীঘ্রই মেয়াদ শেষ', notifications: 'বিজ্ঞপ্তি',
  unread_notifications: 'না পড়া বিজ্ঞপ্তি', training_progress: 'প্রশিক্ষণের অগ্রগতি',
  community_groups: 'কমিউনিটি গ্রুপ', members: 'সদস্য', total_users: 'মোট ব্যবহারকারী',
  users_by_role: 'ভূমিকা অনুযায়ী ব্যবহারকারী', fee_estimate: 'ফি হিসাব (আনুমানিক)',
  accepted_groups: 'গৃহীত গ্রুপ', pending_verifications: 'যাচাই অপেক্ষমাণ',
  sectors: 'পণ্যের খাত', districts: 'জেলা', matches: 'মিল পাওয়া গেছে',
};

/* ---------- defensive payload reading ---------- */

function isRecord(value: unknown): value is AnyRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecords(payload: unknown, keys: string[]): AnyRecord[] {
  if (Array.isArray(payload)) return payload.filter(isRecord);
  if (!isRecord(payload)) return [];
  for (const key of [...keys, 'items', 'results', 'data', 'list']) {
    const value = payload[key];
    if (Array.isArray(value)) return value.filter(isRecord);
    if (isRecord(value)) {
      const nested = asRecords(value, keys);
      if (nested.length) return nested;
    }
  }
  return [];
}

function asRecord(payload: unknown): AnyRecord {
  return isRecord(payload) ? payload : {};
}

function str(rec: AnyRecord, keys: string[]): string {
  for (const key of keys) {
    const value = rec[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return '';
}

function num(rec: AnyRecord, keys: string[]): number | null {
  for (const key of keys) {
    const value = rec[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value);
  }
  return null;
}

function bool(rec: AnyRecord, keys: string[]): boolean {
  return keys.some((key) => rec[key] === true);
}

function strList(rec: AnyRecord, keys: string[]): string[] {
  for (const key of keys) {
    const value = rec[key];
    if (Array.isArray(value)) {
      const out = value
        .map((item) => (typeof item === 'string' ? item : isRecord(item) ? str(item, ['name_en', 'name', 'title_en', 'title', 'label']) : ''))
        .filter(Boolean);
      if (out.length) return out;
    }
    if (typeof value === 'string' && value.trim()) return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function humanize(value: string): string {
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
}

async function fetchJson(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
    ...init,
  });
  let data: unknown = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok) {
    let detail = isRecord(data) ? str(data, ['detail', 'message', 'error']) : '';
    if (!detail && isRecord(data) && Array.isArray(data.detail)) {
      detail = data.detail
        .map((item) => (isRecord(item) ? str(item, ['msg', 'message']) : ''))
        .filter(Boolean)
        .join('; ');
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return data;
}

/* ---------- small building blocks ---------- */

const cardClass = 'rounded-2xl border border-[#006A4E]/15 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm';
const inputClass = 'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#006A4E] focus:ring-2 focus:ring-[#006A4E]/25';
const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';
const primaryBtn = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#006A4E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00563f] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/40 disabled:opacity-60';
const ghostBtn = 'inline-flex items-center justify-center gap-2 rounded-xl border border-[#006A4E]/30 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-[#006A4E] dark:text-emerald-300 hover:bg-[#006A4E]/5 focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 disabled:opacity-60';


function SafeImage({ src, alt, className }: { src?: string; alt: string; className: string }) {
  const fallback = '/images/export-cartons.jpg';
  return (
    <img
      src={src || fallback}
      alt={alt}
      loading="lazy"
      className={className}
      onError={(e) => { const el = e.currentTarget; if (!el.src.endsWith(fallback)) el.src = fallback; }}
    />
  );
}

function Section(props: {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  error?: string;
  onRetry?: () => void;
  retryLabel: string;
  errorTitle: string;
  children: React.ReactNode;
}) {
  return (
    <section id={props.id} className="scroll-mt-24 space-y-4" aria-label={props.title}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300">
          {props.icon}
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{props.title}</h2>
          {props.subtitle ? <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{props.subtitle}</p> : null}
        </div>
      </div>
      {props.error ? (
        <div className="rounded-2xl border border-[#F42A41]/30 bg-[#F42A41]/5 p-4 text-sm text-slate-800 dark:text-slate-200" role="alert">
          <p className="font-semibold">{props.errorTitle}</p>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{props.error}</p>
          {props.onRetry ? (
            <button type="button" onClick={props.onRetry} className={`${ghostBtn} mt-3`}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> {props.retryLabel}
            </button>
          ) : null}
        </div>
      ) : null}
      {props.children}
    </section>
  );
}

function EmptyState({ title, body, actionLabel, href, onAction }: {
  title: string; body: string; actionLabel?: string; href?: string; onAction?: () => void;
}) {
  return (
    <div className={`${cardClass} border-dashed p-6 text-center`}>
      <Sparkles className="mx-auto h-8 w-8 text-[#006A4E]" aria-hidden="true" />
      <p className="mt-3 font-semibold text-slate-900 dark:text-white">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{body}</p>
      {actionLabel && href ? (
        href.startsWith('#')
          ? <a href={href} className={`${primaryBtn} mt-4`}>{actionLabel}</a>
          : <Link to={href} className={`${primaryBtn} mt-4`}>{actionLabel}</Link>
      ) : null}
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className={`${primaryBtn} mt-4`}>{actionLabel}</button>
      ) : null}
    </div>
  );
}

function ProgressBar({ percent, label }: { percent: number; label: string }) {
  const safe = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{safe}%</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#006A4E]/10" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full w-full origin-left rounded-full bg-[#006A4E] transition-transform" style={{ transform: `scaleX(${safe / 100})` }} />
      </div>
    </div>
  );
}

function StatusPill({ status, lang }: { status: string; lang: 'bn' | 'en' }) {
  if (!status) return null;
  const key = status.toLowerCase().replace(/\s+/g, '_');
  const label = lang === 'bn' ? (STATUS_BN[key] || humanize(status)) : humanize(status);
  const tone = ['accepted', 'approved', 'issued', 'verified', 'licensed', 'ready', 'ready_to_ship', 'completed', 'active', 'done'].includes(key)
    ? 'bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300 border-[#006A4E]/25'
    : ['needs_fix', 'expired', 'cancelled'].includes(key)
      ? 'bg-[#F42A41]/10 text-[#B3122A] dark:text-rose-300 border-[#F42A41]/30'
      : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200 border-amber-200 dark:border-amber-900';
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone}`}>{label}</span>;
}

/* ---------- page ---------- */

interface SectionState { data: unknown; error: string }

const emptySection: SectionState = { data: null, error: '' };

export const Ecosystem: React.FC = () => {
  const { user, lang, t, isRtl } = useAuth();
  const role = (user?.role || 'producer').toLowerCase();
  const focus = ROLE_FOCUS[role] || ROLE_FOCUS.producer;
  const roleLabel = ROLE_LABELS[role] ? t(ROLE_LABELS[role].bn, ROLE_LABELS[role].en) : humanize(role);

  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState('');

  const [dashboard, setDashboard] = useState<SectionState>(emptySection);
  const [catalog, setCatalog] = useState<SectionState>(emptySection);
  const [groups, setGroups] = useState<SectionState>(emptySection);
  const [license, setLicense] = useState<SectionState>(emptySection);
  const [vault, setVault] = useState<SectionState>(emptySection);
  const [notifications, setNotifications] = useState<SectionState>(emptySection);
  const [activity, setActivity] = useState<SectionState>(emptySection);
  const [training, setTraining] = useState<SectionState>(emptySection);
  const [community, setCommunity] = useState<SectionState>(emptySection);

  const [discovery, setDiscovery] = useState<AnyRecord[]>([]);
  const [districtMarkers, setDistrictMarkers] = useState<DistrictMarker[]>([]);
  const [mapTileUrl, setMapTileUrl] = useState('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
  const [mapAttribution, setMapAttribution] = useState('Map data (c) OpenStreetMap contributors, ODbL');
  const [discoveryLoading, setDiscoveryLoading] = useState(true);
  const [discoveryError, setDiscoveryError] = useState('');
  const [filters, setFilters] = useState({
    sector: '', fiber_type: '', category: '', district: '', role: '', license_status: '', min_quantity: '', q: '', verified_only: false,
  });

  useEffect(() => {
    let cancelled = false;
    fetchJson(`${API}/district-map`)
      .then((data) => {
        if (cancelled || !isRecord(data)) return;
        const rows = Array.isArray(data.markers) ? data.markers.filter(isRecord) : [];
        setDistrictMarkers(rows.map((row) => ({
          district: String(row.district || ''),
          lat: Number(row.lat) || 0,
          lng: Number(row.lng) || 0,
          total: Number(row.total) || 0,
          producers: Number(row.producers) || 0,
          licensed_exporters: Number(row.licensed_exporters) || 0,
          factories: Number(row.factories) || 0,
          demo: Number(row.demo) || 0,
          quantity_tons: Number(row.quantity_tons) || 0,
        })).filter((row) => row.district && row.lat && row.lng));
        if (typeof data.tile_url === 'string' && data.tile_url) setMapTileUrl(data.tile_url);
        if (typeof data.attribution === 'string' && data.attribution) setMapAttribution(data.attribution);
      })
      .catch(() => { if (!cancelled) setDistrictMarkers([]); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupForm, setGroupForm] = useState({
    title: '', sector: '', product_name: '', target_quantity: '', quantity_unit: 'ton',
    destination_country: '', district: '', description: '',
  });
  const [joinQty, setJoinQty] = useState<Record<string, string>>({});
  const [acceptFee, setAcceptFee] = useState<Record<string, string>>({});
  const [licenseForm, setLicenseForm] = useState({ document_type: '', title: '', storage_reference: '', note: '' });
  const [vaultForm, setVaultForm] = useState({ title: '', document_type: '', issue_date: '', expiry_date: '' });
  const [listingForm, setListingForm] = useState({ sector: '', product_name: '', quantity_tons: '', district: '' });
  const [licenseQueue, setLicenseQueue] = useState<SectionState>(emptySection);
  const [licenseBusinessType, setLicenseBusinessType] = useState('proprietor');
  const [licenseSector, setLicenseSector] = useState('');

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const jobs: [string, React.Dispatch<React.SetStateAction<SectionState>>][] = [
      [`${API}/dashboard`, setDashboard],
      [`${API}/catalog`, setCatalog],
      [`${API}/group-shipments`, setGroups],
      [`${API}/vault`, setVault],
      [`${API}/notifications`, setNotifications],
      [`${API}/activity`, setActivity],
      [`${API}/training`, setTraining],
      [`${API}/community`, setCommunity],
      ...(role === 'admin' || role === 'compliance_auditor'
        ? [[`${API}/license/queue`, setLicenseQueue] as [string, React.Dispatch<React.SetStateAction<SectionState>>]]
        : []),
    ];
    Promise.allSettled(jobs.map(([path]) => fetchJson(path))).then((results) => {
      if (cancelled) return;
      results.forEach((result, index) => {
        const setter = jobs[index][1];
        if (result.status === 'fulfilled') setter({ data: result.value, error: '' });
        else setter({ data: null, error: result.reason instanceof Error ? result.reason.message : String(result.reason) });
      });
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [reloadKey, role]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ business_type: licenseBusinessType });
    if (licenseSector) params.set('sector', licenseSector);
    fetchJson(`${API}/license?${params.toString()}`)
      .then((data) => { if (!cancelled) setLicense({ data, error: '' }); })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLicense({ data: null, error: err instanceof Error ? err.message : String(err) });
        }
      });
    return () => { cancelled = true; };
  }, [licenseBusinessType, licenseSector, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setDiscoveryLoading(true);
      const params = new URLSearchParams();
      if (filters.sector) params.set('sector', filters.sector);
    if (filters.fiber_type) params.set('fiber_type', filters.fiber_type);
      if (filters.category) params.set('category', filters.category);
      if (filters.district) params.set('district', filters.district);
      if (filters.role) params.set('role', filters.role);
      if (filters.license_status) params.set('license_status', filters.license_status);
      if (filters.min_quantity) params.set('min_quantity', filters.min_quantity);
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.verified_only) params.set('verified_only', 'true');
      const query = params.toString();
      fetchJson(`${API}/discovery${query ? `?${query}` : ''}`)
        .then((data) => {
          if (cancelled) return;
          setDiscovery(asRecords(data, ['discovery', 'profiles', 'users', 'people', 'matches']));
          setDiscoveryError('');
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setDiscovery([]);
          setDiscoveryError(err instanceof Error ? err.message : String(err));
        })
        .finally(() => { if (!cancelled) setDiscoveryLoading(false); });
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [filters, reloadKey]);

  const sectors = useMemo(
    () => asRecords(catalog.data, ['sectors', 'catalog', 'categories', 'products']),
    [catalog.data],
  );
  const groupList = useMemo(
    () => asRecords(groups.data, ['group_shipments', 'shipments', 'groups']),
    [groups.data],
  );
  const vaultItems = useMemo(
    () => asRecords(vault.data, ['vault_items', 'documents', 'vault', 'expiry_alerts']),
    [vault.data],
  );
  const notificationList = useMemo(
    () => asRecords(notifications.data, ['notifications']),
    [notifications.data],
  );
  const activityList = useMemo(
    () => asRecords(activity.data, ['activity', 'events', 'activity_events']),
    [activity.data],
  );
  const trainingList = useMemo(
    () => asRecords(training.data, ['lessons', 'training', 'courses', 'modules']),
    [training.data],
  );
  const communityList = useMemo(
    () => asRecords(community.data, ['groups', 'community_groups', 'community']),
    [community.data],
  );

  const licenseQueueList = useMemo(
    () => asRecords(licenseQueue.data, ['queue', 'documents']),
    [licenseQueue.data],
  );
  const canSubmitLicense = ['new_exporter', 'producer', 'factory_owner', 'licensed_exporter', 'admin'].includes(role);
  const canListProduction = ['producer', 'factory_owner', 'licensed_exporter', 'admin'].includes(role);
  const canReviewLicense = role === 'admin' || role === 'compliance_auditor';

  const licenseRecord = asRecord(license.data);
  const licenseSteps = useMemo(() => {
    const direct = asRecords(license.data, ['steps', 'checklist', 'license_steps', 'items']);
    if (direct.length) return direct;
    const application = asRecord(licenseRecord.application);
    return asRecords(application, ['steps', 'checklist', 'documents']);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [license.data]);
  const licenseDocuments = useMemo(
    () => asRecords(license.data, ['documents', 'license_documents', 'uploads']),
    [license.data],
  );
  const licenseProgress = useMemo(() => {
    const given = num(licenseRecord, ['progress_percent', 'progress', 'completion_percent'])
      ?? num(asRecord(licenseRecord.application), ['progress_percent', 'progress']);
    if (given !== null) return given <= 1 ? given * 100 : given;
    if (!licenseSteps.length) return 0;
    const done = licenseSteps.filter((step) => {
      const s = str(step, ['status', 'state']).toLowerCase();
      return bool(step, ['completed', 'is_completed', 'done']) || ['approved', 'issued', 'completed', 'done'].includes(s);
    }).length;
    return (done / licenseSteps.length) * 100;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [license.data, licenseSteps]);
  const licenseNext = str(licenseRecord, ['next_action_bn', 'next_step_bn']) && lang === 'bn'
    ? str(licenseRecord, ['next_action_bn', 'next_step_bn'])
    : str(licenseRecord, ['next_action', 'next_step', 'next_action_en', 'next_step_en']);
  const licenseDisclaimer = lang === 'bn'
    ? str(licenseRecord, ['disclaimer_bn', 'disclaimer_en'])
    : str(licenseRecord, ['disclaimer_en', 'disclaimer_bn']);
  const licenseOrderGuidance = lang === 'bn'
    ? str(licenseRecord, ['order_guidance_bn', 'order_guidance_en'])
    : str(licenseRecord, ['order_guidance_en', 'order_guidance_bn']);
  const licenseOnline = asRecord(licenseRecord.online_application);
  const licenseFeeNote = lang === 'bn'
    ? str(licenseOnline, ['fee_bn', 'fee_en']) : str(licenseOnline, ['fee_en', 'fee_bn']);
  const licenseScanRule = lang === 'bn'
    ? str(licenseOnline, ['scan_rule_bn', 'scan_rule_en'])
    : str(licenseOnline, ['scan_rule_en', 'scan_rule_bn']);
  const shipmentDocuments = useMemo(
    () => asRecords(licenseRecord, ['shipment_documents']),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [license.data],
  );
  const licenseSources = useMemo(
    () => asRecords(licenseRecord, ['sources']),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [license.data],
  );

  const metrics = useMemo(() => {
    const root = asRecord(dashboard.data);
    const buckets = [root.metrics, root.summary, root.analytics, root.stats, root.counts, root.totals, root];
    const out: { key: string; label: string; value: string }[] = [];
    const seen = new Set<string>();
    for (const bucket of buckets) {
      if (!isRecord(bucket)) continue;
      for (const [key, value] of Object.entries(bucket)) {
        if (seen.has(key) || ['id', 'user_id', 'role', 'next_actions', 'onboarding', 'checklist'].includes(key)) continue;
        if (typeof value === 'number' && Number.isFinite(value)) {
          seen.add(key);
          out.push({
            key,
            label: lang === 'bn' ? (METRIC_BN[key] || humanize(key)) : humanize(key),
            value: new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 }).format(value),
          });
        } else if (isRecord(value) && key === 'users_by_role') {
          for (const [roleKey, roleValue] of Object.entries(value)) {
            if (typeof roleValue === 'number' && !seen.has(`role_${roleKey}`)) {
              seen.add(`role_${roleKey}`);
              const label = ROLE_LABELS[roleKey]
                ? (lang === 'bn' ? ROLE_LABELS[roleKey].bn : ROLE_LABELS[roleKey].en)
                : humanize(roleKey);
              out.push({
                key: `role_${roleKey}`, label,
                value: new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(roleValue),
              });
            }
          }
        }
        if (out.length >= 8) break;
      }
      if (out.length >= 8) break;
    }
    return out;
  }, [dashboard.data, lang]);

  const nextActions = useMemo(() => {
    const root = asRecord(dashboard.data);
    const raw = asRecords(root, ['next_actions', 'onboarding', 'checklist', 'first_actions']);
    if (raw.length) {
      return raw.map((item) => ({
        title: lang === 'bn'
          ? str(item, ['title_bn', 'label_bn', 'title', 'label', 'name'])
          : str(item, ['title_en', 'label_en', 'title', 'label', 'name']),
        href: str(item, ['href', 'url', 'link', 'path']) || '#eco-discovery',
        done: bool(item, ['completed', 'done', 'is_completed']),
      })).filter((item) => item.title);
    }
    const strings = strList(root, ['next_actions', 'onboarding']);
    return strings.map((title) => ({ title, href: '#eco-discovery', done: false }));
  }, [dashboard.data, lang]);

  const districtOptions = useMemo(() => {
    const found = new Set<string>(DISTRICTS);
    discovery.forEach((person) => {
      const district = str(person, ['district']);
      if (district) found.add(district);
    });
    return Array.from(found).sort();
  }, [discovery]);

  const fiberOptions = useMemo(() => Array.from(new Set(sectors.map((sector) => str(sector, ['fiber_type'])).filter(Boolean))).sort(), [sectors]);
  const sectorOptions = useMemo(() => sectors.map((sector) => ({
    value: str(sector, ['key', 'slug', 'id', 'sector', 'name_en', 'name']),
    label: lang === 'bn'
      ? str(sector, ['name_bn', 'title_bn', 'name_en', 'name', 'title'])
      : str(sector, ['name_en', 'title_en', 'name', 'title']),
  })).filter((option) => option.value && option.label), [sectors, lang]);

  const canJoinGroup = ['producer', 'licensed_exporter', 'factory_owner', 'admin'].includes(role);
  const canAcceptGroup = ['licensed_exporter', 'factory_owner', 'admin'].includes(role);
  const canCreateGroup = ['producer', 'licensed_exporter', 'factory_owner', 'admin'].includes(role);

  const runAction = async (key: string, work: () => Promise<unknown>, successBn: string, successEn: string) => {
    setBusy(key);
    setNotice('');
    setActionError('');
    try {
      await work();
      setNotice(t(successBn, successEn));
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy('');
    }
  };

  const submitGroup = (event: React.FormEvent) => {
    event.preventDefault();
    void runAction('create-group', () => fetchJson(`${API}/group-shipments`, {
      method: 'POST',
      body: JSON.stringify({
        title: groupForm.title.trim(),
        sector: groupForm.sector,
        product_name: groupForm.product_name.trim(),
        target_quantity: Number(groupForm.target_quantity) || 0,
        quantity_unit: groupForm.quantity_unit,
        destination_country: groupForm.destination_country.trim(),
        district: groupForm.district,
      }),
    }), 'গ্রুপ শিপমেন্ট তৈরি হয়েছে। এখন অন্য উৎপাদকরা যোগ দিতে পারবেন।', 'Group shipment created. Other producers can now join.');
    setShowGroupForm(false);
  };

  const localized = (rec: AnyRecord, base: string): string => {
    if (lang === 'bn') return str(rec, [`${base}_bn`, base, `${base}_en`]);
    return str(rec, [`${base}_en`, base, `${base}_bn`]);
  };

  const formatDate = (value: string): string => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    }).format(date);
  };

  const daysLeft = (value: string): number | null => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return Math.round((date.getTime() - today.getTime()) / 86400000);
  };

  const errorTitle = t('এই অংশটি এখন লোড করা যায়নি', 'This section could not be loaded');
  const retryLabel = t('আবার চেষ্টা করুন', 'Try again');
  const displayName = user?.full_name_bn || user?.factory_name || t('ব্যবহারকারী', 'there');

  const navItems = [
    { href: '#eco-analytics', bn: 'সারসংক্ষেপ', en: 'Summary' },
    { href: '#eco-discovery', bn: 'খুঁজুন', en: 'Discover' },
    { href: '#eco-catalog', bn: 'পণ্যের খাত', en: 'Sectors' },
    { href: '#eco-groups', bn: 'গ্রুপ শিপমেন্ট', en: 'Group shipments' },
    { href: '#eco-license', bn: 'লাইসেন্স', en: 'License' },
    { href: '#eco-vault', bn: 'কাগজের ভল্ট', en: 'Vault' },
    { href: '#eco-training', bn: 'প্রশিক্ষণ', en: 'Training' },
    { href: '#eco-community', bn: 'কমিউনিটি', en: 'Community' },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#F4F0E6] dark:bg-slate-950">
      <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <header className="overflow-hidden rounded-3xl text-white shadow-md" style={{ backgroundColor: GREEN }}>
          <div className="h-1.5" style={{ backgroundColor: RED }} aria-hidden="true" />
          <div className="space-y-5 p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> {roleLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {t('স্থানীয় উৎপাদন থেকে বিশ্ববাজারে', 'From Local Production to Global Markets')}
              </span>
            </div>
            <div className="max-w-3xl space-y-2">
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                {t(`স্বাগতম, ${displayName}`, `Welcome, ${displayName}`)}
              </h1>
              <p className="text-base leading-relaxed text-white/90">{t(focus.bn, focus.en)}</p>
              <p className="text-sm text-white/75">
                {t(
                  'এখানে কোনো টাকা লেনদেন হয় না, বুকিংও হয় না। হিসাব যেখানে আনুমানিক, সেখানে আনুমানিক লেখা আছে।',
                  'No money moves here and no booking is made. Where a figure is an estimate, it is labelled as an estimate.',
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {focus.actions.map((action, index) => (
                action.href.startsWith('#')
                  ? (
                    <a key={action.href + action.en} href={action.href}
                      className={index === 0
                        ? 'rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#006A4E] hover:bg-[#F4F0E6] focus:outline-none focus:ring-2 focus:ring-white/60'
                        : 'rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60'}>
                      {t(action.bn, action.en)}
                    </a>
                  )
                  : (
                    <Link key={action.href + action.en} to={action.href}
                      className="rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60">
                      {t(action.bn, action.en)}
                    </Link>
                  )
              ))}
            </div>
            <nav aria-label={t('ইকোসিস্টেমের অংশসমূহ', 'Ecosystem sections')} className="flex flex-wrap gap-2 border-t border-white/20 pt-4">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60">
                  {t(item.bn, item.en)}
                </a>
              ))}
            </nav>
          </div>
        </header>

        {notice ? (
          <div className="rounded-2xl border border-[#006A4E]/30 bg-[#006A4E]/5 p-4 text-sm font-medium text-slate-800 dark:text-slate-100" role="status">
            {notice}
          </div>
        ) : null}
        {actionError ? (
          <div className="rounded-2xl border border-[#F42A41]/30 bg-[#F42A41]/5 p-4 text-sm text-slate-800 dark:text-slate-100" role="alert">
            <span className="font-semibold">{t('কাজটি সম্পন্ন হয়নি। ', 'That action did not complete. ')}</span>
            {actionError}
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-4" aria-busy="true" aria-label={t('লোড হচ্ছে', 'Loading')}>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`${cardClass} h-28 p-5`}>
                  <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-4 h-7 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t('আপনার ইকোসিস্টেমের তথ্য আনা হচ্ছে...', 'Loading your ecosystem...')}
            </p>
          </div>
        ) : null}

        {/* Analytics summary */}
        <Section
          id="eco-analytics"
          icon={<LayoutGrid className="h-5 w-5" aria-hidden="true" />}
          title={t('আপনার সারসংক্ষেপ', 'Your summary')}
          subtitle={t('আপনার ভূমিকা অনুযায়ী গুরুত্বপূর্ণ সংখ্যা আর পরের কাজ।', 'The numbers and next actions that matter for your role.')}
          error={dashboard.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {metrics.length ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {metrics.map((metric) => (
                <div key={metric.key} className={`${cardClass} p-5`}>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{metric.label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#006A4E] dark:text-emerald-300">{metric.value}</p>
                </div>
              ))}
            </div>
          ) : !loading ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: t('খুঁজে পাওয়া মানুষ', 'People discovered'), value: discovery.length },
                { label: t('গ্রুপ শিপমেন্ট', 'Group shipments'), value: groupList.length },
                { label: t('পণ্যের খাত', 'Product sectors'), value: sectors.length },
                { label: t('কমিউনিটি গ্রুপ', 'Community groups'), value: communityList.length },
              ].map((item) => (
                <div key={item.label} className={`${cardClass} p-5`}>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#006A4E] dark:text-emerald-300">{item.value}</p>
                </div>
              ))}
            </div>
          ) : null}
          {nextActions.length ? (
            <div className={`${cardClass} p-5`}>
              <h3 className="font-semibold text-slate-900 dark:text-white">{t('পরের কাজগুলো', 'Your next actions')}</h3>
              <ul className="mt-3 space-y-2">
                {nextActions.slice(0, 5).map((action, index) => (
                  <li key={`${action.title}-${index}`} className="flex items-center gap-3 text-sm">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${action.done ? 'bg-[#006A4E] text-white' : 'bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300'}`}>
                      {action.done ? '✓' : index + 1}
                    </span>
                    {action.href.startsWith('#')
                      ? <a href={action.href} className="font-medium text-slate-800 hover:text-[#006A4E] dark:text-slate-100">{action.title}</a>
                      : <Link to={action.href} className="font-medium text-slate-800 hover:text-[#006A4E] dark:text-slate-100">{action.title}</Link>}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Section>

        {/* Discovery */}
        <Section
          id="eco-discovery"
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
          title={t('মানুষ ও প্রতিষ্ঠান খুঁজুন', 'Discover people and businesses')}
          subtitle={t(
            'খাত, জেলা, ভূমিকা, লাইসেন্স আর পরিমাণ দিয়ে ছাঁকুন। যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই দেখানো হয়।',
            'Filter by sector, district, role, license and quantity. Contact details appear only after both sides agree.',
          )}
          error={discoveryError}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {canListProduction ? (
            <form
              className={`${cardClass} grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5`}
              aria-label={t('আমার উৎপাদন তালিকাভুক্ত করুন', 'List my production')}
              onSubmit={(event) => {
                event.preventDefault();
                const qty = Number(listingForm.quantity_tons);
                if (!listingForm.sector || !(qty > 0)) {
                  setActionError(t('খাত বেছে নিন আর ০-এর বেশি পরিমাণ দিন।', 'Choose a sector and enter a quantity above 0.'));
                  return;
                }
                void runAction('create-listing', () => fetchJson(`${API}/listings`, {
                  method: 'POST',
                  body: JSON.stringify({
                    sector: listingForm.sector,
                    product_name: listingForm.product_name.trim(),
                    quantity_tons: qty,
                    district: listingForm.district || null,
                  }),
                }), 'আপনার উৎপাদন তালিকায় যোগ হয়েছে।', 'Your production is now listed.');
                setListingForm({ sector: '', product_name: '', quantity_tons: '', district: '' });
              }}
            >
              <div>
                <label htmlFor="listing-sector" className={labelClass}>{t('পণ্যের খাত', 'Product sector')}</label>
                <select id="listing-sector" required value={listingForm.sector}
                  onChange={(e) => setListingForm((f) => ({ ...f, sector: e.target.value }))} className={inputClass}>
                  <option value="">{t('খাত বেছে নিন', 'Choose a sector')}</option>
                  {sectorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="listing-product" className={labelClass}>{t('পণ্যের নাম', 'Product name')}</label>
                <input id="listing-product" required value={listingForm.product_name}
                  onChange={(e) => setListingForm((f) => ({ ...f, product_name: e.target.value }))}
                  placeholder={t('যেমন: পাটের আঁশের বেল', 'For example: jute fiber bale')} className={inputClass} />
              </div>
              <div>
                <label htmlFor="listing-qty" className={labelClass}>{t('পরিমাণ (টন)', 'Quantity (tons)')}</label>
                <input id="listing-qty" required type="number" min="0.01" step="any" value={listingForm.quantity_tons}
                  onChange={(e) => setListingForm((f) => ({ ...f, quantity_tons: e.target.value }))}
                  placeholder="1" className={inputClass} />
              </div>
              <div>
                <label htmlFor="listing-district" className={labelClass}>{t('জেলা', 'District')}</label>
                <select id="listing-district" value={listingForm.district}
                  onChange={(e) => setListingForm((f) => ({ ...f, district: e.target.value }))} className={inputClass}>
                  <option value="">{t('জেলা বেছে নিন', 'Choose a district')}</option>
                  {districtOptions.map((district) => <option key={district} value={district}>{district}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button type="submit" disabled={busy === 'create-listing'} className={primaryBtn}>
                  {busy === 'create-listing' ? t('যোগ হচ্ছে...', 'Listing...') : t('উৎপাদন তালিকাভুক্ত করুন', 'List my production')}
                </button>
              </div>
            </form>
          ) : null}
          <form
            className={`${cardClass} grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4`}
            onSubmit={(event) => event.preventDefault()}
            aria-label={t('খোঁজার ছাঁকনি', 'Discovery filters')}
          >
            <div className="sm:col-span-2">
              <label htmlFor="eco-q" className={labelClass}>{t('নাম, পণ্য বা জায়গা লিখে খুঁজুন', 'Search by name, product or place')}</label>
              <input id="eco-q" type="search" value={filters.q} placeholder={t('যেমন: পাটের আঁশ, যশোর', 'For example: jute fiber, Jashore')}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label htmlFor="eco-sector" className={labelClass}>{t('পণ্যের খাত', 'Product sector')}</label>
              <select id="eco-sector" value={filters.sector} onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))} className={inputClass}>
                <option value="">{t('সব খাত', 'All sectors')}</option>
                {sectorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
              <div>
                <label htmlFor="eco-fiber" className={labelClass}>{t('আঁশের ধরন', 'Fiber type')}</label>
                <select id="eco-fiber" value={filters.fiber_type} onChange={(e) => setFilters((f) => ({ ...f, fiber_type: e.target.value }))} className={inputClass}>
                  <option value="">{t('সব আঁশ', 'All fibers')}</option>
                  {fiberOptions.map((fiber) => <option key={fiber} value={fiber}>{fiber.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="eco-category" className={labelClass}>{t('পণ্যের ধরন', 'Product category')}</label>
                <select id="eco-category" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))} className={inputClass}>
                  <option value="">{t('সব ধরন', 'All categories')}</option>
                  <option value="fresh_vegetable">{t('তাজা সবজি', 'Fresh vegetables')}</option>
                  <option value="fiber">{t('প্রাকৃতিক আঁশ', 'Natural fibers')}</option>
                  <option value="niche">{t('নিশ পণ্য', 'Niche products')}</option>
                  <option value="core">{t('মূল খাত', 'Core sectors')}</option>
                </select>
              </div>
            <div>
              <label htmlFor="eco-district" className={labelClass}>{t('জেলা', 'District')}</label>
              <select id="eco-district" value={filters.district} onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))} className={inputClass}>
                <option value="">{t('সব জেলা', 'All districts')}</option>
                {districtOptions.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="eco-role" className={labelClass}>{t('ভূমিকা', 'Role')}</label>
              <select id="eco-role" value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))} className={inputClass}>
                <option value="">{t('সব ভূমিকা', 'All roles')}</option>
                {ALL_ROLES.map((item) => (
                  <option key={item} value={item}>{t(ROLE_LABELS[item].bn, ROLE_LABELS[item].en)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="eco-license-status" className={labelClass}>{t('লাইসেন্সের অবস্থা', 'License status')}</label>
              <select id="eco-license-status" value={filters.license_status} onChange={(e) => setFilters((f) => ({ ...f, license_status: e.target.value }))} className={inputClass}>
                <option value="">{t('যেকোনো অবস্থা', 'Any status')}</option>
                {LICENSE_STATUSES.map((item) => <option key={item.value} value={item.value}>{t(item.bn, item.en)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="eco-min-qty" className={labelClass}>{t('সর্বনিম্ন পরিমাণ', 'Minimum quantity')}</label>
              <input id="eco-min-qty" type="number" min="0" step="any" value={filters.min_quantity} placeholder="0"
                onChange={(e) => setFilters((f) => ({ ...f, min_quantity: e.target.value }))} className={inputClass} />
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <label htmlFor="eco-verified" className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <input id="eco-verified" type="checkbox" checked={filters.verified_only}
                  onChange={(e) => setFilters((f) => ({ ...f, verified_only: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#006A4E]" />
                {t('শুধু যাচাইকৃত', 'Verified only')}
              </label>
              <button type="button" className={ghostBtn}
                onClick={() => setFilters({ sector: '', fiber_type: '', category: '', district: '', role: '', license_status: '', min_quantity: '', q: '', verified_only: false })}>
                {t('ছাঁকনি মুছুন', 'Clear filters')}
              </button>
            </div>
          </form>

          {districtMarkers.length > 0 ? (
            <div className={`${cardClass} p-5`}>
              <h3 className="mb-1 font-bold text-slate-900 dark:text-white">
                {t('জেলা অনুযায়ী মানচিত্র', 'Producers and exporters by district')}
              </h3>
              <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                {t(
                  'কোন জেলায় কতজন উৎপাদক ও রপ্তানিকারক আছেন দেখুন। জেলা বেছে নিলে নিচের তালিকা সেই জেলায় ছাঁকা হবে।',
                  'See where producers and exporters are. Selecting a district filters the list below.',
                )}
              </p>
              <React.Suspense fallback={(
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t('মানচিত্র লোড হচ্ছে...', 'Loading map...')}
                </p>
              )}>
                <DistrictMap
                  markers={districtMarkers}
                  tileUrl={mapTileUrl}
                  attribution={mapAttribution}
                  lang={lang}
                  onSelectDistrict={(district) => setFilters((f) => ({ ...f, district }))}
                />
              </React.Suspense>
            </div>
          ) : null}

          <p className="text-sm text-slate-600 dark:text-slate-400" aria-live="polite">
            {discoveryLoading
              ? t('খোঁজা হচ্ছে...', 'Searching...')
              : t(`${discovery.length}টি ফলাফল পাওয়া গেছে`, `${discovery.length} result${discovery.length === 1 ? '' : 's'} found`)}
          </p>

          {!discoveryLoading && discovery.length === 0 && !discoveryError ? (
            <EmptyState
              title={t('এই ছাঁকনিতে কাউকে পাওয়া যায়নি', 'No one matches these filters yet')}
              body={t(
                'ছাঁকনি একটু শিথিল করে আবার দেখুন, অথবা পাশের জেলাগুলোও যোগ করুন। নতুন উৎপাদক ও রপ্তানিকারক প্রতিদিন যোগ হচ্ছেন।',
                'Try widening the filters or adding nearby districts. New producers and exporters join every day.',
              )}
              actionLabel={t('ছাঁকনি মুছে সবাইকে দেখুন', 'Clear filters and see everyone')}
              onAction={() => setFilters({ sector: '', fiber_type: '', category: '', district: '', role: '', license_status: '', min_quantity: '', q: '', verified_only: false })}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {discovery.map((person, index) => {
                const name = localized(person, 'full_name') || localized(person, 'name')
                  || str(person, ['factory_name', 'business_name', 'company_name'])
                  || t('নাম দেওয়া হয়নি', 'Name not shared');
                const personRole = str(person, ['role']).toLowerCase();
                const product = localized(person, 'product_name') || localized(person, 'product')
                  || localized(person, 'sector_name') || str(person, ['sector']);
                const district = str(person, ['district']);
                const division = str(person, ['division']);
                const quantity = num(person, ['total_quantity_tons', 'quantity', 'available_quantity', 'production_quantity', 'capacity']);
                const unit = str(person, ['quantity_unit', 'unit']) || 'ton';
                const licenseStatus = str(person, ['license_status', 'licence_status']);
                const verified = bool(person, ['is_verified', 'verified', 'license_verified']);
                const rating = num(person, ['rating', 'average_rating']);
                const ratingCount = num(person, ['rating_count', 'review_count', 'ratings_count']);
                const contactReady = bool(person, ['contact_ready']);
                const languages = strList(person, ['languages', 'preferred_languages']);
                const id = str(person, ['id', 'user_id', 'profile_id']) || `${name}-${index}`;
                return (
                  <article key={id} className={`${cardClass} space-y-3 p-5`}>
                    <div className="flex items-start gap-3">
                      <SafeImage src={str(person, ['avatar_url', 'photo_url'])} alt={name} className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-[#006A4E]/20" />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold text-slate-900 dark:text-white">{name}</h3>
                        <p className="text-xs font-medium text-[#006A4E] dark:text-emerald-300">
                          {ROLE_LABELS[personRole] ? t(ROLE_LABELS[personRole].bn, ROLE_LABELS[personRole].en) : humanize(personRole || 'member')}
                        </p>
                        {(district || division) ? (
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {[district, division].filter(Boolean).join(', ')}
                          </p>
                        ) : null}
                      </div>
                      {verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#006A4E] px-2 py-1 text-[11px] font-semibold text-white">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" /> {t('যাচাইকৃত', 'Verified')}
                        </span>
                      ) : null}
                    </div>
                    {str(person, ['company', 'factory_name']) && str(person, ['company', 'factory_name']) !== name ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{str(person, ['company', 'factory_name'])}</p>
                    ) : null}
                    {str(person, ['image_url']) ? <SafeImage src={str(person, ['image_url'])} alt={product || name} className="h-36 w-full rounded-xl object-cover" /> : null}
                    {product ? <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{humanize(product)}</p> : null}
                    <div className="flex flex-wrap gap-2">
                      {licenseStatus ? <StatusPill status={licenseStatus} lang={lang} /> : null}
                      {bool(person, ['is_demo']) ? (
                        <span className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                          {t('ডেমো অ্যাকাউন্ট', 'Demo account')}
                        </span>
                      ) : null}
                      {quantity !== null ? (
                        <span className="inline-flex rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {t('পরিমাণ', 'Quantity')}: {quantity} {unit}
                        </span>
                      ) : null}
                      {rating !== null ? (
                        <span className="inline-flex rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {t('রেটিং', 'Rating')}: {rating.toFixed(1)}{ratingCount !== null ? ` (${ratingCount})` : ''}
                        </span>
                      ) : null}
                      {languages.length ? (
                        <span className="inline-flex rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {languages.join(', ')}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {contactReady
                        ? t('যোগাযোগের জন্য প্রস্তুত।', 'Ready to connect.')
                        : t('যোগাযোগের তথ্য দুই পক্ষের সম্মতির পর দেখানো হবে।', 'Contact details are shared after both sides agree.')}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </Section>

        {/* Catalog */}
        <Section
          id="eco-catalog"
          icon={<Boxes className="h-5 w-5" aria-hidden="true" />}
          title={t('বাংলাদেশের রপ্তানি পণ্যের খাত', 'Bangladesh export product sectors')}
          subtitle={t(
            'প্রতিটি খাতে প্রয়োজনীয় কাগজ, চাহিদার বাজার আর গ্রুপ শিপমেন্টে মানানসই কিনা তা দেখুন। শুল্কের তথ্য আনুমানিক, বর্তমান হার যাচাই করে নিন।',
            'For each sector, see required documents, demand markets and group shipment fit. Duty notes are indicative, so check the current tariff.',
          )}
          error={catalog.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {sectors.length === 0 && !loading && !catalog.error ? (
            <EmptyState
              title={t('খাতের তালিকা এখনো আসেনি', 'Sector catalog is not available yet')}
              body={t('তালিকা এলে এখানে সব খাত দেখা যাবে। আপাতত মানুষ খুঁজে এগিয়ে যান।', 'Sectors will appear here once the catalog loads. For now, continue with discovery.')}
              actionLabel={t('মানুষ খুঁজুন', 'Discover people')}
              href="#eco-discovery"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sectors.map((sector, index) => {
                const name = localized(sector, 'name') || localized(sector, 'title') || humanize(str(sector, ['key', 'sector']));
                const hs = str(sector, ['hs_chapters', 'hs_code', 'hs', 'hs_codes']);
                const documents = strList(sector, ['required_documents', 'documents', 'document_requirements']);
                const markets = strList(sector, ['demand_markets', 'markets', 'top_markets', 'destination_markets']);
                const duty = localized(sector, 'duty_note') || str(sector, ['duty', 'duty_range']);
                const groupFit = sector.group_shipment_fit;
                const quality = localized(sector, 'quality_needs') || localized(sector, 'quality_note');
                const description = localized(sector, 'description');
                const key = str(sector, ['key', 'slug', 'id']) || `${name}-${index}`;
                return (
                  <article key={key} className={`${cardClass} space-y-3 p-5`}>
                    <SafeImage src={str(sector, ['image_url'])} alt={name} className="h-40 w-full rounded-xl object-cover" />
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-slate-900 dark:text-white">{name}</h3>
                      {typeof groupFit === 'boolean' ? (
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${groupFit ? 'bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {groupFit ? t('গ্রুপে মানানসই', 'Group fit') : t('একক রপ্তানি', 'Solo export')}
                        </span>
                      ) : null}
                    </div>
                    {description ? <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p> : null}
                    {hs ? <p className="text-xs text-slate-500 dark:text-slate-400"><span className="font-semibold">HS:</span> {hs}</p> : null}
                    {markets.length ? (
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">{t('চাহিদার বাজার', 'Demand markets')}:</span> {markets.join(', ')}
                      </p>
                    ) : null}
                    {documents.length ? (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('প্রয়োজনীয় কাগজ', 'Required documents')}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {documents.slice(0, 6).map((doc) => (
                            <span key={doc} className="rounded-full bg-[#F4F0E6] dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200">{doc}</span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {quality ? <p className="text-xs text-slate-500 dark:text-slate-400">{t('মান যাচাই', 'Quality needs')}: {quality}</p> : null}
                    {duty ? (
                      <p className="rounded-xl bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                        {t('শুল্কের ধারণা (আনুমানিক, বর্তমান হার যাচাই করুন)', 'Duty note (estimate, check current tariff)')}: {duty}
                      </p>
                    ) : null}
                    <button type="button" className="text-sm font-semibold text-[#006A4E] dark:text-emerald-300 hover:underline"
                      onClick={() => {
                        setFilters((f) => ({ ...f, sector: str(sector, ['key', 'slug', 'id', 'name_en', 'name']) }));
                        document.getElementById('eco-discovery')?.scrollIntoView({ behavior: 'smooth' });
                      }}>
                      {t('এই খাতের মানুষ দেখুন', 'See people in this sector')}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </Section>

        {/* Group shipments */}
        <Section
          id="eco-groups"
          icon={<Ship className="h-5 w-5" aria-hidden="true" />}
          title={t('গ্রুপ শিপমেন্ট', 'Group shipments')}
          subtitle={t(
            'ছোট ছোট উৎপাদন মিলে রপ্তানির পরিমাণ হয়। যেমন দশজন উৎপাদকের এক টন করে আনারসের পাতার আঁশ মিলে দশ টন। ভাগের হিসাব আনুমানিক, টাকা প্ল্যাটফর্মে লেনদেন হয় না।',
            'Small lots combine into export volume. For example, ten producers with one ton of pineapple leaf fiber each make ten tons. Share figures are estimates and no money moves on the platform.',
          )}
          error={groups.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {canCreateGroup ? (
            <div className="flex flex-wrap gap-3">
              <button type="button" className={primaryBtn} onClick={() => setShowGroupForm((v) => !v)} aria-expanded={showGroupForm}>
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
                {showGroupForm ? t('ফর্ম বন্ধ করুন', 'Close form') : t('নতুন গ্রুপ শিপমেন্ট শুরু করুন', 'Start a group shipment')}
              </button>
            </div>
          ) : null}
          {showGroupForm && canCreateGroup ? (
            <form onSubmit={submitGroup} className={`${cardClass} grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3`} aria-label={t('নতুন গ্রুপ শিপমেন্ট', 'New group shipment')}>
              <div>
                <label htmlFor="group-title" className={labelClass}>{t('শিরোনাম', 'Title')}</label>
                <input id="group-title" required value={groupForm.title} onChange={(e) => setGroupForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder={t('যেমন: যশোর আনারসের পাতার আঁশ গ্রুপ', 'For example: Jashore pineapple leaf fiber group')} className={inputClass} />
              </div>
              <div>
                <label htmlFor="group-product" className={labelClass}>{t('পণ্যের নাম', 'Product name')}</label>
                <input id="group-product" required value={groupForm.product_name} onChange={(e) => setGroupForm((f) => ({ ...f, product_name: e.target.value }))}
                  placeholder={t('যেমন: আনারসের পাতা থেকে তৈরি আঁশ', 'For example: pineapple leaf fiber')} className={inputClass} />
              </div>
              <div>
                <label htmlFor="group-sector" className={labelClass}>{t('পণ্যের খাত', 'Sector')}</label>
                <select id="group-sector" value={groupForm.sector} onChange={(e) => setGroupForm((f) => ({ ...f, sector: e.target.value }))} className={inputClass}>
                  <option value="">{t('খাত বেছে নিন', 'Choose a sector')}</option>
                  {sectorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="group-target" className={labelClass}>{t('লক্ষ্য পরিমাণ', 'Target quantity')}</label>
                <input id="group-target" type="number" min="0" step="any" required value={groupForm.target_quantity}
                  onChange={(e) => setGroupForm((f) => ({ ...f, target_quantity: e.target.value }))} placeholder="10" className={inputClass} />
              </div>
              <div>
                <label htmlFor="group-unit" className={labelClass}>{t('একক', 'Unit')}</label>
                <select id="group-unit" value={groupForm.quantity_unit} onChange={(e) => setGroupForm((f) => ({ ...f, quantity_unit: e.target.value }))} className={inputClass}>
                  <option value="ton">{t('টন', 'Ton')}</option>
                  <option value="kg">{t('কেজি', 'Kg')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="group-destination" className={labelClass}>{t('গন্তব্য দেশ', 'Destination country')}</label>
                <input id="group-destination" value={groupForm.destination_country} onChange={(e) => setGroupForm((f) => ({ ...f, destination_country: e.target.value }))}
                  placeholder={t('যেমন: চীন', 'For example: China')} className={inputClass} />
              </div>
              <div>
                <label htmlFor="group-district" className={labelClass}>{t('জেলা', 'District')}</label>
                <select id="group-district" value={groupForm.district} onChange={(e) => setGroupForm((f) => ({ ...f, district: e.target.value }))} className={inputClass}>
                  <option value="">{t('জেলা বেছে নিন', 'Choose a district')}</option>
                  {districtOptions.map((district) => <option key={district} value={district}>{district}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button type="submit" disabled={busy === 'create-group'} className={primaryBtn}>
                  {busy === 'create-group' ? t('তৈরি হচ্ছে...', 'Creating...') : t('গ্রুপ তৈরি করুন', 'Create group')}
                </button>
              </div>
            </form>
          ) : null}

          {groupList.length === 0 && !loading && !groups.error ? (
            <EmptyState
              title={t('এখনো কোনো গ্রুপ শিপমেন্ট নেই', 'No group shipments yet')}
              body={canCreateGroup
                ? t('আপনিই প্রথম গ্রুপটি শুরু করুন। পণ্য আর লক্ষ্য পরিমাণ দিলে কাছের উৎপাদকরা যোগ দিতে পারবেন।', 'Start the first group. Add your product and target quantity so nearby producers can join.')
                : t('গ্রুপ তৈরি হলে এখানে দেখা যাবে। আপাতত পণ্যের খাত আর উৎপাদকদের দেখুন।', 'Groups will appear here once created. For now, browse sectors and producers.')}
              actionLabel={canCreateGroup ? t('গ্রুপ শুরু করুন', 'Start a group') : t('পণ্যের খাত দেখুন', 'Browse sectors')}
              href={canCreateGroup ? undefined : '#eco-catalog'}
              onAction={canCreateGroup ? () => setShowGroupForm(true) : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {groupList.map((group, index) => {
                const id = str(group, ['id', 'group_id', 'shipment_id']) || `group-${index}`;
                const title = localized(group, 'title') || localized(group, 'product_name') || t('গ্রুপ শিপমেন্ট', 'Group shipment');
                const product = localized(group, 'product_name') || str(group, ['sector']);
                const status = str(group, ['status', 'state']);
                const target = num(group, ['target_quantity', 'target_tons', 'target', 'required_quantity']);
                const current = num(group, ['filled_tons', 'current_quantity', 'filled_quantity', 'total_quantity', 'quantity']);
                const unit = str(group, ['quantity_unit', 'unit']) || 'ton';
                const percent = num(group, ['fill_percent', 'fill_pct', 'progress_percent', 'progress'])
                  ?? (target && current !== null && target > 0 ? (current / target) * 100 : 0);
                const members = asRecords(group, ['members', 'participants']);
                const memberCount = num(group, ['member_count', 'members_count']) ?? (members.length || null);
                const destination = localized(group, 'destination_country') || localized(group, 'destination');
                const district = str(group, ['district']);
                const fee = num(group, ['fee_percent', 'exporter_fee_pct', 'exporter_fee_percent']);
                const exporterName = str(group, ['exporter_name', 'lead_exporter_name', 'accepted_by_name']);
                const share = num(group, ['my_share_percent', 'share_percent', 'share_pct']);
                return (
                  <article key={id} className={`${cardClass} space-y-4 p-5`}>
                    <SafeImage src={str(group, ['image_url'])} alt={title} className="h-40 w-full rounded-xl object-cover" />
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                          {[product ? humanize(product) : '', district, destination ? `${t('গন্তব্য', 'Destination')}: ${destination}` : '']
                            .filter(Boolean).join(' | ')}
                        </p>
                      </div>
                      <StatusPill status={status} lang={lang} />
                    </div>
                    <ProgressBar
                      percent={percent <= 1 && percent > 0 ? percent * 100 : percent}
                      label={target !== null
                        ? `${current ?? 0} / ${target} ${unit}`
                        : t('দল পূরণের অগ্রগতি', 'Group fill progress')}
                    />
                    <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                      {memberCount !== null ? (
                        <span className="rounded-full bg-[#F4F0E6] dark:bg-slate-800 px-2.5 py-1">
                          {t('সদস্য', 'Members')}: {memberCount}
                        </span>
                      ) : null}
                      {fee !== null ? (
                        <span className="rounded-full bg-[#F4F0E6] dark:bg-slate-800 px-2.5 py-1">
                          {t('রপ্তানিকারকের ফি', 'Exporter fee')}: {fee}%
                        </span>
                      ) : null}
                      {share !== null ? (
                        <span className="rounded-full bg-[#F4F0E6] dark:bg-slate-800 px-2.5 py-1">
                          {t('আমার ভাগ (আনুমানিক)', 'My share (estimate)')}: {share}%
                        </span>
                      ) : null}
                      {exporterName ? (
                        <span className="rounded-full bg-[#006A4E]/10 px-2.5 py-1 text-[#006A4E] dark:text-emerald-300">
                          {t('দায়িত্বে', 'Lead exporter')}: {exporterName}
                        </span>
                      ) : null}
                    </div>
                    {members.length ? (
                      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                        {members.slice(0, 5).map((member, memberIndex) => {
                          const memberName = localized(member, 'full_name') || localized(member, 'name') || t('সদস্য', 'Member');
                          const memberQty = num(member, ['quantity_tons', 'quantity', 'contribution_quantity']);
                          const memberDistrict = str(member, ['district']);
                          const memberShare = num(member, ['share_percent', 'share_pct']);
                          return (
                            <li key={`${id}-member-${memberIndex}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F0E6]/70 dark:bg-slate-800/60 px-3 py-2">
                              <span className="font-medium">{memberName}{memberDistrict ? `, ${memberDistrict}` : ''}</span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {memberQty !== null ? `${memberQty} ${unit}` : ''}
                                {memberShare !== null ? ` | ${memberShare}%` : ''}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                    {((canJoinGroup && ['forming', 'ready'].includes(status.toLowerCase()))
                      || (canAcceptGroup && ['forming', 'ready', 'exporter_review'].includes(status.toLowerCase())))
                      && id !== `group-${index}` ? (
                      <div className="flex flex-wrap items-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                        {canJoinGroup ? (
                          <>
                            <div className="w-32">
                              <label htmlFor={`join-qty-${id}`} className={labelClass}>{t('আমার পরিমাণ', 'My quantity')} ({unit})</label>
                              <input id={`join-qty-${id}`} type="number" min="0" step="any" value={joinQty[id] || ''}
                                onChange={(e) => setJoinQty((v) => ({ ...v, [id]: e.target.value }))} placeholder="1" className={inputClass} />
                            </div>
                            <button type="button" disabled={busy === `join-${id}`} className={primaryBtn}
                              onClick={() => {
                                const qty = joinQty[id] === undefined || joinQty[id] === '' ? 1 : Number(joinQty[id]);
                                if (!(qty > 0)) {
                                  setActionError(t('পরিমাণ ০-এর বেশি হতে হবে।', 'Quantity must be above 0.'));
                                  return;
                                }
                                void runAction(`join-${id}`, () => fetchJson(`${API}/group-shipments/${encodeURIComponent(id)}/join`, {
                                  method: 'POST',
                                  body: JSON.stringify({ quantity: qty, quantity_unit: unit }),
                                }), 'আপনি এই গ্রুপে যোগ দিয়েছেন।', 'You have joined this group.');
                              }}>
                              {busy === `join-${id}` ? t('যোগ দেওয়া হচ্ছে...', 'Joining...') : t('গ্রুপে যোগ দিন', 'Join group')}
                            </button>
                          </>
                        ) : null}
                        {canAcceptGroup ? (
                          <>
                            <div className="w-32">
                              <label htmlFor={`accept-fee-${id}`} className={labelClass}>{t('আমার ফি (%)', 'My fee (%)')}</label>
                              <input id={`accept-fee-${id}`} type="number" min="0" max="30" step="any" value={acceptFee[id] || ''}
                                onChange={(e) => setAcceptFee((v) => ({ ...v, [id]: e.target.value }))} placeholder="5" className={inputClass} />
                            </div>
                            <button type="button" disabled={busy === `accept-${id}`} className={ghostBtn}
                              onClick={() => {
                                const raw = acceptFee[id];
                                const feeValue = raw === undefined || raw === '' ? NaN : Number(raw);
                                if (!Number.isFinite(feeValue) || feeValue < 0 || feeValue > 30) {
                                  setActionError(t('ফি ০ থেকে ৩০ শতাংশের মধ্যে লিখুন। ফি একবার ঠিক হলে বদলানো যাবে না।', 'Enter a fee between 0 and 30 percent. Once set, the fee cannot be changed.'));
                                  return;
                                }
                                void runAction(`accept-${id}`, () => fetchJson(`${API}/group-shipments/${encodeURIComponent(id)}/accept`, {
                                  method: 'POST',
                                  body: JSON.stringify({ fee_percent: feeValue }),
                                }), 'গ্রুপটি আপনার লাইসেন্সের অধীনে গৃহীত হয়েছে।', 'Group accepted under your license.');
                              }}>
                              {busy === `accept-${id}` ? t('গ্রহণ করা হচ্ছে...', 'Accepting...') : t('লাইসেন্সে গ্রহণ করুন', 'Accept under my license')}
                            </button>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </Section>

        {/* License */}
        <Section
          id="eco-license"
          icon={<Landmark className="h-5 w-5" aria-hidden="true" />}
          title={t('রপ্তানি লাইসেন্সের ধাপ', 'Exporter license checklist')}
          subtitle={t(
            'ট্রেড লাইসেন্স থেকে ইআরসি পর্যন্ত প্রতিটি ধাপ, কোথা থেকে পাবেন আর কোন কাগজ লাগবে। সরকারি অনুমোদনের নিশ্চয়তা দেওয়া হয় না, সময়ের হিসাব আনুমানিক।',
            'Every step from trade license to ERC, where to get it and which document is needed. Government approval is not guaranteed and time figures are estimates.',
          )}
          error={license.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          <div className={`${cardClass} space-y-4 p-5`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="license-business-type" className={labelClass}>
                  {t('ব্যবসার ধরন', 'Business type')}
                </label>
                <select id="license-business-type" value={licenseBusinessType}
                  onChange={(e) => setLicenseBusinessType(e.target.value)} className={inputClass}>
                  {BUSINESS_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>{t(option.bn, option.en)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="license-sector" className={labelClass}>
                  {t('পণ্যের খাত', 'Product sector')}
                </label>
                <select id="license-sector" value={licenseSector}
                  onChange={(e) => setLicenseSector(e.target.value)} className={inputClass}>
                  <option value="">{t('আমার খাত বা এখনো ঠিক হয়নি', 'My sector, or not decided yet')}</option>
                  {sectorOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {licenseOrderGuidance ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">{licenseOrderGuidance}</p>
            ) : null}
            {licenseFeeNote || licenseScanRule ? (
              <p className="rounded-xl bg-[#F4F0E6]/70 px-4 py-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                {licenseFeeNote}
                {licenseScanRule ? <> {t('অনলাইন আবেদন', 'Online application')}: olm.ccie.gov.bd. {licenseScanRule}</> : null}
              </p>
            ) : null}
            <ProgressBar percent={licenseProgress} label={t('লাইসেন্সের অগ্রগতি', 'License progress')} />
            {licenseNext ? (
              <p className="rounded-xl bg-[#006A4E]/5 dark:bg-emerald-950/40 px-4 py-3 text-sm text-slate-800 dark:text-slate-100">
                <span className="font-semibold">{t('পরের কাজ', 'Next action')}: </span>{licenseNext}
              </p>
            ) : null}
            {licenseSteps.length === 0 && !loading && !license.error ? (
              <EmptyState
                title={t('লাইসেন্সের ধাপ এখনো শুরু হয়নি', 'License steps have not started yet')}
                body={role === 'new_exporter'
                  ? t('প্রথম ধাপ ট্রেড লাইসেন্স। কাগজ তৈরি হলে নিচের ফর্মে জমা দিন, অবস্থা এখানেই দেখা যাবে।', 'The first step is the trade license. When a document is ready, submit it with the form below and track its status here.')
                  : t('এই অ্যাকাউন্টের জন্য লাইসেন্সের ধাপ দেখানো হচ্ছে না। নতুন রপ্তানিকারকরা এখানে ধাপে ধাপে এগোন।', 'No license steps are shown for this account. New exporters work through the steps here.')}
                actionLabel={t('প্রশিক্ষণ দেখুন', 'See training')}
                href="#eco-training"
              />
            ) : (
              <ol className="space-y-3">
                {licenseSteps.map((step, index) => {
                  const title = localized(step, 'title') || localized(step, 'name') || localized(step, 'step')
                    || humanize(str(step, ['key', 'step_key', 'document_type'])) || `${t('ধাপ', 'Step')} ${index + 1}`;
                  const description = localized(step, 'description') || localized(step, 'explanation') || localized(step, 'where_to_get');
                  const status = str(step, ['status', 'state']);
                  const done = bool(step, ['completed', 'is_completed', 'done'])
                    || ['approved', 'issued', 'completed', 'done'].includes(status.toLowerCase());
                  const note = str(step, ['reviewer_note']) || localized(step, 'note');
                  const category = str(step, ['category']);
                  const source = str(step, ['source']);
                  const conditional = step.required === false;
                  return (
                    <li key={`${title}-${index}`} className="flex gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 p-4">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-[#006A4E] text-white' : 'bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300'}`}>
                        {done ? '✓' : index + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
                          <StatusPill status={status} lang={lang} />
                        </div>
                        {description ? <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p> : null}
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {conditional
                            ? t('শর্তসাপেক্ষ, লাগলে', 'Conditional, when it applies')
                            : t('আবশ্যক', 'Required')}
                          {category ? <> | {humanize(category)}</> : null}
                          {source ? <> | {t('সূত্র', 'Source')}: {source}</> : null}
                        </p>
                        {note ? <p className="text-xs text-slate-500 dark:text-slate-400">{t('যাচাইকারীর নোট', 'Reviewer note')}: {note}</p> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {shipmentDocuments.length ? (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t('চালানের কাগজ, রপ্তানির সময়', 'Shipment documents, at export time')}
                </h3>
                <ul className="mt-2 space-y-2">
                  {shipmentDocuments.map((doc, index) => (
                    <li key={`${str(doc, ['key'])}-${index}`} className="rounded-xl bg-[#F4F0E6]/70 px-3 py-2 text-sm dark:bg-slate-800/60">
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {localized(doc, 'title') || humanize(str(doc, ['key']))}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {' | '}{localized(doc, 'where')}
                        {str(doc, ['source']) ? <> | {t('সূত্র', 'Source')}: {str(doc, ['source'])}</> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {licenseSources.length ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('সূত্র', 'Sources')}: {licenseSources.map((s) => str(s, ['name'])).filter(Boolean).join('; ')}
              </p>
            ) : null}
            {licenseDisclaimer ? (
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{licenseDisclaimer}</p>
            ) : null}
            {licenseDocuments.length ? (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('জমা দেওয়া কাগজ', 'Submitted documents')}</h3>
                <ul className="mt-2 space-y-2">
                  {licenseDocuments.map((doc, index) => (
                    <li key={`${str(doc, ['id'])}-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F0E6]/70 dark:bg-slate-800/60 px-3 py-2 text-sm">
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {localized(doc, 'title') || humanize(str(doc, ['document_type', 'type'])) || t('কাগজ', 'Document')}
                      </span>
                      <StatusPill status={str(doc, ['status', 'state'])} lang={lang} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {canReviewLicense ? (
            <div className={`${cardClass} space-y-3 p-5`}>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t('যাচাইয়ের সারি', 'Review queue')}
              </h3>
              {licenseQueue.error ? (
                <p className="text-sm text-slate-600 dark:text-slate-400" role="alert">{licenseQueue.error}</p>
              ) : licenseQueueList.length === 0 ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t('এখন যাচাইয়ের অপেক্ষায় কোনো কাগজ নেই।', 'No documents are waiting for review right now.')}
                </p>
              ) : (
                <ul className="space-y-2">
                  {licenseQueueList.map((doc, index) => {
                    const docId = str(doc, ['document_id', 'id']);
                    return (
                      <li key={`${docId}-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F0E6]/70 px-3 py-2 text-sm dark:bg-slate-800/60">
                        <span className="font-medium text-slate-800 dark:text-slate-100">
                          {str(doc, ['applicant_name']) || t('আবেদনকারী', 'Applicant')}
                          {' | '}{localized(doc, 'title') || humanize(str(doc, ['step_key']))}
                        </span>
                        <span className="flex items-center gap-2">
                          <StatusPill status={str(doc, ['status'])} lang={lang} />
                          <button type="button" disabled={busy === `review-${docId}`} className={primaryBtn}
                            onClick={() => void runAction(`review-${docId}`, () => fetchJson(`${API}/license/review`, {
                              method: 'POST',
                              body: JSON.stringify({ document_id: docId, status: 'approved' }),
                            }), 'কাগজ অনুমোদিত হয়েছে।', 'Document approved.')}>
                            {t('অনুমোদন', 'Approve')}
                          </button>
                          <button type="button" disabled={busy === `review-${docId}`} className={ghostBtn}
                            onClick={() => void runAction(`review-${docId}`, () => fetchJson(`${API}/license/review`, {
                              method: 'POST',
                              body: JSON.stringify({ document_id: docId, status: 'needs_fix' }),
                            }), 'কাগজ ঠিক করতে বলা হয়েছে।', 'Marked as needs fix.')}>
                            {t('ঠিক করতে হবে', 'Needs fix')}
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : null}
          {canSubmitLicense ? (
          <form
            className={`${cardClass} grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4`}
            aria-label={t('লাইসেন্সের কাগজ জমা দিন', 'Submit a license document')}
            onSubmit={(event) => {
              event.preventDefault();
              void runAction('license-doc', () => fetchJson(`${API}/license/documents`, {
                method: 'POST',
                body: JSON.stringify({
                  document_type: licenseForm.document_type.trim(),
                  step_key: licenseForm.document_type.trim(),
                  title: licenseForm.title.trim(),
                  storage_reference: licenseForm.storage_reference.trim(),
                  note: licenseForm.note.trim(),
                }),
              }), 'কাগজ জমা হয়েছে। যাচাইয়ের অবস্থা উপরে দেখা যাবে।', 'Document submitted. Review status will appear above.');
              setLicenseForm({ document_type: '', title: '', storage_reference: '', note: '' });
            }}
          >
            <div>
              <label htmlFor="license-doc-type" className={labelClass}>{t('কোন ধাপের কাগজ', 'License step')}</label>
              <select id="license-doc-type" required value={licenseForm.document_type}
                onChange={(e) => setLicenseForm((f) => ({ ...f, document_type: e.target.value }))} className={inputClass}>
                <option value="">{t('ধাপ বেছে নিন', 'Choose a step')}</option>
                {licenseSteps.map((step) => {
                  const key = str(step, ['key', 'step_key']);
                  if (!key) return null;
                  return <option key={key} value={key}>{localized(step, 'title') || humanize(key)}</option>;
                })}
              </select>
            </div>
            <div>
              <label htmlFor="license-doc-title" className={labelClass}>{t('শিরোনাম', 'Title')}</label>
              <input id="license-doc-title" required value={licenseForm.title}
                onChange={(e) => setLicenseForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={t('যেমন: ট্রেড লাইসেন্স ২০২৬', 'For example: Trade license 2026')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="license-doc-ref" className={labelClass}>{t('ফাইলের রেফারেন্স', 'File reference')}</label>
              <input id="license-doc-ref" value={licenseForm.storage_reference}
                onChange={(e) => setLicenseForm((f) => ({ ...f, storage_reference: e.target.value }))}
                placeholder={t('আপলোড করা ফাইলের রেফারেন্স', 'Reference of the uploaded file')} className={inputClass} />
            </div>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor="license-doc-note" className={labelClass}>{t('নোট', 'Note')}</label>
                <input id="license-doc-note" value={licenseForm.note}
                  onChange={(e) => setLicenseForm((f) => ({ ...f, note: e.target.value }))} className={inputClass} />
              </div>
              <button type="submit" disabled={busy === 'license-doc'} className={primaryBtn}>
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                {busy === 'license-doc' ? t('জমা হচ্ছে...', 'Submitting...') : t('জমা দিন', 'Submit')}
              </button>
            </div>
          </form>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t('এই অ্যাকাউন্ট থেকে লাইসেন্সের কাগজ জমা দেওয়া যায় না।', 'License documents cannot be submitted from this account.')}
            </p>
          )}
        </Section>

        {/* Vault */}
        <Section
          id="eco-vault"
          icon={<FolderLock className="h-5 w-5" aria-hidden="true" />}
          title={t('কাগজের ভল্ট ও মেয়াদ', 'Document vault and expiry')}
          subtitle={t(
            'গুরুত্বপূর্ণ কাগজের মেয়াদ এক জায়গায় রাখুন। মেয়াদ শেষের ৯০, ৩০ ও ৭ দিন আগে সতর্ক করা হয়। সংবেদনশীল নম্বর এখানে দেখানো হয় না।',
            'Keep expiry dates for important documents in one place, with reminders at 90, 30 and 7 days. Sensitive numbers are not shown here.',
          )}
          error={vault.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {vaultItems.length === 0 && !loading && !vault.error ? (
            <EmptyState
              title={t('ভল্টে এখনো কোনো কাগজ নেই', 'Your vault is empty')}
              body={t('ট্রেড লাইসেন্স বা ইআরসির মেয়াদ যোগ করুন, তাহলে শেষ হওয়ার আগেই মনে করিয়ে দেওয়া যাবে।', 'Add your trade license or ERC expiry date so you get reminded before it runs out.')}
              actionLabel={t('নিচের ফর্মে কাগজ যোগ করুন', 'Add a document below')}
              href="#eco-vault-form"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {vaultItems.map((item, index) => {
                const title = localized(item, 'title') || humanize(str(item, ['document_type', 'type'])) || t('কাগজ', 'Document');
                const expiry = str(item, ['expiry_date', 'expires_at', 'valid_until']);
                const issued = str(item, ['issue_date', 'issued_at']);
                const left = num(item, ['days_left', 'days_remaining', 'days_to_expiry']) ?? daysLeft(expiry);
                const status = str(item, ['status', 'state']);
                const tone = left === null
                  ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  : left < 0 || left <= 7
                    ? 'bg-[#F42A41]/10 text-[#B3122A] dark:text-rose-300'
                    : left <= 30
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                      : left <= 90
                        ? 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-200'
                        : 'bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300';
                return (
                  <article key={`${str(item, ['id'])}-${index}`} className={`${cardClass} space-y-2.5 p-5`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                      <StatusPill status={status} lang={lang} />
                    </div>
                    {str(item, ['document_type', 'type']) ? (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {humanize(str(item, ['document_type', 'type']))}
                      </p>
                    ) : null}
                    {issued ? <p className="text-sm text-slate-600 dark:text-slate-400">{t('ইস্যুর তারিখ', 'Issued')}: {formatDate(issued)}</p> : null}
                    {expiry ? <p className="text-sm text-slate-600 dark:text-slate-400">{t('মেয়াদ শেষ', 'Expires')}: {formatDate(expiry)}</p> : null}
                    {left !== null ? (
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${tone}`}>
                        {left < 0
                          ? t(`মেয়াদ শেষ হয়েছে ${Math.abs(left)} দিন আগে`, `Expired ${Math.abs(left)} days ago`)
                          : left === 0
                            ? t('আজই মেয়াদ শেষ', 'Expires today')
                            : t(`আর ${left} দিন বাকি`, `${left} days left`)}
                      </span>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
          <form
            id="eco-vault-form"
            className={`${cardClass} grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5`}
            aria-label={t('ভল্টে কাগজ যোগ করুন', 'Add a vault document')}
            onSubmit={(event) => {
              event.preventDefault();
              void runAction('vault-add', () => fetchJson(`${API}/vault`, {
                method: 'POST',
                body: JSON.stringify({
                  title: vaultForm.title.trim(),
                  document_type: vaultForm.document_type.trim(),
                  issue_date: vaultForm.issue_date || null,
                  expiry_date: vaultForm.expiry_date || null,
                  reminder_days: 30,
                }),
              }), 'কাগজ ভল্টে যোগ হয়েছে।', 'Document added to your vault.');
              setVaultForm({ title: '', document_type: '', issue_date: '', expiry_date: '' });
            }}
          >
            <div>
              <label htmlFor="vault-title" className={labelClass}>{t('শিরোনাম', 'Title')}</label>
              <input id="vault-title" required value={vaultForm.title} onChange={(e) => setVaultForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={t('যেমন: ইআরসি সনদ', 'For example: ERC certificate')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="vault-type" className={labelClass}>{t('ধরন', 'Type')}</label>
              <input id="vault-type" value={vaultForm.document_type} onChange={(e) => setVaultForm((f) => ({ ...f, document_type: e.target.value }))}
                placeholder={t('যেমন: erc', 'For example: erc')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="vault-issue" className={labelClass}>{t('ইস্যুর তারিখ', 'Issue date')}</label>
              <input id="vault-issue" type="date" value={vaultForm.issue_date} onChange={(e) => setVaultForm((f) => ({ ...f, issue_date: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label htmlFor="vault-expiry" className={labelClass}>{t('মেয়াদ শেষের তারিখ', 'Expiry date')}</label>
              <input id="vault-expiry" type="date" value={vaultForm.expiry_date} onChange={(e) => setVaultForm((f) => ({ ...f, expiry_date: e.target.value }))} className={inputClass} />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={busy === 'vault-add'} className={primaryBtn}>
                {busy === 'vault-add' ? t('যোগ হচ্ছে...', 'Adding...') : t('ভল্টে যোগ করুন', 'Add to vault')}
              </button>
            </div>
          </form>
        </Section>

        {/* Notifications and activity */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <Section
            id="eco-notifications"
            icon={<Bell className="h-5 w-5" aria-hidden="true" />}
            title={t('বিজ্ঞপ্তি', 'Notifications')}
            error={notifications.error}
            onRetry={reload}
            retryLabel={retryLabel}
            errorTitle={errorTitle}
          >
            {notificationList.some((item) => item.is_read === false) ? (
              <button type="button" disabled={busy === 'read-all'} className={ghostBtn}
                onClick={() => void runAction('read-all', () => fetchJson(`${API}/notifications/read-all`, { method: 'POST' }),
                  'সব বিজ্ঞপ্তি পড়া হিসেবে চিহ্নিত হয়েছে।', 'All notifications marked as read.')}>
                {t('সব পড়া হিসেবে চিহ্নিত করুন', 'Mark all as read')}
              </button>
            ) : null}
            {notificationList.length === 0 && !loading && !notifications.error ? (
              <EmptyState
                title={t('নতুন বিজ্ঞপ্তি নেই', 'No notifications yet')}
                body={t('গ্রুপ শিপমেন্ট বা লাইসেন্সের অবস্থা বদলালে এখানে জানানো হবে।', 'You will be notified here when a group shipment or license status changes.')}
                actionLabel={t('গ্রুপ শিপমেন্ট দেখুন', 'See group shipments')}
                href="#eco-groups"
              />
            ) : (
              <ul className="space-y-3">
                {notificationList.slice(0, 10).map((item, index) => {
                  const unread = item.is_read === false || bool(item, ['is_unread', 'unread'])
                    || str(item, ['status']).toLowerCase() === 'unread';
                  const title = localized(item, 'title') || localized(item, 'message') || t('বিজ্ঞপ্তি', 'Notification');
                  const body = localized(item, 'body') || (localized(item, 'title') ? localized(item, 'message') : '');
                  const when = str(item, ['created_at', 'timestamp', 'date']);
                  return (
                    <li key={`${str(item, ['id'])}-${index}`} className={`${cardClass} flex gap-3 p-4`}>
                      <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${unread ? 'bg-[#F42A41]' : 'bg-slate-300 dark:bg-slate-700'}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
                        {body ? <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{body}</p> : null}
                        {when ? <p className="mt-1 text-xs text-slate-400">{formatDate(when)}</p> : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          <Section
            id="eco-activity"
            icon={<Activity className="h-5 w-5" aria-hidden="true" />}
            title={t('সাম্প্রতিক কার্যক্রম', 'Recent activity')}
            error={activity.error}
            onRetry={reload}
            retryLabel={retryLabel}
            errorTitle={errorTitle}
          >
            {activityList.length === 0 && !loading && !activity.error ? (
              <EmptyState
                title={t('এখনো কোনো কার্যক্রম নেই', 'No activity yet')}
                body={t('গ্রুপে যোগ দিলে বা কাগজ জমা দিলে সেই কাজ এখানে দেখা যাবে।', 'Joining a group or submitting a document will show up here.')}
                actionLabel={t('মানুষ খুঁজুন', 'Discover people')}
                href="#eco-discovery"
              />
            ) : (
              <ul className="space-y-3">
                {activityList.slice(0, 10).map((item, index) => {
                  const title = localized(item, 'title') || localized(item, 'description') || localized(item, 'message')
                    || humanize(str(item, ['event_type', 'type', 'action'])) || t('কার্যক্রম', 'Activity');
                  const actor = str(item, ['actor_name', 'user_name', 'actor']);
                  const when = str(item, ['created_at', 'timestamp', 'date']);
                  return (
                    <li key={`${str(item, ['id'])}-${index}`} className={`${cardClass} p-4`}>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{title}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {[actor, when ? formatDate(when) : ''].filter(Boolean).join(' | ')}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>

        {/* Training */}
        <Section
          id="eco-training"
          icon={<GraduationCap className="h-5 w-5" aria-hidden="true" />}
          title={t('প্রশিক্ষণ', 'Training')}
          subtitle={t(
            'বাংলায় ছোট ছোট পাঠ, আপনার ভূমিকা অনুযায়ী। শেষ করলে প্ল্যাটফর্মের ভেতরে সমাপনীর স্বীকৃতি পাবেন, এটি সরকারি সনদ নয়।',
            'Short Bangla first lessons for your role. Completion is recognised inside the platform only, it is not a government certificate.',
          )}
          error={training.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {trainingList.length === 0 && !loading && !training.error ? (
            <EmptyState
              title={t('পাঠ এখনো আসেনি', 'Lessons are not available yet')}
              body={t('পাঠ এলে এখানে ধাপে ধাপে শিখতে পারবেন। আপাতত লাইসেন্সের ধাপগুলো দেখে নিন।', 'Lessons will appear here. For now, review the license steps.')}
              actionLabel={t('লাইসেন্সের ধাপ দেখুন', 'See license steps')}
              href="#eco-license"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {trainingList.map((lesson, index) => {
                const title = localized(lesson, 'title') || localized(lesson, 'name') || `${t('পাঠ', 'Lesson')} ${index + 1}`;
                const description = localized(lesson, 'description') || localized(lesson, 'summary');
                const progressRaw = num(lesson, ['progress_percent', 'progress', 'completion_percent']);
                const completed = bool(lesson, ['completed', 'is_completed', 'done']);
                const progress = completed ? 100 : progressRaw === null ? 0 : progressRaw <= 1 ? progressRaw * 100 : progressRaw;
                const minutes = num(lesson, ['duration_minutes', 'minutes', 'estimated_minutes']);
                const lessonRole = str(lesson, ['role', 'target_role']);
                return (
                  <article key={`${str(lesson, ['id', 'key', 'slug'])}-${index}`} className={`${cardClass} space-y-3 p-5`}>
                    <SafeImage src={str(lesson, ['image_url'])} alt={title} className="h-36 w-full rounded-xl object-cover" />
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {[
                            lessonRole && ROLE_LABELS[lessonRole] ? t(ROLE_LABELS[lessonRole].bn, ROLE_LABELS[lessonRole].en) : '',
                            minutes !== null ? t(`প্রায় ${minutes} মিনিট`, `About ${minutes} minutes`) : '',
                          ].filter(Boolean).join(' | ')}
                        </p>
                      </div>
                    </div>
                    {description ? <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p> : null}
                    <ProgressBar percent={progress} label={completed ? t('সম্পন্ন', 'Completed') : t('অগ্রগতি', 'Progress')} />
                    {!completed && str(lesson, ['key']) ? (
                      <button type="button" disabled={busy === `lesson-${str(lesson, ['key'])}`} className={ghostBtn}
                        onClick={() => void runAction(`lesson-${str(lesson, ['key'])}`,
                          () => fetchJson(`${API}/training/${encodeURIComponent(str(lesson, ['key']))}/complete`, { method: 'POST' }),
                          'পাঠ সম্পন্ন হিসেবে চিহ্নিত হয়েছে।', 'Lesson marked as complete.')}>
                        {t('পাঠ শেষ করেছি', 'I finished this lesson')}
                      </button>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </Section>

        {/* Community */}
        <Section
          id="eco-community"
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          title={t('কমিউনিটি', 'Community')}
          subtitle={t(
            'জেলা ও পণ্য অনুযায়ী দল। ফোন নম্বর দুই পক্ষের সম্মতির পরেই দেখানো হয়।',
            'Groups by district and product. Phone numbers are shown only after mutual consent.',
          )}
          error={community.error}
          onRetry={reload}
          retryLabel={retryLabel}
          errorTitle={errorTitle}
        >
          {communityList.length === 0 && !loading && !community.error ? (
            <EmptyState
              title={t('কমিউনিটি গ্রুপ এখনো নেই', 'No community groups yet')}
              body={t('আপনার জেলার উৎপাদকদের খুঁজে প্রথম দলটি গড়ে তুলুন।', 'Find producers in your district and form the first group.')}
              actionLabel={t('উৎপাদক খুঁজুন', 'Find producers')}
              href="#eco-discovery"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {communityList.map((group, index) => {
                const name = localized(group, 'name') || localized(group, 'title') || t('কমিউনিটি গ্রুপ', 'Community group');
                const district = str(group, ['district']);
                const product = localized(group, 'product_name') || str(group, ['sector', 'product']);
                const members = num(group, ['member_count', 'members_count', 'members']);
                const description = localized(group, 'description');
                return (
                  <article key={`${str(group, ['id'])}-${index}`} className={`${cardClass} space-y-2.5 p-5`}>
                    <SafeImage src={str(group, ['image_url'])} alt={name} className="h-36 w-full rounded-xl object-cover" />
                    <h3 className="font-bold text-slate-900 dark:text-white">{name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {[district, product ? humanize(product) : ''].filter(Boolean).join(' | ')}
                    </p>
                    {description ? <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p> : null}
                    {members !== null ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#006A4E]/10 px-3 py-1 text-xs font-semibold text-[#006A4E] dark:text-emerald-300">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {t(`${members} জন সদস্য`, `${members} members`)}
                      </span>
                    ) : null}
                    {str(group, ['id']) ? (
                      bool(group, ['joined']) ? (
                        <p className="text-xs font-semibold text-[#006A4E] dark:text-emerald-300">
                          {t('আপনি এই দলের সদস্য', 'You are a member of this group')}
                        </p>
                      ) : (
                        <button type="button" disabled={busy === `community-${str(group, ['id'])}`} className={ghostBtn}
                          onClick={() => void runAction(`community-${str(group, ['id'])}`,
                            () => fetchJson(`${API}/community/${encodeURIComponent(str(group, ['id']))}/join`, { method: 'POST' }),
                            'আপনি এই দলে যোগ দিয়েছেন।', 'You have joined this group.')}>
                          {t('দলে যোগ দিন', 'Join group')}
                        </button>
                      )
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </Section>

        <footer className="rounded-3xl border border-[#006A4E]/15 bg-white dark:bg-slate-900 dark:border-slate-800 p-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <p className="font-semibold text-slate-900 dark:text-white">
            {t('একসঙ্গে গড়ি, একসঙ্গে এগিয়ে যাই', 'Together we build, together we move forward')}
          </p>
          <p className="mt-1">
            {t(
              'ছোট উৎপাদক থেকে লাইসেন্সপ্রাপ্ত রপ্তানিকারক, সবার জন্য একই জায়গা। কোনো হিসাব আনুমানিক হলে তা লেখা থাকে, আর যোগাযোগের তথ্য সম্মতি ছাড়া দেখানো হয় না।',
              'From small producers to licensed exporters, one shared place. Estimates are labelled, and contact details are never shown without consent.',
            )}
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Ecosystem;
