import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { BN } from '../data/bnStrings';
import { HumanBadge, SourceDisclosure } from '../components/ui/SourceDisclosure';
import {
  Anchor, Radio, Route as RouteIcon, Network, ScanLine, RefreshCw,
  CheckCircle2, Ship, Globe2, Gauge,
} from 'lucide-react';

type Tab = 'overview' | 'ports' | 'signals' | 'routes' | 'graph' | 'quality';

const PORTS = [
  { val: 'Chattogram BDCGP', bn: 'চট্টগ্রাম বন্দর', en: 'Chattogram Port' },
  { val: 'Singapore PSA', bn: 'সিঙ্গাপুর বন্দর', en: 'Singapore Port' },
  { val: 'Port Klang', bn: 'পোর্ট ক্লাং (মালয়েশিয়া)', en: 'Port Klang' },
  { val: 'Colombo', bn: 'কলম্বো (শ্রীলঙ্কা)', en: 'Colombo' },
  { val: 'Jebel Ali', bn: 'জেবেল আলী (দুবাই)', en: 'Jebel Ali' },
  { val: 'Busan', bn: 'বুসান (দক্ষিণ কোরিয়া)', en: 'Busan' },
  { val: 'Rotterdam', bn: 'রটারড্যাম (ইউরোপ)', en: 'Rotterdam' },
  { val: 'Hamburg', bn: 'হামবুর্গ (জার্মানি)', en: 'Hamburg' },
  { val: 'Felixstowe', bn: 'ফেলিক্সস্টো (যুক্তরাজ্য)', en: 'Felixstowe' },
  { val: 'Tokyo', bn: 'টোকিও (জাপান)', en: 'Tokyo' },
  { val: 'Los Angeles', bn: 'লস অ্যাঞ্জেলেস (যুক্তরাষ্ট্র)', en: 'Los Angeles' },
  { val: 'Jeddah', bn: 'জেদ্দা (সৌদি আরব)', en: 'Jeddah' },
];

const VESSEL_OPTIONS = [
  { val: 'feeder', bn: 'ফিডার জাহাজ (ছোট)', en: 'Feeder vessel' },
  { val: 'panamax', bn: 'পানাম্যাক্স জাহাজ (মাঝারি-বড়)', en: 'Panamax vessel' },
  { val: 'post_panamax', bn: 'পোস্ট-পানাম্যাক্স (বৃহৎ)', en: 'Post-Panamax vessel' },
  { val: 'ultra_large', bn: 'সবচেয়ে বড় কন্টেইনার জাহাজ', en: 'Ultra-large container ship' },
];

const CARGO_OPTIONS = [
  { val: 'container', bn: 'কন্টেইনার পণ্য', en: 'Container cargo' },
  { val: 'bulk', bn: 'বাল্ক (খোলা পণ্য)', en: 'Bulk cargo' },
  { val: 'reefer', bn: 'হিমায়িত (রিফার)', en: 'Refrigerated (Reefer)' },
  { val: 'general', bn: 'সাধারণ পণ্য', en: 'General cargo' },
];

const DEST_OPTIONS = [
  { val: 'Rotterdam', bn: 'রটারড্যাম (নেদারল্যান্ডস)', en: 'Rotterdam' },
  { val: 'Hamburg', bn: 'হামবুর্গ (জার্মানি)', en: 'Hamburg' },
  { val: 'Felixstowe', bn: 'ফেলিক্সস্টো (যুক্তরাজ্য)', en: 'Felixstowe' },
  { val: 'Tokyo', bn: 'টোকিও (জাপান)', en: 'Tokyo' },
  { val: 'LosAngeles', bn: 'লস অ্যাঞ্জেলেস (যুক্তরাষ্ট্র)', en: 'Los Angeles' },
  { val: 'Jeddah', bn: 'জেদ্দা (সৌদি আরব)', en: 'Jeddah' },
];

const TOPIC_OPTIONS = [
  { val: 'supply_chain', bn: 'বৈশ্বিক সরবরাহ পরিস্থিতি', en: 'Global supply chain' },
  { val: 'red_sea', bn: 'লোহিত সাগর নৌপথ', en: 'Red Sea corridor' },
  { val: 'cotton', bn: 'তুলা ও পোশাক কাঁচামাল', en: 'Cotton & textile inputs' },
  { val: 'jute', bn: 'পাট ও পাটজাত পণ্য', en: 'Jute & allied goods' },
  { val: 'leather', bn: 'চামড়া ও পাদুকা', en: 'Leather & footwear' },
  { val: 'ceramics', bn: 'সিরামিক ও টেবিলওয়্যার', en: 'Ceramics & tableware' },
  { val: 'trade_policy', bn: 'শুল্ক ও বাণিজ্য নীতি', en: 'Trade policy & tariffs' },
  { val: 'weather_monsoon', bn: 'বর্ষা ও আবহাওয়ার প্রভাব', en: 'Weather & monsoon alerts' },
];

const SECTOR_OPTIONS = [
  { val: 'garments', bn: 'তৈরি পোশাক', en: 'Apparel & garments' },
  { val: 'jute', bn: 'পাটপণ্য', en: 'Jute products' },
  { val: 'leather', bn: 'চামড়া ও জুতা', en: 'Leather & footwear' },
  { val: 'ceramics', bn: 'সিরামিক', en: 'Ceramics' },
  { val: 'agro', bn: 'প্রক্রিয়াজাত কৃষিপণ্য', en: 'Processed agro' },
];

const LEVEL_LABELS: Record<string, { bn: string; en: string }> = {
  LOW: { bn: 'স্বাভাবিক', en: 'Low' },
  MODERATE: { bn: 'মাঝারি চাপ', en: 'Moderate' },
  HIGH: { bn: 'বেশি চাপ', en: 'High' },
  SEVERE: { bn: 'তীব্র জট', en: 'Severe' },
};

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    throw new Error(problem?.detail || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

function LevelPill({ level, isBn }: { level: string; isBn: boolean }) {
  const color =
    level === 'LOW' ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
      : level === 'MODERATE' ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
      : level === 'HIGH' ? 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800'
      : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800';
  const lbl = LEVEL_LABELS[level];
  return (
    <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${color}`}>
      {lbl ? (isBn ? lbl.bn : lbl.en) : level}
    </span>
  );
}

function SectionCard({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] p-5 shadow-[var(--shadow-card)]">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-[var(--color-ink)]">{title}</h3>
        {hint && <p className="mt-0.5 text-xs text-[var(--color-muted)]">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

const inputCls = 'min-h-[44px] w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]';
const labelCls = 'mb-1 block text-xs font-medium text-[var(--color-neutral)]';
const btnCls = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] active:translate-y-px disabled:opacity-50 transition-colors';

const LEVEL_COLOR: Record<string, string> = {
  LOW: '#006A4E', MODERATE: '#d97706', HIGH: '#ea580c', SEVERE: '#F42A41',
};

function CongestionBars({ ports, isBn }: { ports: any[]; isBn: boolean }) {
  if (!ports?.length) return null;
  const maxRatio = Math.max(...ports.map((p) => p.recent_ratio_vs_baseline || 1), 1.5);
  return (
    <div className="mt-4 space-y-2" aria-label="congestion bars">
      {ports.map((p) => (
        <div key={p.port} className="flex items-center gap-2 text-xs">
          <span className="w-36 truncate font-medium text-[var(--color-neutral)]">{p.port}</span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-md bg-[var(--color-paper-2)]">
            <div
              className="h-full rounded-md"
              style={{ width: `${Math.min(100, ((p.recent_ratio_vs_baseline || 1) / maxRatio) * 100)}%`, backgroundColor: LEVEL_COLOR[p.congestion_level] || 'var(--color-muted)' }}
            />
          </div>
          <span className="w-24 text-end tabular-nums text-[11px] font-medium" style={{ color: LEVEL_COLOR[p.congestion_level] || 'var(--color-muted)' }}>
            {(LEVEL_LABELS[p.congestion_level] ? (isBn ? LEVEL_LABELS[p.congestion_level].bn : LEVEL_LABELS[p.congestion_level].en) : p.congestion_level)} {p.recent_ratio_vs_baseline}x
          </span>
        </div>
      ))}
    </div>
  );
}

function RouteTradeoffChart({ routes, isBn }: { routes: any[]; isBn: boolean }) {
  if (!routes?.length) return null;
  const W = 560, H = 240, PAD = 38;
  const xs = routes.map((r) => r.transit_days), ys = routes.map((r) => r.total_cost_usd);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1, y0 = Math.min(...ys), y1 = Math.max(...ys) || 1;
  const X = (v: number) => PAD + ((v - x0) / (x1 - x0 || 1)) * (W - 2 * PAD);
  const Y = (v: number) => H - PAD - ((v - y0) / (y1 - y0 || 1)) * (H - 2 * PAD);
  const maxCo2 = Math.max(...routes.map((r) => r.co2_kg || 1), 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={isBn ? 'খরচ বনাম সময়ের তুলনা চার্ট' : 'Transit time versus freight cost chart'}>
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      <line x1={PAD} y1={PAD / 2} x2={PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">{isBn ? 'সময় (দিন)' : 'Transit days'}</text>
      <text x={12} y={H / 2} textAnchor="middle" fontSize="11" fill="#64748b" transform={`rotate(-90 12 ${H / 2})`}>{isBn ? 'খরচ ($)' : 'Cost (USD)'}</text>
      {routes.map((r) => (
        <circle
          key={r.route_id}
          cx={X(r.transit_days)} cy={Y(r.total_cost_usd)}
          r={4 + (r.co2_kg / maxCo2) * 7}
          fill={r.recommended ? '#006A4E' : r.pareto_optimal ? '#007A5A' : '#94a3b8'}
          fillOpacity={r.pareto_optimal || r.recommended ? 0.85 : 0.4}
          stroke={r.recommended ? '#064e3b' : 'none'} strokeWidth="1.5"
        >
          <title>{`${r.route_id}: ${r.transit_days}d, $${r.total_cost_usd}, ${r.co2_kg}kg CO2`}</title>
        </circle>
      ))}
    </svg>
  );
}

const TIER_X: Record<string, number> = { raw_material: 60, tier2: 210, tier1: 360, factory: 510, logistics: 660 };
const TIER_COLOR: Record<string, string> = { raw_material: '#b45309', tier2: '#0369a1', tier1: '#475569', factory: '#006A4E', logistics: '#F42A41' };
const TIER_NAMES: Record<string, { bn: string; en: string }> = {
  raw_material: { bn: 'কাঁচামাল', en: 'Material' },
  tier2: { bn: 'স্তর ২', en: 'Tier 2' },
  tier1: { bn: 'স্তর ১', en: 'Tier 1' },
  factory: { bn: 'কারখানা', en: 'Factory' },
  logistics: { bn: 'পরিবহন', en: 'Shipping' },
};

function TierGraphSvg({ graph, isBn }: { graph: any; isBn: boolean }) {
  if (!graph?.nodes?.length) return null;
  const W = 720, H = 440;
  const byType: Record<string, any[]> = {};
  graph.nodes.forEach((n: any) => { (byType[n.type] = byType[n.type] || []).push(n); });
  const pos: Record<string, { x: number; y: number }> = {};
  Object.entries(byType).forEach(([type, nodes]) => {
    const x = TIER_X[type] ?? 400;
    nodes.forEach((n, i) => { pos[n.id] = { x, y: 34 + i * ((H - 64) / Math.max(1, nodes.length - 1 || 1)) }; });
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)]" role="img" aria-label={isBn ? 'সরবরাহ ধাপ চিত্র' : 'Supply chain network tiers'}>
      {(graph.edges || []).map((e: any, i: number) => {
        const a = pos[e.source], b = pos[e.target];
        if (!a || !b) return null;
        const isSpof = (graph.articulation_points || []).includes(e.source);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={isSpof ? '#dc2626' : '#cbd5e1'} strokeWidth={isSpof ? 1.6 : 0.7} />;
      })}
      {graph.nodes.map((n: any) => {
        const p = pos[n.id];
        if (!p) return null;
        const isSpof = (graph.articulation_points || []).includes(n.id);
        return (
          <g key={n.id}>
            <circle cx={p.x} cy={p.y} r={isSpof ? 8 : 6} fill={TIER_COLOR[n.type] || '#64748b'} fillOpacity={isSpof ? 1 : 0.8} stroke={isSpof ? '#dc2626' : 'none'} strokeWidth="2">
              <title>{`${n.label || n.id}${isSpof ? (isBn ? ' - ঝুঁকিপূর্ণ ধাপ' : ' - Bottleneck') : ''}`}</title>
            </circle>
            <text x={p.x + 10} y={p.y + 3} fontSize="8" fill="#475569">{String(n.label || n.id).slice(0, 26)}</text>
          </g>
        );
      })}
      {Object.keys(TIER_X).map((t) => (
        <text key={t} x={TIER_X[t]} y={18} textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">
          {TIER_NAMES[t] ? (isBn ? TIER_NAMES[t].bn : TIER_NAMES[t].en) : t}
        </text>
      ))}
    </svg>
  );
}

function ForecastChart({ fc, isBn }: { fc: any; isBn: boolean }) {
  const series: number[] = fc?.history_series_pct || [];
  if (!series.length) return null;
  const W = 560, H = 150, PAD = 26;
  const rate = fc.forecast_defect_rate_pct || 0;
  const all = [...series, rate];
  const y1 = Math.max(...all, 1) * 1.15;
  const bw = (W - 2 * PAD) / (series.length + 2);
  const Y = (v: number) => H - PAD - (v / y1) * (H - 2 * PAD);
  const lo = fc.confidence_interval_pct?.lower ?? 0, hi = fc.confidence_interval_pct?.upper ?? 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={isBn ? 'পূর্ববর্তী ও আনুমানিক ত্রুটির হার' : 'Defect history and forecast'}>
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      {series.map((v, i) => (
        <rect key={i} x={PAD + i * bw + 1} y={Y(v)} width={bw - 2} height={H - PAD - Y(v)} fill="#94a3b8" fillOpacity="0.55" rx="1.5" />
      ))}
      <rect x={PAD + series.length * bw + 1} y={Y(rate)} width={bw * 1.6} height={H - PAD - Y(rate)} fill="#dc2626" rx="2" />
      <line x1={PAD + series.length * bw + 1 + bw * 0.8} y1={Y(hi)} x2={PAD + series.length * bw + 1 + bw * 0.8} y2={Y(lo)} stroke="#dc2626" strokeWidth="1.5" />
      <line x1={PAD + series.length * bw} y1={Y(hi)} x2={PAD + series.length * bw + bw * 1.6} y2={Y(hi)} stroke="#dc2626" strokeWidth="1" />
      <line x1={PAD + series.length * bw} y1={Y(lo)} x2={PAD + series.length * bw + bw * 1.6} y2={Y(lo)} stroke="#dc2626" strokeWidth="1" />
      <text x={PAD + series.length * bw + bw * 0.8} y={Y(rate) - 5} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#dc2626">{rate}%</text>
      <text x={PAD} y={14} fontSize="10" fill="#64748b">{isBn ? 'পূর্বের হার (%)' : 'Past %'}</text>
      <text x={W - PAD} y={14} textAnchor="end" fontSize="10" fill="#dc2626">{isBn ? 'পূর্বাভাস' : 'Forecast'}</text>
    </svg>
  );
}

export const SupplyChainNexus: React.FC = () => {
  const { lang } = useAuth();
  const isBn = lang === 'bn';
  const [tab, setTab] = useState<Tab>('overview');
  const [summary, setSummary] = useState<any>(null);
  const [sim, setSim] = useState<any>(null);
  const [simForm, setSimForm] = useState({ spof_node: 'CHATTOGRAM_PORT', duration_days: 14, severity: 70, destination_port: 'Rotterdam', containers_teu: 2, cargo_value_usd: 48000, current_stock_units: 8000, avg_daily_demand_units: 420, lead_time_days: 30 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const bn = (key: string) => BN[key] || key;

  const [port, setPort] = useState('Chattogram BDCGP');
  const [vesselClass, setVesselClass] = useState('panamax');
  const [teu, setTeu] = useState(4200);
  const [month, setMonth] = useState(new Date().getUTCMonth() + 1);
  const [cargo, setCargo] = useState('container');
  const [dwell, setDwell] = useState<any>(null);
  const [portStatus, setPortStatus] = useState<any>(null);

  const [topic, setTopic] = useState('supply_chain');
  const [region, setRegion] = useState('global');
  const [signals, setSignals] = useState<any>(null);
  const [stock, setStock] = useState(8000);
  const [demand, setDemand] = useState(420);
  const [lead, setLead] = useState(30);
  const [buffer, setBuffer] = useState<any>(null);
  const [macro, setMacro] = useState<any>(null);

  const [dest, setDest] = useState('Rotterdam');
  const [rTeu, setRTeu] = useState(2);
  const [rCargo, setRCargo] = useState(48000);
  const [wTime, setWTime] = useState(0.3);
  const [wCost, setWCost] = useState(0.3);
  const [wCo2, setWCo2] = useState(0.2);
  const [wRisk, setWRisk] = useState(0.2);
  const [method, setMethod] = useState('weighted_sum');
  const [routes, setRoutes] = useState<any>(null);

  const [graph, setGraph] = useState<any>(null);
  const [spof, setSpof] = useState<any>(null);
  const [scores, setScores] = useState<any>(null);

  const [sector, setSector] = useState('jute');
  const [product, setProduct] = useState('Organic Jute Shopping Tote Bag (300 GSM)');
  const [batch, setBatch] = useState(5000);
  const [imageB64, setImageB64] = useState<string | null>(null);
  const [vision, setVision] = useState<any>(null);
  const [defectFc, setDefectFc] = useState<any>(null);

  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  }, []);

  const loadPortStatus = useCallback(() => run(async () => setPortStatus(await api('GET', '/api/v1/ports/status'))), [run]);
  const loadSignals = useCallback(() => run(async () => setSignals(await api('GET', `/api/v1/intelligence/trade-signals?topic=${topic}&region=${encodeURIComponent(region)}`))), [run, topic, region]);
  const loadMacro = useCallback(() => run(async () => setMacro(await api('GET', '/api/v1/intelligence/macro-indicators'))), [run]);
  const loadGraph = useCallback(() => run(async () => {
    setGraph(await api('GET', '/api/v1/supply-graph'));
    setSpof(await api('GET', '/api/v1/supply-graph/spof'));
    setScores(await api('POST', '/api/v1/supply-graph/score', { commodity: 'jute' }));
  }), [run]);

  const loadSummary = useCallback(() => run(async () => {
    setSummary(await api('GET', '/api/v1/nexus/summary'));
  }), [run]);

  useEffect(() => {
    if (tab === 'overview' && !summary) loadSummary();
    if (tab === 'ports' && !portStatus) loadPortStatus();
    if (tab === 'signals' && !signals) { loadSignals(); if (!macro) loadMacro(); }
    if (tab === 'routes' && !routes) run(async () => setRoutes(await api('POST', '/api/v1/intelligence/route-optimize', { destination_port: dest, containers_teu: rTeu, cargo_value_usd: rCargo, w_time: wTime, w_cost: wCost, w_co2: wCo2, w_risk: wRisk, method })));
    if (tab === 'graph' && !graph) loadGraph();
    if (tab === 'quality' && !defectFc) run(async () => setDefectFc(await api('GET', `/api/v1/intelligence/defect-forecast?sector=${sector}&batch_size_units=${batch}`)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: isBn ? bn('tab_overview_bn') : 'Overview', icon: <Gauge className="h-4 w-4" /> },
    { id: 'ports', label: isBn ? bn('tab_ports_bn') : 'Port Delays', icon: <Anchor className="h-4 w-4" /> },
    { id: 'signals', label: isBn ? bn('tab_signals_bn') : 'News & Buffer', icon: <Radio className="h-4 w-4" /> },
    { id: 'routes', label: isBn ? bn('tab_routes_bn') : 'Shipping Routes', icon: <RouteIcon className="h-4 w-4" /> },
    { id: 'graph', label: isBn ? bn('tab_graph_bn') : 'Supplier Risks', icon: <Network className="h-4 w-4" /> },
    { id: 'quality', label: isBn ? bn('tab_quality_bn') : 'Quality Check', icon: <ScanLine className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl ${isBn ? 'font-bangla' : ''}`}>
            {isBn ? bn('nexus_title_bn') : 'Ports and Supply Chain Planner'}
          </h1>
          <p className={`mt-1.5 max-w-2xl text-sm text-[var(--color-neutral)] ${isBn ? 'font-bangla' : ''}`}>
            {isBn ? bn('nexus_card_desc_bn') : 'Plan port timings, spot weak supplier links, pick affordable shipping routes, and preview product quality.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div data-tour="nexus-source">
            <HumanBadge tone="estimate" />
          </div>
          <Link to="/ecosystem" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--color-rule)] px-3 text-sm font-semibold text-[var(--color-neutral)] hover:bg-[var(--color-paper-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]">
            {isBn ? 'ইকোসিস্টেম' : 'Ecosystem'}
          </Link>
          <Link to="/docs" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--color-rule)] px-3 text-sm font-semibold text-[var(--color-neutral)] hover:bg-[var(--color-paper-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]">
            {isBn ? 'নির্দেশিকা' : 'Guide'}
          </Link>
        </div>
      </header>

      <p className="mb-4 text-xs leading-relaxed text-[var(--color-muted)]">
        {isBn
          ? 'এখানকার খাতের তালিকা ছোট উদাহরণ। পুরো ক্যাটালগে ৮৬টি খাত ও নিচ, যার মধ্যে তাজা সবজি ও আলুর পণ্য। উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।'
          : 'The sector list here is a short example set. The full catalog covers 86 sectors and niches, including fresh vegetables and potato products. Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.'}
      </p>

      <div data-tour="nexus-tabs" className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={isBn ? 'বন্দর ও সরবরাহের কাজ' : 'Port and supply chain tools'}>
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            role="tab"
            id={`nexus-tab-${tb.id}`}
            aria-selected={tab === tb.id}
            tabIndex={tab === tb.id ? 0 : -1}
            onKeyDown={(event) => {
              const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
              if (!keys.includes(event.key)) return;
              event.preventDefault();
              const order = tabs.map((x) => x.id);
              const current = order.indexOf(tb.id);
              const forwardKey = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
              const index = event.key === 'Home' ? 0 : event.key === 'End' ? order.length - 1 : (current + (event.key === forwardKey ? 1 : -1) + order.length) % order.length;
              setTab(order[index]);
              document.getElementById(`nexus-tab-${order[index]}`)?.focus();
            }}
            onClick={() => setTab(tb.id)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] transition-colors ${
              tab === tb.id
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                : 'border border-[var(--color-rule)] bg-[var(--color-paper-card)] text-[var(--color-neutral)] hover:bg-[var(--color-paper-2)]'
            } ${isBn ? 'font-bangla' : ''}`}
          >
            {tb.icon} {tb.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--color-muted)]">
              {isBn ? 'সব হিসাব আনুমানিক ও নমুনা তথ্যের ওপর ভিত্তি করে দেখানো হয়েছে।' : 'Estimates below combine cached World Bank figures, reference routes, and forecasting models.'}
            </p>
            <button type="button" className={btnCls} disabled={busy} onClick={loadSummary}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
              <span>{isBn ? 'নতুন করে দেখুন' : 'Refresh'}</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SectionCard
              title={isBn ? bn('ports_status_bn') : 'Major ports status'}
              hint={isBn ? 'স্বাভাবিক সময়ের তুলনায় বর্তমান চাপ' : 'Recent waiting ratio vs baseline'}
            >
              {summary?.ports?.top_congested?.length ? summary.ports.top_congested.slice(0, 4).map((p: any) => (
                <div key={p.port} className="flex items-center justify-between border-b border-[var(--color-rule-subtle)] py-1.5 text-xs last:border-0">
                  <span className="font-medium text-[var(--color-ink)]">{p.port}</span>
                  <span className="flex items-center gap-2">
                    <LevelPill level={p.congestion_level} isBn={isBn} />
                    <span className="tabular-nums text-[var(--color-muted)]">{p.recent_ratio_vs_baseline}x</span>
                  </span>
                </div>
              )) : (
                <p className="py-3 text-xs text-[var(--color-muted)]">{isBn ? 'বন্দরের তথ্য আনা হচ্ছে...' : 'Loading port estimates...'}</p>
              )}
            </SectionCard>

            <SectionCard
              title={isBn ? bn('supply_graph_title_bn') : 'Supplier bottleneck check'}
              hint={isBn ? 'কোনো একটি ধাপ বন্ধ হলে যে ঝুঁকি তৈরি হয়' : 'Critical points across reference factories'}
            >
              <p className="font-mono text-2xl font-semibold text-[var(--color-ink)]">{summary?.supply_graph?.spof_count ?? '-'}</p>
              <p className="text-xs text-[var(--color-muted)]">
                {isBn
                  ? `${summary?.supply_graph?.stats?.nodes ?? 62}টি সরবরাহকারী ও ${summary?.supply_graph?.stats?.edges ?? 97}টি সংযোগের নমুনা`
                  : `${summary?.supply_graph?.stats?.nodes ?? 62} nodes across ${summary?.supply_graph?.stats?.edges ?? 97} reference links`}
              </p>
              <ul className="mt-2 space-y-1">
                {summary?.supply_graph?.top_betweenness?.slice(0, 3).map((b: any) => (
                  <li key={b.node} className="flex justify-between font-mono text-[11px] text-[var(--color-neutral)]">
                    <span className="truncate pe-2">{b.node}</span>
                    <span>{b.score}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard
              title={isBn ? bn('trade_signals_title_bn') : 'Global trade news'}
              hint={isBn ? 'সাম্প্রতিক খবরের ভিত্তিতে ঝুঁকির মাত্রা' : 'Recent shipping disruption headlines'}
            >
              <p className="font-mono text-2xl font-semibold text-[var(--color-ink)]">
                {summary?.trade_signals?.severity_score ?? '-'}
                {summary?.trade_signals?.risk_delta != null && (
                  <span className="ms-2 text-xs text-[var(--color-muted)]">
                    {isBn ? 'পরিবর্তন' : 'change'} {summary.trade_signals.risk_delta}
                  </span>
                )}
              </p>
              <p className="text-xs text-[var(--color-muted)]">
                {summary?.trade_signals?.articles_count ?? 0} {isBn ? 'টি সংবাদ বিশ্লেষিত' : 'articles analyzed'}
              </p>
              <ul className="mt-2 space-y-1">
                {summary?.trade_signals?.top_themes?.slice(0, 3).map((t: any) => (
                  <li key={t.theme} className="flex justify-between text-xs text-[var(--color-neutral)]">
                    <span>{t.theme} ({t.count})</span>
                    <span className="font-mono">{t.max_severity}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard
              title={isBn ? bn('recommended_route_bn') : 'Suggested shipping route'}
              hint={isBn ? 'সময়, খরচ ও কার্বনের মধ্যে ভারসাম্যপূর্ণ পথ' : 'Balanced choice across time and cost'}
            >
              {summary?.route?.recommended ? (
                <>
                  <p className="font-mono text-sm font-semibold text-[var(--color-accent-strong)]">{summary.route.recommended_route_id}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-neutral)]">
                    {isBn
                      ? `${summary.route.recommended.transit_days} দিন | $${summary.route.recommended.total_cost_usd} | ${summary.route.recommended.co2_kg} কেজি কার্বন`
                      : `${summary.route.recommended.transit_days} days | $${summary.route.recommended.total_cost_usd} | ${summary.route.recommended.co2_kg} kg CO2`}
                  </p>
                </>
              ) : (
                <p className="py-2 text-xs text-[var(--color-muted)]">{isBn ? 'রুট হিসাব হচ্ছে...' : 'Loading route comparison...'}</p>
              )}
            </SectionCard>

            <SectionCard
              title={isBn ? bn('batch_forecast_bn') : 'Quality defect estimate'}
              hint={isBn ? 'মৌসুমি তথ্যের ওপর ভিত্তি করে ত্রুটির পূর্বাভাস' : 'Seasonal projection for next batch'}
            >
              {summary?.defect_forecast?.forecast_defect_rate_pct != null ? (
                <>
                  <p className="font-mono text-2xl font-semibold text-[var(--color-ink)]">{summary.defect_forecast.forecast_defect_rate_pct}%</p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {summary.defect_forecast.predicted_defective_units} {isBn ? 'টি সম্ভাব্য ত্রুটিপূর্ণ পণ্য' : 'estimated defective units'}
                  </p>
                </>
              ) : (
                <p className="py-2 text-xs text-[var(--color-muted)]">{isBn ? 'মান পূর্বাভাস লোড হচ্ছে...' : 'Loading quality forecast...'}</p>
              )}
            </SectionCard>

            <div data-tour="nexus-inputs">
              <SectionCard
                title={isBn ? 'বিপর্যয় বা দেরি অনুশীলন' : 'Disruption scenario planner'}
                hint={isBn ? 'বন্দর আটকে গেলে বিকল্প পথ ও মজুদ দেখুন' : 'Test route shifts and backup stock'}
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>{isBn ? 'বাধার জায়গা' : 'Bottleneck'}</label>
                    <select className={inputCls} value={simForm.spof_node} onChange={(e) => setSimForm((f) => ({ ...f, spof_node: e.target.value }))}>
                      {(graph?.articulation_points?.length ? graph.articulation_points : ['CHATTOGRAM_PORT']).map((n: string) => (
                        <option key={n} value={n}>
                          {n === 'CHATTOGRAM_PORT' ? (isBn ? 'চট্টগ্রাম বন্দর' : 'Chattogram Port') : n.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>{isBn ? 'স্থায়িত্ব (দিন)' : 'Duration (days)'}</label>
                    <input type="number" className={inputCls} value={simForm.duration_days} onChange={(e) => setSimForm((f) => ({ ...f, duration_days: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label className={labelCls}>{isBn ? `বিলম্ব কতটা (${simForm.severity})` : `Delay strength (${simForm.severity})`}</label>
                    <input type="range" min={0} max={100} value={simForm.severity} onChange={(e) => setSimForm((f) => ({ ...f, severity: Number(e.target.value) }))} className="mt-2 w-full accent-[#006A4E]" />
                  </div>
                  <div>
                    <label className={labelCls}>{isBn ? 'গন্তব্য বন্দর' : 'Destination'}</label>
                    <select className={inputCls} value={simForm.destination_port} onChange={(e) => setSimForm((f) => ({ ...f, destination_port: e.target.value }))}>
                      {DEST_OPTIONS.map((d) => <option key={d.val} value={d.val}>{isBn ? d.bn : d.en}</option>)}
                    </select>
                  </div>
                </div>
                <button type="button" className={`${btnCls} mt-3 w-full`} disabled={busy} onClick={() => run(async () => setSim(await api('POST', '/api/v1/nexus/simulate', simForm)))}>
                  {isBn ? bn('simulate_bn') : 'Run scenario check'}
                </button>
                {sim && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-xs text-[var(--color-neutral)]">
                    <p><b>{sim.impact?.factories_cut_off}</b> {isBn ? 'টি কারখানায় প্রভাব পড়তে পারে' : 'factories impacted'}</p>
                    <p>{isBn ? 'বিকল্প রুট:' : 'Switch route:'} <b>{sim.route_delta?.baseline_recommended}</b> to <b>{sim.route_delta?.stressed_recommended}</b></p>
                    <p>{isBn ? 'বাড়তি মজুদ:' : 'Extra stock needed:'} <b>{sim.buffer?.recommended_buffer_units}</b> (~{sim.buffer?.recommended_buffer_days} {isBn ? 'দিন' : 'days'})</p>
                  </div>
                )}
              </SectionCard>
            </div>
          </div>

          <SourceDisclosure
            summaryBn="এই ড্যাশবোর্ডের সংখ্যাগুলো পূর্বাভাস মডেল, নমুনা সরবরাহ চিত্র ও সংরক্ষিত বিশ্ব বাণিজ্য তথ্যের সমন্বয়ে তৈরি। সরাসরি বন্দর কর্তৃপক্ষের লাইভ ফিড যুক্ত নয়।"
            summaryEn="Metrics on this overview combine time-series port dwell forecasts, a 62-node reference supplier graph, GDELT/seeded signals, and Pareto route scoring."
            evidenceCode="modelled_not_live"
            endpoint="GET /api/v1/nexus/summary"
          />
        </div>
      )}

      {tab === 'ports' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div data-tour="nexus-inputs">
            <SectionCard
              title={isBn ? bn('dwell_forecast_title_bn') : 'Port waiting-time forecast'}
              hint={isBn ? 'জাহাজ ও পণ্য অনুযায়ী বন্দরে সম্ভাব্য অপেক্ষার সময় জানুন' : 'Estimate vessel dwell hours by port, ship size, and month'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>{isBn ? 'বন্দর বাছাই করুন' : 'Select port'}</label>
                  <select className={inputCls} value={port} onChange={(e) => setPort(e.target.value)}>
                    {PORTS.map((p) => <option key={p.val} value={p.val}>{isBn ? p.bn : p.en}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{isBn ? 'জাহাজের ধরন' : 'Vessel size'}</label>
                  <select className={inputCls} value={vesselClass} onChange={(e) => setVesselClass(e.target.value)}>
                    {VESSEL_OPTIONS.map((v) => <option key={v.val} value={v.val}>{isBn ? v.bn : v.en}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{isBn ? 'কন্টেইনার সংখ্যা (TEU)' : 'Capacity (TEU)'}</label>
                  <input type="number" className={inputCls} value={teu} onChange={(e) => setTeu(Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{isBn ? 'মাস (১ থেকে ১২)' : 'Month (1 to 12)'}</label>
                  <input type="number" min={1} max={12} className={inputCls} value={month} onChange={(e) => setMonth(Number(e.target.value))} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>{isBn ? 'পণ্যের ধরন' : 'Cargo type'}</label>
                  <select className={inputCls} value={cargo} onChange={(e) => setCargo(e.target.value)}>
                    {CARGO_OPTIONS.map((c) => <option key={c.val} value={c.val}>{isBn ? c.bn : c.en}</option>)}
                  </select>
                </div>
              </div>
              <button type="button" className={`${btnCls} mt-4 w-full sm:w-auto`} disabled={busy} onClick={() => run(async () => setDwell(await api('POST', '/api/v1/ports/dwell-forecast', { port, vessel_class: vesselClass, teu, month, cargo_type: cargo })))}>
                <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
                <span>{isBn ? bn('run_forecast_bn') : 'Calculate waiting time'}</span>
              </button>
              {dwell && (
                <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Ship className="h-4 w-4 text-[var(--color-accent)]" />
                    <span className="font-mono text-lg font-bold text-[var(--color-ink)]">{dwell.expected_dwell_hours} {isBn ? 'ঘণ্টা' : 'hrs'}</span>
                    <span className="text-xs text-[var(--color-muted)]">
                      ({dwell.confidence_band_hours.lower} - {dwell.confidence_band_hours.upper}h)
                    </span>
                    <LevelPill level={dwell.congestion_level} isBn={isBn} />
                  </div>
                  <p className="text-xs text-[var(--color-neutral)]">{isBn ? dwell.summary_bn : dwell.summary_en}</p>
                  <SourceDisclosure
                    summaryBn="এটি ঐতিহাসিক নমুনার ভিত্তিতে তৈরি আনুমানিক সময়; প্রকৃত জাহাজ সূচি শিপিং এজেন্ট থেকে নিশ্চিত করুন।"
                    summaryEn="Time-series model prediction across historical port profiles."
                    evidenceCode={dwell.model?.evidence_status}
                    endpoint="POST /api/v1/ports/dwell-forecast"
                  />
                </div>
              )}
            </SectionCard>
          </div>

          <SectionCard
            title={isBn ? bn('ports_status_bn') : 'All ports comparison'}
            hint={isBn ? 'প্রধান ১২টি আন্তর্জাতিক বন্দরের তুলনামূলক চাপ' : 'Relative pressure across 12 corridors'}
          >
            <button type="button" className={`${btnCls} mb-3`} disabled={busy} onClick={loadPortStatus}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
              <span>{isBn ? 'তালিকা রিফ্রেশ করুন' : 'Refresh'}</span>
            </button>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-1.5 pe-3">{isBn ? 'বন্দর' : 'Port'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'স্বাভাবিক' : 'Base h'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'তুলনা' : 'Ratio'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'চাপ' : 'Level'}</th>
                    <th className="py-1.5">{isBn ? 'আনুমানিক' : 'Est. h'}</th>
                  </tr>
                </thead>
                <tbody>
                  {portStatus?.ports?.map((p: any) => (
                    <tr key={p.port} className="border-b border-[var(--color-rule-subtle)]">
                      <td className="py-1.5 pe-3 font-medium text-[var(--color-ink)]">{p.port}</td>
                      <td className="py-1.5 pe-3 font-mono">{p.baseline_dwell_hours}</td>
                      <td className="py-1.5 pe-3 tabular-nums">{p.recent_ratio_vs_baseline}x</td>
                      <td className="py-1.5 pe-3"><LevelPill level={p.congestion_level} isBn={isBn} /></td>
                      <td className="py-1.5 font-mono">{p.expected_dwell_hours_modelled}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {portStatus?.ports && <CongestionBars ports={portStatus.ports} isBn={isBn} />}
            {portStatus && (
              <SourceDisclosure
                className="mt-4"
                summaryBn="সবগুলো বন্দরের সময় আনুমানিক; সরাসরি লাইভ পোর্ট ফিড নয়।"
                summaryEn="Modelled port dwell comparisons across synthetic schedule windows."
                evidenceCode={portStatus.evidence_status}
                endpoint="GET /api/v1/ports/status"
              />
            )}
          </SectionCard>
        </div>
      )}

      {tab === 'signals' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div data-tour="nexus-inputs">
            <SectionCard
              title={isBn ? bn('trade_signals_title_bn') : 'Global trade alerts'}
              hint={isBn ? 'নৌপথ ও পণ্যের খাত অনুযায়ী সাম্প্রতিক বাণিজ্য খবর দেখুন' : 'Inspect recent shipping headlines by corridor or commodity'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>{isBn ? 'বিষয়' : 'Topic'}</label>
                  <select className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)}>
                    {TOPIC_OPTIONS.map((x) => <option key={x.val} value={x.val}>{isBn ? x.bn : x.en}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{isBn ? 'অঞ্চল' : 'Region'}</label>
                  <input className={inputCls} value={region} onChange={(e) => setRegion(e.target.value)} />
                </div>
              </div>
              <button type="button" className={`${btnCls} mt-3`} disabled={busy} onClick={loadSignals}>
                <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
                <span>{isBn ? 'সংবাদ আনুন' : 'Fetch signals'}</span>
              </button>
              {signals && (
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-ink)]">{isBn ? bn('severity_bn') : 'Risk level'}: {signals.severity_score}</span>
                    <HumanBadge tone="sample" labelBn={isBn ? 'সংবাদ ও নমুনা' : 'News / fallback'} labelEn={isBn ? 'সংবাদ ও নমুনা' : 'News / fallback'} />
                  </div>
                  <ul className="space-y-1.5 text-xs text-[var(--color-neutral)]">
                    {signals.articles?.slice(0, 5).map((a: any, i: number) => (
                      <li key={i} className="rounded-lg bg-[var(--color-paper-2)] px-3 py-2">{a.title?.slice(0, 110)}</li>
                    ))}
                  </ul>
                  <SourceDisclosure
                    summaryBn="লাইভ সংবাদ সংযোগ পাওয়া গেলে সেখান থেকে, আর অফলাইনে থাকলে সংরক্ষিত উদাহরণ দেখানো হয়।"
                    summaryEn="GDELT live article feed with deterministic seeded signal fallback when offline."
                    evidenceCode={signals.evidence_status}
                    endpoint="GET /api/v1/intelligence/trade-signals"
                  />
                </div>
              )}
            </SectionCard>
          </div>

          <div className="space-y-5">
            <SectionCard
              title={isBn ? bn('buffer_recommendation_bn') : 'Safety buffer planner'}
              hint={isBn ? 'মজুদ ও ডেলিভারির দিন অনুযায়ী বাড়তি কত পণ্য রাখা নিরাপদ তা দেখুন' : 'Calculate extra buffer stock against lead time and alerts'}
            >
              <div className="grid grid-cols-3 gap-2.5">
                <div><label className={labelCls}>{isBn ? 'বর্তমান মজুদ' : 'Stock'}</label><input type="number" className={inputCls} value={stock} onChange={(e) => setStock(Number(e.target.value))} /></div>
                <div><label className={labelCls}>{isBn ? 'দৈনিক চাহিদা' : 'Daily use'}</label><input type="number" className={inputCls} value={demand} onChange={(e) => setDemand(Number(e.target.value))} /></div>
                <div><label className={labelCls}>{isBn ? 'প্রস্তুতির দিন' : 'Lead days'}</label><input type="number" className={inputCls} value={lead} onChange={(e) => setLead(Number(e.target.value))} /></div>
              </div>
              <button type="button" className={`${btnCls} mt-3`} disabled={busy} onClick={() => run(async () => setBuffer(await api('POST', '/api/v1/intelligence/buffer-recommend', { topic, current_stock_units: stock, avg_daily_demand_units: demand, lead_time_days: lead, batch_size_units: batch })))}>
                {isBn ? bn('run_forecast_bn') : 'Calculate buffer'}
              </button>
              {buffer && (
                <div className="mt-4 space-y-2 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" />
                    <span className="font-mono font-semibold text-[var(--color-ink)]">{buffer.recommended_buffer_units} {isBn ? 'পিস' : 'units'}</span>
                    <span className="text-xs text-[var(--color-muted)]">(~{buffer.recommended_buffer_days} {isBn ? 'দিন' : 'days'})</span>
                  </div>
                  <SourceDisclosure
                    summaryBn="সংবাদের ঝুঁকি ও দৈনিক চাহিদার ভিত্তিতে হিসাবকৃত নিরাপদ মজুদ।"
                    summaryEn="Buffer sizing formula adjusting base safety days by headline severity."
                    evidenceCode={buffer.evidence_status}
                    endpoint="POST /api/v1/intelligence/buffer-recommend"
                  />
                </div>
              )}
            </SectionCard>

            <SectionCard
              title={isBn ? bn('macro_title_bn') : 'Macro trade indicators'}
              hint={isBn ? 'ওয়ার্ল্ড ব্যাংকের অর্থনৈতিক তথ্য' : 'Cached World Bank country series'}
            >
              <button type="button" className={`${btnCls} mb-3`} disabled={busy} onClick={loadMacro}>
                <Globe2 className="h-4 w-4" />
                <span>{isBn ? 'সূচক দেখুন' : 'Load data'}</span>
              </button>
              {macro && (
                <div className="space-y-2 text-xs">
                  {macro.indicators?.map((ind: any) => (
                    <div key={ind.key} className="flex justify-between rounded-lg bg-[var(--color-paper-2)] px-3 py-2 text-[var(--color-ink)]">
                      <span className="pe-2">{ind.label_en}</span>
                      <span className="font-mono font-medium">{ind.latest ? `${Number(ind.latest.value).toLocaleString(undefined, { maximumFractionDigits: 2 })} (${ind.latest.year})` : 'n/a'}</span>
                    </div>
                  ))}
                  <SourceDisclosure
                    summaryBn="ওয়ার্ল্ড ব্যাংক ওপেন ডেটা API থেকে সংগৃহীত।"
                    summaryEn="World Bank Open Data API cached locally."
                    evidenceCode={macro.evidence_status}
                    endpoint="GET /api/v1/intelligence/macro-indicators"
                  />
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      {tab === 'routes' && (
        <div className="grid gap-5 lg:grid-cols-[330px_1fr]">
          <div data-tour="nexus-inputs">
            <SectionCard
              title={isBn ? bn('route_optimizer_title_bn') : 'Shipping route comparison'}
              hint={isBn ? 'সময়, খরচ, কার্বন ও ঝুঁকির মধ্যে নিজের পছন্দ ঠিক করুন' : 'Weigh speed, freight cost, emissions, and risk'}
            >
              <div className="space-y-3">
                <div>
                  <label className={labelCls}>{isBn ? 'গন্তব্য বন্দর' : 'Destination'}</label>
                  <select className={inputCls} value={dest} onChange={(e) => setDest(e.target.value)}>
                    {DEST_OPTIONS.map((d) => <option key={d.val} value={d.val}>{isBn ? d.bn : d.en}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>{isBn ? 'কন্টেইনার' : 'TEU'}</label><input type="number" className={inputCls} value={rTeu} onChange={(e) => setRTeu(Number(e.target.value))} /></div>
                  <div><label className={labelCls}>{isBn ? 'পণ্যের দাম ($)' : 'Cargo USD'}</label><input type="number" className={inputCls} value={rCargo} onChange={(e) => setRCargo(Number(e.target.value))} /></div>
                </div>
                {(
                  [
                    [isBn ? 'সময়ের গুরুত্ব' : 'Speed priority', wTime, setWTime],
                    [isBn ? 'খরচের গুরুত্ব' : 'Cost priority', wCost, setWCost],
                    [isBn ? 'কম কার্বনের গুরুত্ব' : 'Low carbon priority', wCo2, setWCo2],
                    [isBn ? 'নিরাপত্তার গুরুত্ব' : 'Low risk priority', wRisk, setWRisk],
                  ] as [string, number, React.Dispatch<React.SetStateAction<number>>][]
                ).map(([lbl, v, set]) => (
                  <div key={lbl}>
                    <label className={labelCls}>{lbl}: {v.toFixed(2)}</label>
                    <input type="range" min={0} max={1} step={0.05} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#006A4E]" />
                  </div>
                ))}
                <div>
                  <label className={labelCls}>{isBn ? 'বাছাইয়ের পদ্ধতি' : 'Selection method'}</label>
                  <select className={inputCls} value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option value="weighted_sum">{isBn ? 'সুষম গড় হিসাব' : 'Balanced weights'}</option>
                    <option value="pareto">{isBn ? 'সময় বনাম খরচ সেরা' : 'Best cost vs time trade-off'}</option>
                    <option value="q_learning">{isBn ? 'পূর্বের অভিজ্ঞতা-ভিত্তিক' : 'Adaptive policy'}</option>
                  </select>
                </div>
                <button type="button" className={`${btnCls} w-full`} disabled={busy} onClick={() => run(async () => setRoutes(await api('POST', '/api/v1/intelligence/route-optimize', { destination_port: dest, containers_teu: rTeu, cargo_value_usd: rCargo, w_time: wTime, w_cost: wCost, w_co2: wCo2, w_risk: wRisk, method })))}>
                  <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
                  <span>{isBn ? bn('optimize_bn') : 'Find best route'}</span>
                </button>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title={isBn ? bn('pareto_summary_bn') : 'Route options comparison'}
            hint={isBn ? 'বিকল্প নৌপথগুলোর সময়, খরচ ও কার্বন তুলনা' : 'Trade-offs across candidate shipping corridors'}
          >
            {routes?.recommended_route && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
                <span className="font-semibold text-emerald-900 dark:text-emerald-200">{isBn ? bn('recommended_bn') : 'Best fit'}: {routes.recommended_route.route_id}</span>
                <span className="ms-2 text-xs text-emerald-800 dark:text-emerald-300">
                  {routes.recommended_route.transit_days}d | ${routes.recommended_route.total_cost_usd} | {routes.recommended_route.co2_kg} kg CO2
                </span>
              </div>
            )}
            {routes?.all_routes && <RouteTradeoffChart routes={routes.all_routes} isBn={isBn} />}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[540px] text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-1.5 pe-3">{isBn ? 'রুট' : 'Route'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'দিন' : 'Days'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'খরচ ($)' : 'Cost $'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'কার্বন (কেজি)' : 'CO2 kg'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'ঝুঁকি' : 'Risk'}</th>
                    <th className="py-1.5">{isBn ? 'সেরা বাছাই' : 'Top fit'}</th>
                  </tr>
                </thead>
                <tbody>
                  {routes?.all_routes?.map((r: any) => (
                    <tr key={r.route_id} className={`border-b border-[var(--color-rule-subtle)] ${r.recommended ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''}`}>
                      <td className="py-1.5 pe-3 font-medium text-[var(--color-ink)]">{r.route_id}</td>
                      <td className="py-1.5 pe-3 font-mono">{r.transit_days}</td>
                      <td className="py-1.5 pe-3 font-mono">{r.total_cost_usd}</td>
                      <td className="py-1.5 pe-3 font-mono">{r.co2_kg}</td>
                      <td className="py-1.5 pe-3"><LevelPill level={r.risk_level} isBn={isBn} /></td>
                      <td className="py-1.5">{r.pareto_optimal ? <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" /> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {routes && (
              <SourceDisclosure
                className="mt-4"
                summaryBn="রুট তুলনা ও কার্বন হিসাব আনুমানিক; প্রকৃত ভাড়া ফ্রেইট ফরওয়ার্ডারের কাছ থেকে নিশ্চিত করুন।"
                summaryEn="Multi-objective Pareto frontier and Q-learning policy over corridor models."
                evidenceCode={routes.evidence_status}
                endpoint="POST /api/v1/intelligence/route-optimize"
              />
            )}
          </SectionCard>
        </div>
      )}

      {tab === 'graph' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div data-tour="nexus-inputs">
            <SectionCard
              title={isBn ? bn('supply_graph_title_bn') : 'Supplier dependency map'}
              hint={isBn ? 'কোন সরবরাহকারী বা ধাপ আটকে গেলে উৎপাদন থেমে যেতে পারে তা দেখুন' : 'Spot single-point suppliers across your production tiers'}
            >
              <button type="button" className={`${btnCls} mb-3`} disabled={busy} onClick={loadGraph}>
                <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
                <span>{isBn ? 'মানচিত্র আপডেট করুন' : 'Refresh map'}</span>
              </button>
              {graph && (
                <div className="space-y-3 text-sm">
                  <p className="text-xs text-[var(--color-muted)]">
                    {isBn ? `${graph.stats?.nodes}টি প্রতিষ্ঠান, ${graph.stats?.edges}টি সংযোগ` : `${graph.stats?.nodes} entities, ${graph.stats?.edges} links`}
                  </p>
                  <TierGraphSvg graph={graph} isBn={isBn} />
                  <p className="text-xs font-semibold text-[var(--color-ink)]">
                    {isBn ? bn('spof_title_bn') : 'Critical bottlenecks'}: {spof?.spof_count ?? 0}
                  </p>
                  <ul className="space-y-1.5">
                    {spof?.articulation_points?.slice(0, 8).map((a: any) => (
                      <li key={a.node} className="flex justify-between rounded-lg bg-[var(--color-paper-2)] px-3 py-1.5 text-xs text-[var(--color-neutral)]">
                        <span className="pe-2 font-mono">{a.node}</span>
                        <span>{isBn ? `প্রভাব: ${a.factories_cut_off} কারখানা` : `${a.factories_cut_off} factories impacted`}</span>
                      </li>
                    ))}
                  </ul>
                  <SourceDisclosure
                    summaryBn="এটি উদাহরণস্বরূপ ৬২টি প্রতিষ্ঠানের সরবরাহ সংযোগ চিত্র।"
                    summaryEn="Articulation-point analysis on the 62-node seeded supplier reference graph."
                    evidenceCode={graph.evidence_status}
                    endpoint="GET /api/v1/supply-graph"
                  />
                </div>
              )}
            </SectionCard>
          </div>

          <SectionCard
            title={isBn ? bn('graph_risk_score_bn') : 'Factory risk ranking'}
            hint={isBn ? 'বিকল্প সরবরাহকারী না থাকলে ঝুঁকি বেশি দেখাবে' : 'Risk scores based on single-supplier dependency'}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-1.5 pe-3">{isBn ? 'কারখানা' : 'Factory'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'ধাপ' : 'Tiers'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'ঝুঁকিপূর্ণ' : 'Weak'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'বিকল্প' : 'Alt'}</th>
                    <th className="py-1.5 pe-3">{isBn ? 'স্কোর' : 'Score'}</th>
                    <th className="py-1.5">{isBn ? 'মাত্রা' : 'Level'}</th>
                  </tr>
                </thead>
                <tbody>
                  {scores?.scores?.slice(0, 12).map((s: any) => (
                    <tr key={s.factory_id} className="border-b border-[var(--color-rule-subtle)]">
                      <td className="py-1.5 pe-3 font-medium text-[var(--color-ink)]">{s.factory_id}</td>
                      <td className="py-1.5 pe-3 font-mono">{s.dependency_depth}</td>
                      <td className="py-1.5 pe-3 font-mono">{s.spof_count}</td>
                      <td className="py-1.5 pe-3 font-mono">{s.alternate_paths}</td>
                      <td className="py-1.5 pe-3 font-mono">{s.graph_risk_score}</td>
                      <td className="py-1.5"><LevelPill level={s.risk_level} isBn={isBn} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'quality' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div data-tour="nexus-inputs">
            <SectionCard
              title={isBn ? bn('quality_title_bn') : 'Product photo & batch check'}
              hint={isBn ? 'পণ্যের ছবি দিলে গড় মান ও পরবর্তী ব্যাচের সম্ভাব্য ত্রুটি দেখতে পাবেন' : 'Screen product photos and project batch defect ranges'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>{isBn ? 'খাত' : 'Sector'}</label>
                  <select className={inputCls} value={sector} onChange={(e) => setSector(e.target.value)}>
                    {SECTOR_OPTIONS.map((s) => <option key={s.val} value={s.val}>{isBn ? s.bn : s.en}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{isBn ? 'ব্যাচের পরিমাণ (পিস)' : 'Batch units'}</label>
                  <input type="number" className={inputCls} value={batch} onChange={(e) => setBatch(Number(e.target.value))} />
                </div>
              </div>
              <div className="mt-3">
                <label className={labelCls}>{isBn ? 'পণ্যের নাম' : 'Product name'}</label>
                <input className={inputCls} value={product} onChange={(e) => setProduct(e.target.value)} />
              </div>
              <div className="mt-3">
                <label className={labelCls}>{isBn ? 'পণ্যের ছবি (ঐচ্ছিক)' : 'Product photo (optional)'}</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="block w-full text-xs text-[var(--color-neutral)]"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) { setImageB64(null); return; }
                    const reader = new FileReader();
                    reader.onload = () => setImageB64(String(reader.result).split(',')[1] || null);
                    reader.readAsDataURL(f);
                  }}
                />
              </div>
              <button type="button" className={`${btnCls} mt-4`} disabled={busy} onClick={() => run(async () => setVision(await api('POST', '/api/v1/intelligence/vision-inspect', { sector, product_name: product, batch_size_units: batch, image_base64: imageB64 })))}>
                <ScanLine className="h-4 w-4" />
                <span>{isBn ? 'মান পরীক্ষা দেখুন' : 'Inspect'}</span>
              </button>
              {vision?.cv_inspection?.cv_path_available && (
                <div className="mt-4 space-y-2 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Gauge className="h-4 w-4 text-[var(--color-accent)]" />
                    <span className="font-semibold text-[var(--color-ink)]">
                      {isBn ? bn('defect_probability_bn') : 'Defect score'}: {(vision.cv_inspection.defect_probability * 100).toFixed(1)}%
                    </span>
                  </div>
                  <SourceDisclosure
                    summaryBn="এটি শুধু ছবির রং ও গঠন পরিমাপ; এটি সরাসরি কারখানা পরিদর্শনের বিকল্প নয়।"
                    summaryEn="Classical image statistics heuristic; no raw photo is stored on the server."
                    evidenceCode={vision.cv_inspection.evidence_status}
                    endpoint="POST /api/v1/intelligence/vision-inspect"
                  />
                </div>
              )}
              {vision?.batch_forecast?.available && (
                <div className="mt-3 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-xs">
                  <ForecastChart fc={vision.batch_forecast} isBn={isBn} />
                  <p className="mt-2 font-semibold text-[var(--color-ink)]">
                    {isBn ? bn('batch_forecast_bn') : 'Batch estimate'}: {vision.batch_forecast.forecast_defect_rate_pct}% ({vision.batch_forecast.predicted_defective_units} {isBn ? 'টি' : 'units'})
                  </p>
                </div>
              )}
            </SectionCard>
          </div>

          <SectionCard
            title={isBn ? bn('defect_summary_bn') : 'Batch defect trend'}
            hint={isBn ? 'পূর্ববর্তী ব্যাচ অনুযায়ী সম্ভাব্য ত্রুটির ধারা' : 'Seasonal defect projection from past lots'}
          >
            <button type="button" className={`${btnCls} mb-3`} disabled={busy} onClick={() => run(async () => setDefectFc(await api('GET', `/api/v1/intelligence/defect-forecast?sector=${sector}&batch_size_units=${batch}`)))}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'motion-safe:animate-spin motion-reduce:animate-none' : ''}`} />
              <span>{isBn ? 'ধারা দেখুন' : 'Load forecast'}</span>
            </button>
            {defectFc && (
              <div className="space-y-3 text-sm">
                <ForecastChart fc={defectFc} isBn={isBn} />
                <p className="font-semibold text-[var(--color-ink)]">
                  {isBn ? bn('defect_rate_bn') : 'Defect rate'}: {defectFc.forecast_defect_rate_pct}%
                </p>
                <p className="text-xs text-[var(--color-neutral)]">
                  {isBn ? bn('predicted_defective_units_bn') : 'Estimated units'}: {defectFc.predicted_defective_units} ({defectFc.predicted_defective_units_range?.join(' - ')})
                </p>
                <SourceDisclosure
                  summaryBn="ঐতিহাসিক নমুনা ধারা থেকে পূর্বাভাস দেওয়া হয়েছে।"
                  summaryEn="Holt-trend statistical forecast from synthetic seasonal batch logs."
                  evidenceCode={defectFc.evidence_status}
                  endpoint="GET /api/v1/intelligence/defect-forecast"
                />
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
};

export default SupplyChainNexus;
