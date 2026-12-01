import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BN } from '../data/bnStrings';
import {
  Anchor, Radio, Route as RouteIcon, Network, ScanLine, RefreshCw,
  AlertTriangle, CheckCircle2, Ship, Globe2, Gauge,
} from 'lucide-react';

type Tab = 'overview' | 'ports' | 'signals' | 'routes' | 'graph' | 'quality';

const PORTS = ['Chattogram BDCGP', 'Singapore PSA', 'Port Klang', 'Colombo', 'Jebel Ali', 'Busan', 'Rotterdam', 'Hamburg', 'Felixstowe', 'Tokyo', 'Los Angeles', 'Jeddah'];
const VESSEL_CLASSES = ['feeder', 'panamax', 'post_panamax', 'ultra_large'];
const CARGO_TYPES = ['container', 'bulk', 'reefer', 'general'];
const DEST_PORTS = ['Rotterdam', 'Hamburg', 'Felixstowe', 'Tokyo', 'LosAngeles', 'Jeddah'];
const TOPICS = ['supply_chain', 'red_sea', 'cotton', 'jute', 'leather', 'ceramics', 'trade_policy', 'weather_monsoon'];
const SECTORS = ['garments', 'jute', 'leather', 'ceramics', 'agro'];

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

function Badge({ level }: { level: string }) {
  const color = level === 'LOW' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
    : level === 'MODERATE' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
    : level === 'HIGH' ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300'
    : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300';
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${color}`}>{level}</span>;
}

function EvidenceTag({ status }: { status?: string }) {
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300" title={status}>
      <AlertTriangle className="h-3 w-3" /> {status}
    </span>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          {sub && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';

const LEVEL_COLOR: Record<string, string> = {
  LOW: '#059669', MODERATE: '#d97706', HIGH: '#ea580c', SEVERE: '#dc2626',
};

function CongestionBars({ ports }: { ports: any[] }) {
  if (!ports?.length) return null;
  const maxRatio = Math.max(...ports.map((p) => p.recent_ratio_vs_baseline || 1), 1.5);
  return (
    <div className="mt-3 space-y-1.5" aria-label="congestion bars">
      {ports.map((p) => (
        <div key={p.port} className="flex items-center gap-2 text-[11px]">
          <span className="w-32 truncate font-medium text-slate-600 dark:text-slate-300">{p.port}</span>
          <div className="h-2.5 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(100, ((p.recent_ratio_vs_baseline || 1) / maxRatio) * 100)}%`, backgroundColor: LEVEL_COLOR[p.congestion_level] || '#64748b' }}
            />
          </div>
          <span className="w-16 text-right font-mono text-[10px]" style={{ color: LEVEL_COLOR[p.congestion_level] || '#64748b' }}>
            {p.congestion_level} {p.recent_ratio_vs_baseline}x
          </span>
        </div>
      ))}
    </div>
  );
}

function ParetoScatter({ routes }: { routes: any[] }) {
  if (!routes?.length) return null;
  const W = 560, H = 240, PAD = 34;
  const xs = routes.map((r) => r.transit_days), ys = routes.map((r) => r.total_cost_usd);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1, y0 = Math.min(...ys), y1 = Math.max(...ys) || 1;
  const X = (v: number) => PAD + ((v - x0) / (x1 - x0 || 1)) * (W - 2 * PAD);
  const Y = (v: number) => H - PAD - ((v - y0) / (y1 - y0 || 1)) * (H - 2 * PAD);
  const maxCo2 = Math.max(...routes.map((r) => r.co2_kg || 1), 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="pareto scatter cost vs time">
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      <line x1={PAD} y1={PAD / 2} x2={PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">transit days</text>
      <text x={10} y={H / 2} textAnchor="middle" fontSize="10" fill="#64748b" transform={`rotate(-90 10 ${H / 2})`}>cost USD</text>
      {routes.map((r) => (
        <circle
          key={r.route_id}
          cx={X(r.transit_days)} cy={Y(r.total_cost_usd)}
          r={3 + (r.co2_kg / maxCo2) * 7}
          fill={r.recommended ? '#059669' : r.pareto_optimal ? '#10b981' : '#94a3b8'}
          fillOpacity={r.pareto_optimal || r.recommended ? 0.85 : 0.4}
          stroke={r.recommended ? '#065f46' : 'none'} strokeWidth="1.5"
        >
          <title>{`${r.route_id}: ${r.transit_days}d, $${r.total_cost_usd}, ${r.co2_kg}kg CO2, risk ${r.risk_level}${r.pareto_optimal ? ', pareto' : ''}${r.recommended ? ', recommended' : ''}`}</title>
        </circle>
      ))}
    </svg>
  );
}

const TIER_X: Record<string, number> = { raw_material: 60, tier2: 210, tier1: 360, factory: 510, logistics: 660 };
const TIER_COLOR: Record<string, string> = { raw_material: '#a16207', tier2: '#0369a1', tier1: '#7c3aed', factory: '#059669', logistics: '#dc2626' };

function TierGraphSvg({ graph }: { graph: any }) {
  if (!graph?.nodes?.length) return null;
  const W = 720, H = 460;
  const byType: Record<string, any[]> = {};
  graph.nodes.forEach((n: any) => { (byType[n.type] = byType[n.type] || []).push(n); });
  const pos: Record<string, { x: number; y: number }> = {};
  Object.entries(byType).forEach(([type, nodes]) => {
    const x = TIER_X[type] ?? 400;
    nodes.forEach((n, i) => { pos[n.id] = { x, y: 30 + i * ((H - 60) / Math.max(1, nodes.length - 1 || 1)) }; });
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" role="img" aria-label="supply graph tiers">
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
              <title>{`${n.id} (${n.type})${isSpof ? ' - SPOF' : ''}`}</title>
            </circle>
            <text x={p.x + 10} y={p.y + 3} fontSize="8" fill="#475569">{String(n.label || n.id).slice(0, 26)}</text>
          </g>
        );
      })}
      {Object.keys(TIER_X).map((t) => (
        <text key={t} x={TIER_X[t]} y={16} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#64748b">{t}</text>
      ))}
    </svg>
  );
}

function ForecastChart({ fc }: { fc: any }) {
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
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="defect rate history and forecast">
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#94a3b8" strokeWidth="1" />
      {series.map((v, i) => (
        <rect key={i} x={PAD + i * bw + 1} y={Y(v)} width={bw - 2} height={H - PAD - Y(v)} fill="#94a3b8" fillOpacity="0.55" rx="1.5" />
      ))}
      <rect x={PAD + series.length * bw + 1} y={Y(rate)} width={bw * 1.6} height={H - PAD - Y(rate)} fill="#dc2626" rx="2" />
      <line x1={PAD + series.length * bw + 1 + bw * 0.8} y1={Y(hi)} x2={PAD + series.length * bw + 1 + bw * 0.8} y2={Y(lo)} stroke="#dc2626" strokeWidth="1.5" />
      <line x1={PAD + series.length * bw} y1={Y(hi)} x2={PAD + series.length * bw + bw * 1.6} y2={Y(hi)} stroke="#dc2626" strokeWidth="1" />
      <line x1={PAD + series.length * bw} y1={Y(lo)} x2={PAD + series.length * bw + bw * 1.6} y2={Y(lo)} stroke="#dc2626" strokeWidth="1" />
      <text x={PAD + series.length * bw + bw * 0.8} y={Y(rate) - 5} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#dc2626">{rate}%</text>
      <text x={PAD} y={14} fontSize="9" fill="#64748b">history %</text>
      <text x={W - PAD} y={14} textAnchor="end" fontSize="9" fill="#dc2626">forecast + CI</text>
    </svg>
  );
}
const labelCls = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';
const btnCls = 'inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50';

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

  // ports state
  const [port, setPort] = useState('Chattogram BDCGP');
  const [vesselClass, setVesselClass] = useState('panamax');
  const [teu, setTeu] = useState(4200);
  const [month, setMonth] = useState(new Date().getUTCMonth() + 1);
  const [cargo, setCargo] = useState('container');
  const [dwell, setDwell] = useState<any>(null);
  const [portStatus, setPortStatus] = useState<any>(null);

  // signals state
  const [topic, setTopic] = useState('supply_chain');
  const [region, setRegion] = useState('global');
  const [signals, setSignals] = useState<any>(null);
  const [stock, setStock] = useState(8000);
  const [demand, setDemand] = useState(420);
  const [lead, setLead] = useState(30);
  const [buffer, setBuffer] = useState<any>(null);
  const [macro, setMacro] = useState<any>(null);

  // routes state
  const [dest, setDest] = useState('Rotterdam');
  const [rTeu, setRTeu] = useState(2);
  const [rCargo, setRCargo] = useState(48000);
  const [wTime, setWTime] = useState(0.3);
  const [wCost, setWCost] = useState(0.3);
  const [wCo2, setWCo2] = useState(0.2);
  const [wRisk, setWRisk] = useState(0.2);
  const [method, setMethod] = useState('weighted_sum');
  const [routes, setRoutes] = useState<any>(null);

  // graph state
  const [graph, setGraph] = useState<any>(null);
  const [spof, setSpof] = useState<any>(null);
  const [scores, setScores] = useState<any>(null);

  // quality state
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
    { id: 'overview', label: isBn ? '-ov' : 'Overview', icon: <Gauge className="h-4 w-4" /> },
    { id: 'ports', label: isBn ? bn('tab_ports_bn') : 'Ports', icon: <Anchor className="h-4 w-4" /> },
    { id: 'signals', label: isBn ? bn('tab_signals_bn') : 'Trade Signals', icon: <Radio className="h-4 w-4" /> },
    { id: 'routes', label: isBn ? bn('tab_routes_bn') : 'Routes', icon: <RouteIcon className="h-4 w-4" /> },
    { id: 'graph', label: isBn ? bn('tab_graph_bn') : 'Supply Graph', icon: <Network className="h-4 w-4" /> },
    { id: 'quality', label: isBn ? bn('tab_quality_bn') : 'Quality', icon: <ScanLine className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{isBn ? bn('nexus_title_bn') : 'Supply Chain Nexus'}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50 sm:text-3xl">
          {isBn ? bn('nexus_title_bn') : 'Supply Chain Nexus'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          {isBn ? bn('modelled_not_live_bn') : 'Forecasting, optimization and agents across the corridor. Modelled data is labelled; no live AIS feed is claimed.'}
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist">
        {tabs.map(tb => (
          <button key={tb.id} role="tab" aria-selected={tab === tb.id} onClick={() => setTab(tb.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === tb.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'}`}>
            {tb.icon} {tb.label}
          </button>
        ))}
      </div>

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">{error}</div>}

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">{summary ? `${summary.cache} | ${summary.generated_at}` : ''}</p>
            <button className={`${btnCls}`} disabled={busy} onClick={loadSummary}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('loading_bn') : 'Refresh'}
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Card title={isBn ? bn('ports_status_bn') : 'Ports congestion'} sub={summary?.ports?.evidence_status}>
              {summary?.ports?.top_congested?.slice(0, 4).map((p: any) => (
                <div key={p.port} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                  <span className="font-medium">{p.port}</span>
                  <span className="flex items-center gap-2"><Badge level={p.congestion_level} /><span className="font-mono text-slate-500">{p.recent_ratio_vs_baseline}x</span></span>
                </div>
              ))}
            </Card>
            <Card title={isBn ? bn('supply_graph_title_bn') : 'Supply graph SPOF'} sub={summary?.supply_graph?.evidence_status}>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{summary?.supply_graph?.spof_count ?? '-'}</p>
              <p className="text-xs text-slate-500">articulation points | {summary?.supply_graph?.stats?.nodes} nodes / {summary?.supply_graph?.stats?.edges} edges</p>
              <ul className="mt-2 space-y-1">
                {summary?.supply_graph?.top_betweenness?.slice(0, 3).map((b: any) => (
                  <li key={b.node} className="flex justify-between text-[11px] font-mono text-slate-500"><span className="truncate pr-2">{b.node}</span><span>{b.score}</span></li>
                ))}
              </ul>
            </Card>
            <Card title={isBn ? bn('trade_signals_title_bn') : 'Trade signals'} sub={summary?.trade_signals?.evidence_status}>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{summary?.trade_signals?.severity_score ?? '-'} <span className="text-xs font-mono text-slate-400">delta {summary?.trade_signals?.risk_delta}</span></p>
              <p className="text-xs text-slate-500">{summary?.trade_signals?.source} | {summary?.trade_signals?.articles_count} articles</p>
              <ul className="mt-2 space-y-1">
                {summary?.trade_signals?.top_themes?.slice(0, 3).map((t: any) => (
                  <li key={t.theme} className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300"><span>{t.theme} x{t.count}</span><span className="font-mono">max {t.max_severity}</span></li>
                ))}
              </ul>
            </Card>
            <Card title={isBn ? bn('recommended_route_bn') : 'Recommended route'} sub={summary?.route?.evidence_status}>
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{summary?.route?.recommended_route_id}</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {summary?.route?.recommended?.transit_days}d | ${summary?.route?.recommended?.total_cost_usd} | {summary?.route?.recommended?.co2_kg} kg CO2 | {summary?.route?.recommended?.risk_level} | pareto {summary?.route?.pareto_front_size}
              </p>
            </Card>
            <Card title={isBn ? bn('batch_forecast_bn') : 'Defect forecast'} sub={summary?.defect_forecast?.evidence_status}>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{summary?.defect_forecast?.forecast_defect_rate_pct}%</p>
              <p className="text-xs text-slate-500">{summary?.defect_forecast?.predicted_defective_units} units | CI [{summary?.defect_forecast?.confidence_interval_pct?.lower} - {summary?.defect_forecast?.confidence_interval_pct?.upper}]</p>
            </Card>
            <Card title={isBn ? 'resilience simulator' : 'Resilience simulator'} sub="POST /api/v1/nexus/simulate">
              <div className="grid grid-cols-2 gap-2">
                <div><label className={labelCls}>SPOF node</label>
                  <select className={inputCls} value={simForm.spof_node} onChange={e => setSimForm(f => ({ ...f, spof_node: e.target.value }))}>
                    {(summary?.supply_graph ? [] : ['CHATTOGRAM_PORT']).concat(summary?.graph?.articulation_points || []).length
                      ? ['CHATTOGRAM_PORT'].concat((graph?.articulation_points || [])).map((n: string) => <option key={n}>{n}</option>)
                      : <option>CHATTOGRAM_PORT</option>}
                  </select></div>
                <div><label className={labelCls}>Duration days</label><input type="number" className={inputCls} value={simForm.duration_days} onChange={e => setSimForm(f => ({ ...f, duration_days: Number(e.target.value) }))} /></div>
                <div><label className={labelCls}>Severity {simForm.severity}</label><input type="range" min={0} max={100} value={simForm.severity} onChange={e => setSimForm(f => ({ ...f, severity: Number(e.target.value) }))} className="w-full" /></div>
                <div><label className={labelCls}>Destination</label><select className={inputCls} value={simForm.destination_port} onChange={e => setSimForm(f => ({ ...f, destination_port: e.target.value }))}>{DEST_PORTS.map(d => <option key={d}>{d}</option>)}</select></div>
              </div>
              <button className={`${btnCls} mt-3 w-full`} disabled={busy} onClick={() => run(async () => setSim(await api('POST', '/api/v1/nexus/simulate', simForm)))}>
                {isBn ? 'simulate korun' : 'Simulate disruption'}
              </button>
              {sim && (
                <div className="mt-3 space-y-1.5 text-xs">
                  <EvidenceTag status={sim.impact?.graph_evidence_status} />
                  <p><b>{sim.impact?.factories_cut_off}</b> factories cut off ({sim.simulation?.spof_node}, {sim.simulation?.duration_days}d, sev {sim.simulation?.severity})</p>
                  <p>route: <b>{sim.route_delta?.baseline_recommended}</b> -&gt; <b>{sim.route_delta?.stressed_recommended}</b>
                    ({sim.route_delta?.transit_days_delta}d, ${sim.route_delta?.cost_usd_delta}, {sim.route_delta?.co2_kg_delta} kg CO2)</p>
                  <p>buffer: <b>{sim.buffer?.recommended_buffer_units}</b> units (~{sim.buffer?.recommended_buffer_days} days)</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === 'ports' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title={isBn ? bn('dwell_forecast_title_bn') : 'Dwell-time forecast'} sub="POST /api/v1/ports/dwell-forecast">
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Port</label><select className={inputCls} value={port} onChange={e => setPort(e.target.value)}>{PORTS.map(p => <option key={p}>{p}</option>)}</select></div>
              <div><label className={labelCls}>Vessel class</label><select className={inputCls} value={vesselClass} onChange={e => setVesselClass(e.target.value)}>{VESSEL_CLASSES.map(v => <option key={v}>{v}</option>)}</select></div>
              <div><label className={labelCls}>TEU</label><input type="number" className={inputCls} value={teu} onChange={e => setTeu(Number(e.target.value))} /></div>
              <div><label className={labelCls}>{isBn ? 'মাস' : 'Month'}</label><input type="number" min={1} max={12} className={inputCls} value={month} onChange={e => setMonth(Number(e.target.value))} /></div>
              <div><label className={labelCls}>Cargo</label><select className={inputCls} value={cargo} onChange={e => setCargo(e.target.value)}>{CARGO_TYPES.map(c => <option key={c}>{c}</option>)}</select></div>
            </div>
            <button className={`${btnCls} mt-3`} disabled={busy} onClick={() => run(async () => setDwell(await api('POST', '/api/v1/ports/dwell-forecast', { port, vessel_class: vesselClass, teu, month, cargo_type: cargo })))}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('run_forecast_bn') : 'Run forecast'}
            </button>
            {dwell && (
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2"><Ship className="h-4 w-4 text-emerald-600" />
                  <span className="font-bold">{dwell.expected_dwell_hours} h</span>
                  <span className="text-slate-500">[{dwell.confidence_band_hours.lower} - {dwell.confidence_band_hours.upper} h]</span>
                  <Badge level={dwell.congestion_level} />
                </div>
                <EvidenceTag status={dwell.model?.evidence_status} />
                <p className="text-xs text-slate-500">{dwell.model?.model_type} | train windows: {dwell.model?.train_windows}</p>
                <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300">
                  {dwell.contributing_factors?.map((f: any, i: number) => <li key={i}>{f.factor}: {f.multiplier ?? f.effect_hours ?? f.prediction_hours ?? f.ratio_vs_baseline}</li>)}
                </ul>
                <p className="text-xs text-slate-500">{isBn ? dwell.summary_bn : dwell.summary_en}</p>
              </div>
            )}
          </Card>
          <Card title={isBn ? bn('ports_status_bn') : 'All ports status'} sub="GET /api/v1/ports/status">
            <button className={`${btnCls} mb-3`} disabled={busy} onClick={loadPortStatus}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('loading_bn') : 'Refresh'}</button>
            {portStatus && <EvidenceTag status={portStatus.evidence_status} />}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800"><th className="py-1.5 pr-3">Port</th><th className="py-1.5 pr-3">Baseline h</th><th className="py-1.5 pr-3">Ratio</th><th className="py-1.5 pr-3">Level</th><th className="py-1.5">Modelled h</th></tr></thead>
                <tbody>
                  {portStatus?.ports?.map((p: any) => (
                    <tr key={p.port} className="border-b border-slate-100 dark:border-slate-800/60">
                      <td className="py-1.5 pr-3 font-medium">{p.port}</td><td className="py-1.5 pr-3">{p.baseline_dwell_hours}</td>
                      <td className="py-1.5 pr-3">{p.recent_ratio_vs_baseline}</td>
                      <td className="py-1.5 pr-3"><Badge level={p.congestion_level} /></td>
                      <td className="py-1.5">{p.expected_dwell_hours_modelled}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {portStatus?.ports && <CongestionBars ports={portStatus.ports} />}
          </Card>
        </div>
      )}

      {tab === 'signals' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title={isBn ? bn('trade_signals_title_bn') : 'Trade signals (GDELT)'} sub="GET /api/v1/intelligence/trade-signals">
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Topic</label><select className={inputCls} value={topic} onChange={e => setTopic(e.target.value)}>{TOPICS.map(x => <option key={x}>{x}</option>)}</select></div>
              <div><label className={labelCls}>Region</label><input className={inputCls} value={region} onChange={e => setRegion(e.target.value)} /></div>
            </div>
            <button className={`${btnCls} mt-3`} disabled={busy} onClick={loadSignals}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('loading_bn') : 'Fetch signals'}</button>
            {signals && (
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{isBn ? bn('severity_bn') : 'Severity'}: {signals.severity_score}</span>
                  <span className="text-xs text-slate-500">{isBn ? bn('risk_delta_bn') : 'risk delta'}: {signals.risk_delta}</span>
                  <EvidenceTag status={signals.evidence_status} />
                </div>
                <p className="text-xs text-slate-500">{signals.source} | {signals.articles_count} {isBn ? bn('articles_bn') : 'articles'} | cache: {signals.cache}</p>
                <ul className="space-y-1">
                  {signals.themes?.slice(0, 6).map((th: any) => (
                    <li key={th.theme} className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/60">
                      <span>{th.theme} x{th.count}</span><span className="font-mono">max {th.max_severity}</span>
                    </li>
                  ))}
                </ul>
                <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300">
                  {signals.articles?.slice(0, 5).map((a: any, i: number) => <li key={i}>{a.title?.slice(0, 110)} <span className="font-mono text-slate-400">({a.severity})</span></li>)}
                </ul>
              </div>
            )}
          </Card>
          <div className="space-y-5">
            <Card title={isBn ? bn('buffer_recommendation_bn') : 'Buffer recommendation'} sub="POST /api/v1/intelligence/buffer-recommend">
              <div className="grid grid-cols-3 gap-3">
                <div><label className={labelCls}>{isBn ? 'Stock' : 'Stock units'}</label><input type="number" className={inputCls} value={stock} onChange={e => setStock(Number(e.target.value))} /></div>
                <div><label className={labelCls}>{isBn ? 'Daily demand' : 'Daily demand'}</label><input type="number" className={inputCls} value={demand} onChange={e => setDemand(Number(e.target.value))} /></div>
                <div><label className={labelCls}>{isBn ? 'Lead days' : 'Lead days'}</label><input type="number" className={inputCls} value={lead} onChange={e => setLead(Number(e.target.value))} /></div>
              </div>
              <button className={`${btnCls} mt-3`} disabled={busy} onClick={() => run(async () => setBuffer(await api('POST', '/api/v1/intelligence/buffer-recommend', { topic, current_stock_units: stock, avg_daily_demand_units: demand, lead_time_days: lead, batch_size_units: batch })))}>
                {isBn ? bn('run_forecast_bn') : 'Recommend buffer'}
              </button>
              {buffer && (
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="font-bold">{buffer.recommended_buffer_units} units</span>
                    <span className="text-xs text-slate-500">~{buffer.recommended_buffer_days} days</span>
                    <EvidenceTag status={buffer.evidence_status} />
                  </div>
                  <ol className="list-decimal pl-5 text-xs text-slate-600 dark:text-slate-300">
                    {buffer.reasoning_trace?.map((s: any, i: number) => <li key={i}>{s.step}: {s.value}</li>)}
                  </ol>
                </div>
              )}
            </Card>
            <Card title={isBn ? bn('macro_title_bn') : 'Macro indicators (World Bank)'} sub="GET /api/v1/intelligence/macro-indicators">
              <button className={`${btnCls} mb-3`} disabled={busy} onClick={loadMacro}><Globe2 className="h-4 w-4" /> {isBn ? bn('loading_bn') : 'Load'}</button>
              {macro && (
                <div className="space-y-1.5 text-xs">
                  <EvidenceTag status={macro.evidence_status} />
                  {macro.indicators?.map((ind: any) => (
                    <div key={ind.key} className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5 dark:bg-slate-800/60">
                      <span className="pr-2">{ind.label_en}</span>
                      <span className="font-mono">{ind.latest ? `${Number(ind.latest.value).toLocaleString(undefined, { maximumFractionDigits: 2 })} (${ind.latest.year})` : 'n/a'}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === 'routes' && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <Card title={isBn ? bn('route_optimizer_title_bn') : 'Route optimizer'} sub="POST /api/v1/intelligence/route-optimize">
            <div className="space-y-3">
              <div><label className={labelCls}>Destination</label><select className={inputCls} value={dest} onChange={e => setDest(e.target.value)}>{DEST_PORTS.map(d => <option key={d}>{d}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={labelCls}>TEU</label><input type="number" className={inputCls} value={rTeu} onChange={e => setRTeu(Number(e.target.value))} /></div>
                <div><label className={labelCls}>Cargo USD</label><input type="number" className={inputCls} value={rCargo} onChange={e => setRCargo(Number(e.target.value))} /></div>
              </div>
              {([['time', wTime, setWTime], ['cost', wCost, setWCost], ['co2', wCo2, setWCo2], ['risk', wRisk, setWRisk]] as [string, number, React.Dispatch<React.SetStateAction<number>>][]).map(([k, v, set]) => (
                <div key={k}><label className={labelCls}>{k}: {v.toFixed(2)}</label>
                  <input type="range" min={0} max={1} step={0.05} value={v} onChange={e => set(Number(e.target.value))} className="w-full" /></div>
              ))}
              <div><label className={labelCls}>Method</label><select className={inputCls} value={method} onChange={e => setMethod(e.target.value)}>
                <option value="weighted_sum">weighted_sum</option><option value="pareto">pareto</option><option value="q_learning">q_learning</option>
              </select></div>
              <button className={`${btnCls} w-full`} disabled={busy} onClick={() => run(async () => setRoutes(await api('POST', '/api/v1/intelligence/route-optimize', { destination_port: dest, containers_teu: rTeu, cargo_value_usd: rCargo, w_time: wTime, w_cost: wCost, w_co2: wCo2, w_risk: wRisk, method })))}>
                <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('run_forecast_bn') : 'Optimize'}
              </button>
            </div>
          </Card>
          <Card title={isBn ? bn('pareto_summary_bn') : 'Pareto routes'} sub={routes ? `${routes.candidate_count} candidates, ${routes.pareto_front_size} pareto-optimal` : undefined}>
            {routes && <EvidenceTag status={routes.evidence_status} />}
            {routes?.recommended_route && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">{isBn ? bn('recommended_bn') : 'Recommended'}: {routes.recommended_route.route_id}</span>
                <span className="ml-2 text-xs">{routes.recommended_route.transit_days}d | ${routes.recommended_route.total_cost_usd} | {routes.recommended_route.co2_kg} kg CO2 | risk {routes.recommended_route.risk_level}</span>
              </div>
            )}
            {routes?.q_learning?.available && <p className="mt-2 text-xs text-slate-500">Q-learning ({routes.q_learning.agent_type}): {routes.q_learning.recommended_route_id}</p>}
            {routes?.all_routes && <ParetoScatter routes={routes.all_routes} />}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-1.5 pr-3">Route</th><th className="py-1.5 pr-3">Days</th><th className="py-1.5 pr-3">Cost $</th><th className="py-1.5 pr-3">CO2 kg</th><th className="py-1.5 pr-3">Risk</th><th className="py-1.5 pr-3">Score</th><th className="py-1.5">Pareto</th>
                </tr></thead>
                <tbody>
                  {routes?.all_routes?.map((r: any) => (
                    <tr key={r.route_id} className={`border-b border-slate-100 dark:border-slate-800/60 ${r.recommended ? 'bg-emerald-50/60 dark:bg-emerald-950/30' : ''}`}>
                      <td className="py-1.5 pr-3 font-medium">{r.route_id}</td><td className="py-1.5 pr-3">{r.transit_days}</td>
                      <td className="py-1.5 pr-3">{r.total_cost_usd}</td><td className="py-1.5 pr-3">{r.co2_kg}</td>
                      <td className="py-1.5 pr-3"><Badge level={r.risk_level} /></td>
                      <td className="py-1.5 pr-3 font-mono">{r.weighted_score}</td>
                      <td className="py-1.5">{r.pareto_optimal ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'graph' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title={isBn ? bn('supply_graph_title_bn') : 'N-tier supply graph'} sub="GET /api/v1/supply-graph + /spof">
            <button className={`${btnCls} mb-3`} disabled={busy} onClick={loadGraph}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('loading_bn') : 'Refresh'}</button>
            {graph && <EvidenceTag status={graph.evidence_status} />}
            {graph && (
              <div className="mt-3 space-y-2 text-sm">
                <p className="text-xs text-slate-500">{graph.stats?.nodes} nodes | {graph.stats?.edges} edges | {graph.stats?.factories} factories</p>
                <TierGraphSvg graph={graph} />
                <p className="text-xs font-semibold">{isBn ? bn('spof_title_bn') : 'SPOF (articulation points)'}: {spof?.spof_count}</p>
                <ul className="space-y-1">
                  {spof?.articulation_points?.slice(0, 8).map((a: any) => (
                    <li key={a.node} className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/60">
                      <span className="pr-2 font-mono">{a.node}</span><span>{a.type} | cut-off: {a.factories_cut_off}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
          <Card title={isBn ? bn('graph_risk_score_bn') : 'Graph risk scores'} sub="POST /api/v1/supply-graph/score">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800"><th className="py-1.5 pr-3">Factory</th><th className="py-1.5 pr-3">{isBn ? 'depth' : 'Depth'}</th><th className="py-1.5 pr-3">SPOF</th><th className="py-1.5 pr-3">Alt</th><th className="py-1.5 pr-3">Score</th><th className="py-1.5">Level</th></tr></thead>
                <tbody>
                  {scores?.scores?.slice(0, 12).map((s: any) => (
                    <tr key={s.factory_id} className="border-b border-slate-100 dark:border-slate-800/60">
                      <td className="py-1.5 pr-3 font-medium">{s.factory_id}</td>
                      <td className="py-1.5 pr-3">{s.dependency_depth}</td>
                      <td className="py-1.5 pr-3">{s.spof_count}</td>
                      <td className="py-1.5 pr-3">{s.alternate_paths}</td>
                      <td className="py-1.5 pr-3 font-mono">{s.graph_risk_score}</td>
                      <td className="py-1.5"><Badge level={s.risk_level} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'quality' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title={isBn ? bn('quality_title_bn') : 'CV inspection + batch forecast'} sub="POST /api/v1/intelligence/vision-inspect">
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Sector</label><select className={inputCls} value={sector} onChange={e => setSector(e.target.value)}>{SECTORS.map(s => <option key={s}>{s}</option>)}</select></div>
              <div><label className={labelCls}>Batch units</label><input type="number" className={inputCls} value={batch} onChange={e => setBatch(Number(e.target.value))} /></div>
            </div>
            <div className="mt-3"><label className={labelCls}>Product</label><input className={inputCls} value={product} onChange={e => setProduct(e.target.value)} /></div>
            <div className="mt-3"><label className={labelCls}>{isBn ? 'ছবি (ঐচ্ছিক)' : 'Image (optional)'}</label>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => {
                const f = e.target.files?.[0];
                if (!f) { setImageB64(null); return; }
                const reader = new FileReader();
                reader.onload = () => setImageB64(String(reader.result).split(',')[1] || null);
                reader.readAsDataURL(f);
              }} /></div>
            <button className={`${btnCls} mt-3`} disabled={busy} onClick={() => run(async () => setVision(await api('POST', '/api/v1/intelligence/vision-inspect', { sector, product_name: product, batch_size_units: batch, image_base64: imageB64 })))}>
              <ScanLine className="h-4 w-4" /> {isBn ? bn('run_forecast_bn') : 'Inspect'}
            </button>
            {vision?.cv_inspection?.cv_path_available && (
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2"><Gauge className="h-4 w-4 text-emerald-600" />
                  <span className="font-bold">{isBn ? bn('defect_probability_bn') : 'Defect probability'}: {(vision.cv_inspection.defect_probability * 100).toFixed(1)}%</span>
                  <span className="text-xs text-slate-500">conf {(vision.cv_inspection.confidence * 100).toFixed(0)}%</span>
                  <EvidenceTag status={vision.cv_inspection.evidence_status} />
                </div>
                <p className="text-xs text-slate-500">edge anomaly {vision.cv_inspection.edge_anomaly_ratio} | texture {vision.cv_inspection.texture_anomaly_ratio} | color dev {vision.cv_inspection.color_histogram_deviation}</p>
              </div>
            )}
            {vision?.batch_forecast?.available && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <ForecastChart fc={vision.batch_forecast} />
                <p className="font-semibold">{isBn ? bn('batch_forecast_bn') : 'Batch forecast'}: {vision.batch_forecast.forecast_defect_rate_pct}% → {vision.batch_forecast.predicted_defective_units} {isBn ? bn('predicted_defective_units_bn') : 'defective units'}</p>
                <p className="mt-1 text-slate-500">CI [{vision.batch_forecast.confidence_interval_pct.lower}% - {vision.batch_forecast.confidence_interval_pct.upper}%] | {vision.batch_forecast.data_points} points | <EvidenceTag status={vision.batch_forecast.evidence_status} /></p>
              </div>
            )}
          </Card>
          <Card title={isBn ? bn('defect_summary_bn') : 'Defect forecast (history)'} sub="GET /api/v1/intelligence/defect-forecast">
            <button className={`${btnCls} mb-3`} disabled={busy} onClick={() => run(async () => setDefectFc(await api('GET', `/api/v1/intelligence/defect-forecast?sector=${sector}&batch_size_units=${batch}`)))}>
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {isBn ? bn('loading_bn') : 'Load forecast'}
            </button>
            {defectFc && (
              <div className="space-y-2 text-sm">
                <ForecastChart fc={defectFc} />
                <EvidenceTag status={defectFc.evidence_status} />
                <p className="font-bold">{isBn ? bn('defect_rate_bn') : 'Defect rate'}: {defectFc.forecast_defect_rate_pct}%</p>
                <p className="text-xs text-slate-500">{isBn ? bn('predicted_defective_units_bn') : 'Predicted defective units'}: {defectFc.predicted_defective_units} ({defectFc.predicted_defective_units_range?.join(' - ')}), {defectFc.data_points} {isBn ? 'data points' : 'data points'}</p>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default SupplyChainNexus;
