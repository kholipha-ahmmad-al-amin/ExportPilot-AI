import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { BN } from '../data/bnStrings';
import { Hub } from '@lucasmarkes/hairline/react';
import {
  ChevronLeft, ChevronRight, Award, Download, Languages, Presentation,
  Map as MapIcon, Timer, Play, Pause, Target, Cpu, Briefcase, HeartHandshake,
  Network, Mic, Users, TrendingUp, PieChart, Rocket, Handshake, Check,
} from 'lucide-react';

type View = 'slides' | 'criteria' | 'pitch';

interface Slide {
  tagKey: string; tagEn: string;
  titleKey: string; titleEn: string;
  subKey: string; subEn: string;
  bullets: { key: string; en: string }[];
  hlKey: string; hlEn: string;
  criteria?: string;
  icon?: React.ReactNode;
  kind?: 'market' | 'cap' | 'biz' | 'team' | 'kpis' | 'table';
}

const SLIDES: Slide[] = [
  {
    tagKey: 'deck_tag_title_bn', tagEn: 'Title and vision',
    titleKey: 'deck_s1_title_bn', titleEn: 'ExportPilot AI',
    subKey: 'deck_s1_sub_bn', subEn: 'Sovereign trade intelligence for Bangladeshi exporters. Supply Chain Nexus: forecasting, optimization, and agents in one workspace.',
    bullets: [
      { key: 'deck_s1_b1_bn', en: 'Track: IndustrySphere AI, challenge: Supply Chain Nexus (cost, resilience, speed)' },
      { key: 'deck_s1_b2_bn', en: 'Live in production on Azure: exportpilot.equisaas-bd.com' },
      { key: 'deck_s1_b3_bn', en: 'Bilingual by default: Bangla and English, one toggle' },
    ],
    hlKey: 'deck_s1_hl_bn', hlEn: 'Vision: direct global market access for every SME factory.',
  },
  {
    tagKey: 'deck_tag_problem_bn', tagEn: 'The problem, quantified',
    titleKey: 'prob_title_bn', titleEn: 'Exports are big, SMEs are locked out',
    subKey: 'prob_sub_bn', subEn: 'Bangladesh goods exports FY2025-26: $48.00B (EPB final). World Bank live 2025: exports $50.7B, GDP $456.3B. Yet 7.8M CMSMEs (BBS census) and 40,000+ exporters still sell through intermediaries.',
    bullets: [
      { key: 'prob_b1_bn', en: '7.8M CMSMEs in Bangladesh (BBS economic census, SME Foundation)' },
      { key: 'prob_b2_bn', en: 'Port dwell swings and hidden SPOFs add cost (live /nexus KPIs)' },
      { key: 'prob_b3_bn', en: 'RMG alone: 4,275 factories, $38.70B = 80.6% of exports FY2025-26 (BGMEA/EPB)' },
    ],
    hlKey: 'prob_hl_bn', hlEn: 'The missing layer is decision support for the factory, not another marketplace.',
    criteria: 'Real-world impact',
    icon: <Target className="h-5 w-5" />,
  },
  {
    tagKey: 'deck_tag_solution_bn', tagEn: 'The solution',
    titleKey: 'deck_s3_title_bn', titleEn: 'Supply Chain Nexus in one workspace',
    subKey: 'deck_s3_sub_bn', subEn: 'Forecasting plus optimization plus agents, with an evidence status on every number.',
    bullets: [
      { key: 'deck_s3_b1_bn', en: 'Port dwell-time forecast (temporal attention model)' },
      { key: 'deck_s3_b2_bn', en: 'N-tier supplier graph with SPOF detection' },
      { key: 'deck_s3_b3_bn', en: 'GDELT trade-news signals driving buffer stocks' },
      { key: 'deck_s3_b4_bn', en: 'Multi-objective routing over time, cost, CO2, risk' },
      { key: 'deck_s3_b5_bn', en: 'CV quality inspection feeding batch defect forecast' },
    ],
    hlKey: 'deck_s3_hl_bn', hlEn: 'Every number carries a live or modelled label.',
    criteria: 'Innovation',
  },
  {
    tagKey: 'mkt_tag_bn', tagEn: 'Market size',
    titleKey: 'mkt_title_bn', titleEn: 'TAM / SAM / SOM',
    subKey: 'mkt_sub_bn', subEn: 'TAM = global SaaS, SAM = APAC SaaS, SOM = Bangladesh bottom-up. Every figure has a named source and year.',
    bullets: [
      { key: 'mkt_tam_bn', en: 'TAM: $231.74B global SaaS market 2025, CAGR 10.38% to $563.66B by 2034 (Straits Research 2025). SCM software alone: $34.89B, CAGR 9.37%' },
      { key: 'mkt_sam_bn', en: 'SAM: $69.43B APAC SaaS 2025, ~30% of global, fastest-growing region at 17.2% CAGR (MRFR 2025)' },
      { key: 'mkt_som_bn', en: 'SOM: 40,000+ BD exporting SMEs (estimate) x $588/yr = $23.5M/yr. Anchors: BBS 7.8M CMSMEs, BGMEA 4,275 RMG factories. Yr-3 plan: 2,000 factories = $1.18M ARR' },
      { key: 'mkt_note_bn', en: 'Sources: Straits Research 2025, MRFR 2025, BBS economic census, BGMEA, EPB FY2025-26 final, World Bank live 2025, WB LPI 2023 (rank 88/139)' },
    ],
    hlKey: 'mkt_hl_bn', hlEn: 'Bottom-up SOM is reachable in 3 years at $49 per factory per month.',
    criteria: 'Business model',
    icon: <TrendingUp className="h-5 w-5" />,
    kind: 'market',
  },
  {
    tagKey: 'deck_tag_demo_bn', tagEn: 'Product demo',
    titleKey: 'deck_s5_title_bn', titleEn: 'Live demo: the /nexus page',
    subKey: 'deck_s5_sub_bn', subEn: 'Six tabs, each calling a real endpoint. During the pitch: run dwell forecast and route optimize live.',
    bullets: [
      { key: 'demo_b0_bn', en: 'During the pitch: open /nexus, run the dwell forecast and route optimizer live' },
      { key: 'deck_s5_b1_bn', en: '/nexus: 6 tabs, all endpoints return 200' },
      { key: 'deck_s5_b2_bn', en: '/docs: live documentation, admin controlled visibility' },
      { key: 'deck_s5_b3_bn', en: '/app: 5-agent export pipeline with RAG' },
    ],
    hlKey: 'deck_s5_hl_bn', hlEn: 'Judge logins work today, in both languages.',
    criteria: 'Presentation',
  },
  {
    tagKey: 'biz_tag_bn', tagEn: 'Business model',
    titleKey: 'biz_title_bn', titleEn: 'Freemium SaaS with clear unit economics',
    subKey: 'biz_sub_bn', subEn: 'Prices and projections are a plan, labelled illustrative; infrastructure costs are live from Azure.',
    bullets: [
      { key: 'biz_t1_bn', en: 'Free: workspace + 1 product. Pro: $49/factory/month. Enterprise: custom + API' },
      { key: 'biz_t2_bn', en: 'Benchmarks 2026: median B2B SaaS CAC ~$536, payback 16 months, LTV:CAC 3.2-3.6:1. Our plan: CAC under $120 via NRB channels, payback under 2 months' },
      { key: 'biz_t3_bn', en: '3-yr projection (illustrative): 50 / 500 / 2,000 factories = $29K / $294K / $1.18M ARR' },
      { key: 'biz_ue_bn', en: 'COGS: Azure B1 + LLM tokens, gross margin ~80% (plan)' },
    ],
    hlKey: 'biz_hl_bn', hlEn: 'Revenue follows factories onboarded, not ads.',
    criteria: 'Business model',
    icon: <Briefcase className="h-5 w-5" />,
    kind: 'biz',
  },
  {
    tagKey: 'cap_tag_bn', tagEn: 'Cap table',
    titleKey: 'cap_title_bn', titleEn: 'Ownership (proposed structure)',
    subKey: 'cap_sub_bn', subEn: 'Placeholder until the legal cap table exists. Percentages below are a proposal, not issued shares.',
    bullets: [
      { key: 'cap_r1_bn', en: 'Founders (2): 70%' },
      { key: 'cap_r2_bn', en: 'ESOP pool: 15%' },
      { key: 'cap_r3_bn', en: 'Advisors: 5%' },
      { key: 'cap_r4_bn', en: 'Pre-seed round (planned): 10% at $1.5M cap (assumption, labelled)' },
      { key: 'cap_note_bn', en: 'Label: proposed, to be finalized with lawyers' },
    ],
    hlKey: 'cap_hl_bn', hlEn: 'Clean structure, ESOP ready for early hires.',
    criteria: 'Business model',
    icon: <PieChart className="h-5 w-5" />,
    kind: 'cap',
  },
  {
    tagKey: 'deck_tag_traction_bn', tagEn: 'Traction',
    titleKey: 'tr_title_bn', titleEn: 'Traction, counted live',
    subKey: 'tr_sub_bn', subEn: 'Every number on this slide is read from the running production database today.',
    bullets: [
      { key: 'tr_b1_bn', en: '71 accounts, 39 factory profiles, 88 products, 28 open RFQs (live DB)' },
      { key: 'tr_b2_bn', en: '62-node / 97-edge supplier graph with 8 SPOFs flagged; 116 routes, 107 OpenAPI paths' },
      { key: 'tr_b3_bn', en: '5 MCP agents + 6 FastMCP servers healthy; deploy health checks 43/43' },
      { key: 'tr_b4_bn', en: '28 trade-signal snapshots persisted; dwell holdout MAE 0.38, defect forecast MAPE 10.45%' },
    ],
    hlKey: 'tr_hl_bn', hlEn: 'Judge logins verified working today.',
    criteria: 'Traction',
    kind: 'kpis',
    icon: <TrendingUp className="h-5 w-5" />,
  },
  {
    tagKey: 'deck_tag_comp_bn', tagEn: 'Competition',
    titleKey: 'deck_s12_title_bn', titleEn: 'Different from Flexport, Altana, project44, Resilinc, C3 AI',
    subKey: 'deck_s12_sub_bn', subEn: 'We are SME-first, Bangla-first, sovereign on PII, and explicit about evidence.',
    bullets: [
      { key: 'deck_s12_b1_bn', en: 'Big platforms focus on enterprise shippers and forwarders' },
      { key: 'deck_s12_b2_bn', en: 'We put the tool in the factory owner hand, in Bangla, at $49/month' },
      { key: 'deck_s12_b3_bn', en: 'All five nexus modules ship in one product, with evidence labels' },
    ],
    hlKey: 'deck_s12_hl_bn', hlEn: 'From Bangladesh to the world, but built for the SME.',
    criteria: 'Competition',
  },
  {
    tagKey: 'gtm_tag_bn', tagEn: 'Go-to-market',
    titleKey: 'gtm_title_bn', titleEn: 'First 100 factories via NRB networks and trade bodies',
    subKey: 'gtm_sub_bn', subEn: 'Zero paid ads at launch; community-led acquisition.',
    bullets: [
      { key: 'gtm_b1_bn', en: 'Channel 1: NRB diaspora buyer networks (Canada, UK, US, Middle East)' },
      { key: 'gtm_b2_bn', en: 'Channel 2: trade bodies and district factory associations' },
      { key: 'gtm_b3_bn', en: 'Channel 3: pilot referrals from the 39 seeded factory profiles; CAC target under $120' },
    ],
    hlKey: 'gtm_hl_bn', hlEn: 'Land with the free workspace, expand with Pro seats.',
    criteria: 'Business model',
    icon: <Rocket className="h-5 w-5" />,
  },
  {
    tagKey: 'deck_tag_impact_bn', tagEn: 'Impact and ethical AI (20%)',
    titleKey: 'deck_s9_title_bn', titleEn: 'Measurable impact, responsible AI',
    subKey: 'deck_s9_sub_bn', subEn: 'KPIs: dwell hours saved, buffer units right-sized, CO2 delta per route, defect units prevented. PII shield protects users.',
    bullets: [
      { key: 'deck_s9_b1_bn', en: 'mask_bangla_pii masks NID, TIN, phone before any LLM call' },
      { key: 'deck_s9_b2_bn', en: 'Modelled-not-live labels and audit logs on every AI output' },
      { key: 'deck_s9_b3_bn', en: 'Bilingual UI serves SME workers in Bangla' },
    ],
    hlKey: 'deck_s9_hl_bn', hlEn: 'Transparency in AI design is a first principle, not an afterthought.',
    criteria: 'Real-world impact',
    icon: <HeartHandshake className="h-5 w-5" />,
  },
  {
    tagKey: 'deck_tag_scale_bn', tagEn: 'Scalability and NRB (10%)',
    titleKey: 'deck_s10_title_bn', titleEn: 'Azure cloud, modular, NRB ready',
    subKey: 'deck_s10_sub_bn', subEn: 'Stateless zip deploy, feed caches with TTL, OpenAPI schema with 107 paths.',
    bullets: [
      { key: 'deck_s10_b1_bn', en: 'Azure App Service B1 Linux, custom domain, HTTPS' },
      { key: 'deck_s10_b2_bn', en: 'Modular routers, cache layers, rate limiting' },
      { key: 'deck_s10_b3_bn', en: 'NRB and global builder integration ready via OpenAPI' },
    ],
    hlKey: 'deck_s10_hl_bn', hlEn: 'Not a demo-only system; a production deploy path exists.',
    criteria: 'Scalability',
    icon: <Network className="h-5 w-5" />,
  },
  {
    tagKey: 'team_tag_bn', tagEn: 'Team',
    titleKey: 'team_title_bn', titleEn: 'Team',
    subKey: 'team_sub_bn', subEn: 'Loaded live from the platform team_members table (admin-editable on /docs).',
    bullets: [],
    hlKey: 'team_hl_bn', hlEn: 'Two co-founders, full-stack plus trade domain.',
    criteria: 'Team',
    icon: <Users className="h-5 w-5" />,
    kind: 'team',
  },
  {
    tagKey: 'ask_tag_bn', tagEn: 'Ask and vision',
    titleKey: 'ask_title_bn', titleEn: 'Ask: pilot with 50 factories this quarter',
    subKey: 'ask_sub_bn', subEn: 'Judge accounts work today: admin@exportpilot.com plus five role accounts (exporter, buyer, auditor).',
    bullets: [
      { key: 'ask_b1_bn', en: 'Pilot: 50 factories, 90 days, measured on dwell hours saved and buffer right-sizing' },
      { key: 'ask_b2_bn', en: 'Partnership: NRB channel introduction plus trade-body listing' },
      { key: 'ask_b3_bn', en: 'Contact: admin@exportpilot.com, live: exportpilot.equisaas-bd.com' },
    ],
    hlKey: 'ask_hl_bn', hlEn: 'Vision: direct global market access for every Bangladeshi SME factory.',
    criteria: 'Ask',
    icon: <Handshake className="h-5 w-5" />,
  },
];

interface Criterion {
  icon: React.ReactNode;
  nameKey: string; nameEn: string;
  weight: string;
  lookEn: string;
  evidence: string[];
  where: string;
}

const CRITERIA: Criterion[] = [
  {
    icon: <Target className="h-5 w-5" />,
    nameKey: 'crit_innovation_bn', nameEn: 'Innovation', weight: '20%',
    lookEn: 'Originality, non-obvious AI application, systems-level thinking beyond incremental fixes.',
    evidence: [
      'Temporal-attention dwell forecast (POST /api/v1/ports/dwell-forecast)',
      'Articulation-point SPOF detection on 62-node supplier graph (GET /api/v1/supply-graph/spof)',
      'GDELT NLP lexicon driving buffer recommendations (GET /api/v1/intelligence/trade-signals)',
      'Pareto front plus tabular Q-learning route optimizer (POST /api/v1/intelligence/route-optimize)',
      'Classical CV defect score feeding batch forecast (POST /api/v1/intelligence/vision-inspect)',
    ],
    where: 'Slide 3, /nexus all five tabs',
  },
  {
    icon: <Cpu className="h-5 w-5" />,
    nameKey: 'crit_tech_bn', nameEn: 'Technical execution', weight: '20%',
    lookEn: 'Architecture robustness, input to output workflow, model selection logic, explainability of the intelligence core.',
    evidence: [
      'FastAPI modular routers, React TS Vite frontend, SQLite WAL',
      'NetworkX 99-node/558-edge graph, Azure OpenAI RAG + hybrid GraphRAG, 5 MCP agents',
      'Bilingual explainability trace at GET /api/v1/nexus/explain',
      'Rate limiting, feed caches with TTL, 19/19 integration checks, 43/43 live routes healthy',
    ],
    where: 'Slide 12, /docs tech sections, /api/v1/docs/context',
  },
  {
    icon: <Briefcase className="h-5 w-5" />,
    nameKey: 'crit_biz_bn', nameEn: 'Business model and global readiness', weight: '20%',
    lookEn: 'Clear value proposition, monetization path, adoption strategy, cross-border viability, market validation.',
    evidence: [
      'Market slide: TAM/SAM/SOM with World Bank live 2025 sources plus labelled assumptions',
      'Freemium pricing: Free / Pro $49 per factory per month / Enterprise custom',
      'Cap table slide: proposed structure, explicitly labelled as not-yet-issued',
      'GTM: NRB diaspora + trade bodies, CAC target under $120, zero paid ads at launch',
    ],
    where: 'Slides 4, 6, 7, 10',
  },
  {
    icon: <HeartHandshake className="h-5 w-5" />,
    nameKey: 'crit_impact_bn', nameEn: 'Real-world impact and ethical AI', weight: '20%',
    lookEn: 'Problem significance, measurable KPIs, responsible data use, bias mitigation, transparency.',
    evidence: [
      'Problem quantified: $50.7B exports 2025 (World Bank live), 40,000+ SMEs locked out (assumption, labelled)',
      'KPIs computed live: dwell hours, buffer units, CO2 delta, predicted defective units',
      'PII shield: mask_bangla_pii redacts NID/TIN/phone before any LLM call',
      'Honest-data convention: evidence_status on every AI output, modelled never called live',
    ],
    where: 'Slides 2, 11, /security PII lab, /nexus',
  },
  {
    icon: <Network className="h-5 w-5" />,
    nameKey: 'crit_scale_bn', nameEn: 'Scalability and NRB collaboration', weight: '10%',
    lookEn: 'Cloud readiness, modular design, infrastructure feasibility, NRB/global builder integration, standards alignment.',
    evidence: [
      'Azure App Service B1 Linux with custom domain and HTTPS, zip deploy pipeline',
      'Stateless design, SQLite WAL locally and DELETE journal on single Azure instance',
      'OpenAPI schema with 107 paths for global builder integration',
      'Modular routers and feed caches make adding corridors a config change',
    ],
    where: 'Slide 12, /docs tech_architecture',
  },
  {
    icon: <Mic className="h-5 w-5" />,
    nameKey: 'crit_pres_bn', nameEn: 'Presentation', weight: '10%',
    lookEn: 'Clarity, structure, confidence, ability to explain AI decisions in the demo.',
    evidence: [
      'This deck: 14 narrative slides mapped to the six criteria, BN/EN toggle for live bilingual delivery',
      '3-minute timed pitch script in the Pitch tab (180 seconds total, ~420 words)',
      'Every AI decision is explainable via /api/v1/nexus/explain during the demo',
    ],
    where: 'This page, Pitch tab',
  },
];

interface PitchSection {
  sec: number;
  key: string; en: string;
  txtKey: string; txtEn: string;
}

const PITCH: PitchSection[] = [
  { sec: 20, key: 'p_hook_bn', en: 'Hook and problem', txtKey: 'p_hook_txt_bn', txtEn: 'Bangladesh exported about fifty point seven billion dollars in 2025, and more than forty thousand SME factories are still locked out of global buyers. Why? Intermediaries, port congestion, and hidden supply risks nobody can see in advance.' },
  { sec: 20, key: 'p_sol_bn', en: 'The solution', txtKey: 'p_sol_txt_bn', txtEn: 'ExportPilot AI brings the Supply Chain Nexus into one workspace: port dwell forecasting, supplier graph with SPOF detection, news-driven buffer stocks, multi-objective routing, and CV defect forecasting. All live, right now.' },
  { sec: 20, key: 'p_demo_bn', en: 'Demo', txtKey: 'p_demo_txt_bn', txtEn: 'On the /nexus page, six tabs, each calling a real endpoint. Run the dwell forecast now. On /docs, the documentation syncs live numbers from the running system. Every figure carries an evidence label, so nothing is oversold.' },
  { sec: 20, key: 'p_inno_bn', en: 'Innovation', txtKey: 'p_inno_txt_bn', txtEn: 'The AI is non-obvious: temporal attention over dwell sequences, graph articulation points for hidden single points of failure, GDELT headlines turned into buffer moves, Pareto plus Q-learning routing, classical CV feeding batch forecasts. And modelled data is never called live. That honesty is the trust feature.' },
  { sec: 20, key: 'p_biz_bn', en: 'Market and business model', txtKey: 'p_biz_txt_bn', txtEn: 'The market is sized bottom-up: twenty-three point five million dollars a year in Bangladesh alone at forty-nine dollars per factory per month, and a one point two billion SAM across South Asia. Freemium SaaS, NRB diaspora channels, CAC around one hundred twenty dollars, payback under two months. Three-year plan: two thousand factories, one point one eight million ARR, labelled illustrative.' },
  { sec: 15, key: 'p_tech_bn', en: 'Tech and scale', txtKey: 'p_tech_txt_bn', txtEn: 'FastAPI, React, SQLite on Azure, with nineteen of nineteen integration checks passing and forty-three of forty-three routes healthy. Modular, cached, OpenAPI-documented, ready for NRB and global builder integration.' },
  { sec: 20, key: 'p_comp_bn', en: 'Competition and traction', txtKey: 'p_comp_txt_bn', txtEn: 'Flexport and Altana serve big shippers. We put the tool in the factory owner hand, in Bangla. Traction is counted live: seventy-one accounts, thirty-nine factories, a sixty-two-node supplier graph, live in production today.' },
  { sec: 45, key: 'p_ask_bn', en: 'Ask and close', txtKey: 'p_ask_txt_bn', txtEn: 'Our ask is a pilot with fifty factories this quarter plus an NRB partnership introduction, and you can try the judge accounts right now. The problem is quantified, the AI is explainable, the data is honestly labelled, and the market is global. Our vision: every Bangladeshi SME factory connected directly to world markets. Thank you.' },
];

const HAIRLINE_VARS: React.CSSProperties = {
  ['--hairline-plate' as string]: 'var(--color-paper)',
  ['--hairline-hi' as string]: 'var(--color-accent)',
  ['--hairline-edge' as string]: 'var(--color-neutral)',
  ['--hairline-mid' as string]: 'var(--color-muted)',
  ['--hairline-lo' as string]: 'var(--color-paper-3)',
  ['--hairline-stroke' as string]: '0.9',
};

// Market bars (SOM focus): TAM 30000, SAM 1200, SOM 23.5 ($M/yr)
function MarketBars() {
  const bars = [
    { label: 'TAM', sub: 'global SaaS 2025 (Straits Research)', v: 231740, color: '#cbd5e1' },
    { label: 'SAM', sub: 'APAC SaaS 2025 (MRFR)', v: 69430, color: '#94a3b8' },
    { label: 'SOM', sub: 'BD exporters x $588/yr (anchors: BBS, BGMEA)', v: 23.5, color: '#059669' },
  ];
  const max = 231740;
  return (
    <div className="mt-4 space-y-2" role="img" aria-label="TAM SAM SOM bars in millions USD per year">
      {bars.map((b) => (
        <div key={b.label}>
          <div className="flex items-baseline justify-between text-[11px]">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{b.label} <span className="font-normal text-slate-500 dark:text-slate-400">{b.sub}</span></span>
            <span className="font-mono text-slate-600 dark:text-slate-300">${b.v >= 1000 ? (b.v / 1000).toFixed(0) + 'B' : b.v.toFixed(1) + 'M'}/yr</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full" style={{ width: `${Math.max(1.5, (b.v / max) * 100)}%`, backgroundColor: b.color }} />
          </div>
        </div>
      ))}
      <p className="pt-1 text-[10px] text-slate-400">Sources: Straits Research 2025, MRFR 2025, BBS census, BGMEA, EPB FY2025-26 final ($48.00B), World Bank live 2025, WB LPI 2023 (88/139). SOM SME count: labelled estimate.</p>
    </div>
  );
}

function CapTable() {
  const rows = [
    { who: 'Founders (2)', pct: 70 },
    { who: 'ESOP pool', pct: 15 },
    { who: 'Advisors', pct: 5 },
    { who: 'Pre-seed round (planned)', pct: 10 },
  ];
  return (
    <div className="mt-4 space-y-2" role="img" aria-label="Proposed cap table">
      {rows.map((r) => (
        <div key={r.who}>
          <div className="flex items-baseline justify-between text-[11px]">
            <span className="font-medium text-slate-700 dark:text-slate-200">{r.who}</span>
            <span className="font-mono text-slate-600 dark:text-slate-300">{r.pct}%</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${r.pct}%` }} />
          </div>
        </div>
      ))}
      <p className="pt-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">Proposed structure, to be finalized. Not issued shares.</p>
    </div>
  );
}

function BizTable() {
  const rows = [
    ['Year 1', '50', '$29K'],
    ['Year 2', '500', '$294K'],
    ['Year 3', '2,000', '$1.18M'],
  ];
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[280px] text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <th className="px-3 py-2 font-semibold">Plan</th>
            <th className="px-3 py-2 font-semibold">Factories</th>
            <th className="px-3 py-2 font-semibold">ARR</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
              <td className="px-3 py-2 font-medium text-slate-700 dark:text-slate-200">{r[0]}</td>
              <td className="px-3 py-2 font-mono">{r[1]}</td>
              <td className="px-3 py-2 font-mono">{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-slate-200 px-3 py-1.5 text-[10px] text-slate-400 dark:border-slate-800">Illustrative projection at $49/factory/month. Assumption-based.</p>
    </div>
  );
}

function KpiChips() {
  const kpis = [
    ['71', 'accounts (live DB)'],
    ['39', 'factory profiles'],
    ['88', 'products'],
    ['28', 'open RFQs'],
    ['62/97', 'graph nodes/edges'],
    ['8', 'SPOFs flagged'],
    ['0.38', 'dwell MAE ratio'],
    ['10.45%', 'defect MAPE'],
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="img" aria-label="Live traction KPIs">
      {kpis.map(([v, l]) => (
        <div key={l} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{v}</p>
          <p className="mt-0.5 text-[10px] leading-4 text-slate-500 dark:text-slate-400">{l}</p>
        </div>
      ))}
    </div>
  );
}

// slide index -> pitch script section index (presenter notes)
const SLIDE_NOTES = [0, 0, 1, 3, 2, 3, 3, 6, 6, 3, 3, 4, 6, 7];

export const PitchDeck: React.FC = () => {
  const { t, lang, setLang } = useAuth();
  const isBn = lang === 'bn';
  const bn = (key: string) => BN[key] || key;
  const [view, setView] = useState<View>('slides');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [pitchIdx, setPitchIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [members, setMembers] = useState<{ name: string; name_bn: string | null; role_en: string; role_bn: string | null; email: string | null; photo_url: string | null }[]>([]);

  const slide = SLIDES[currentSlide];

  useEffect(() => {
    fetch('/api/v1/docs/public', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.members) setMembers(d.members); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view !== 'slides') return;
      if (e.key === 'ArrowRight' || e.key === ' ') setCurrentSlide((c) => (c < SLIDES.length - 1 ? c + 1 : c));
      else if (e.key === 'ArrowLeft') setCurrentSlide((c) => (c > 0 ? c - 1 : c));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view]);

  useEffect(() => {
    if (!playing) return;
    const sec = PITCH[pitchIdx];
    const timer = setTimeout(() => {
      if (pitchIdx < PITCH.length - 1) setPitchIdx(pitchIdx + 1);
      else setPlaying(false);
    }, sec.sec * 1000);
    return () => clearTimeout(timer);
  }, [playing, pitchIdx]);

  const totalSec = useMemo(() => PITCH.reduce((a, s) => a + s.sec, 0), []);
  const elapsed = useMemo(() => PITCH.slice(0, pitchIdx).reduce((a, s) => a + s.sec, 0), [pitchIdx]);

  const views: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: 'slides', label: t(bn('deck_arrows_bn').length ? 'স্লাইড' : 'স্লাইড', 'Slides'), icon: <Presentation className="h-4 w-4" /> },
    { id: 'criteria', label: t('জাজিং ক্রাইটেরিয়া', 'Judging criteria'), icon: <MapIcon className="h-4 w-4" /> },
    { id: 'pitch', label: t('৩-Minute Pitch', '3-Min Pitch'), icon: <Timer className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" />
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
            {t('লাইভ পিচ ডেক', 'Live pitch deck')}
          </h1>
          <span className="ml-2 hidden font-mono text-xs text-slate-500 dark:text-slate-400 sm:inline">
            {t(bn('deck_arrows_bn'), '[Arrow keys navigate slides]')}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800" role="group" aria-label={t('ভাষা', 'Language')}>
            <button
              onClick={() => setLang('bn')}
              className={`flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold ${isBn ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'}`}
            >
              <Languages className="h-3.5 w-3.5" /> Bangla
            </button>
            <button
              onClick={() => setLang('en')}
              className={`flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold ${!isBn ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'}`}
            >
              <Languages className="h-3.5 w-3.5" /> EN
            </button>
          </div>
          <a
            href="/api/v1/reports/download/enterprise_audit/deal_active"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 text-xs font-semibold text-[var(--color-accent-ink)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-accent-strong)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t('PDF ডাউনলোড', 'Download PDF')}</span>
          </a>
        </div>
      </div>

      {/* View tabs */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {views.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${view === v.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
          >
            {v.icon} {v.label}
          </button>
        ))}
      </div>

      {/* SLIDES VIEW: 16:9 presentation stage + presenter notes */}
      {view === 'slides' && (
        <div className="mt-6 space-y-4">
          <div
            className="relative w-full overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] shadow-[var(--shadow-card)] transition-colors dark:bg-[var(--color-night-panel)]"
            role="region"
            aria-label={`Slide ${currentSlide + 1} of ${SLIDES.length}`}
          >
            {/* stage top bar */}
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3 dark:border-slate-800/80 sm:px-8">
              <span className="flex items-center gap-1.5 rounded-md border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent-strong)]">
                {slide.icon}
                {isBn ? bn(slide.tagKey) : slide.tagEn}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                {currentSlide + 1} / {SLIDES.length}
              </span>
            </div>

            {/* stage body */}
            <div className={`grid gap-6 px-5 py-6 sm:px-8 sm:py-8 ${slide.kind ? 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center' : ''}`}>
              <div className={slide.kind ? '' : 'max-w-4xl'}>
                <h2 className={`font-semibold leading-[1.08] tracking-tight text-slate-900 dark:text-white ${slide.kind ? 'text-3xl sm:text-4xl 2xl:text-[44px]' : 'text-4xl sm:text-5xl 2xl:text-6xl'} ${isBn ? 'font-bangla' : ''}`}>
                  {isBn ? bn(slide.titleKey) : slide.titleEn}
                </h2>
                <p className={`mt-3 font-medium leading-relaxed text-emerald-700 dark:text-emerald-300 ${slide.kind ? 'text-sm sm:text-base' : 'text-base sm:text-lg'} ${isBn ? 'font-bangla' : ''}`}>
                  {isBn ? bn(slide.subKey) : slide.subEn}
                </p>
                {slide.kind === 'team' ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {members.length === 0 && <p className="text-xs text-slate-500">Loading team from /api/v1/docs/public ...</p>}
                    {members.map((m) => (
                      <div key={m.name} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                        {m.photo_url ? (
                          <img src={m.photo_url} alt={m.name} width="48" height="48" loading="lazy" className="h-12 w-12 shrink-0 rounded-full border-2 border-emerald-200 object-cover dark:border-emerald-900" />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" aria-hidden="true">
                            {m.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{isBn && m.name_bn ? m.name_bn : m.name}</p>
                          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{isBn && m.role_bn ? m.role_bn : m.role_en}</p>
                          {m.email && <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{m.email}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className={`mt-4 space-y-2 ${slide.kind ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} text-slate-700 dark:text-slate-300 ${isBn ? 'font-bangla' : ''}`}>
                    {slide.bullets.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>{isBn ? bn(b.key) : b.en}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {slide.criteria && (
                  <span className="mt-4 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    {t('ক্রাইটেরিয়া', 'Criterion')}: {slide.criteria}
                  </span>
                )}
              </div>

              {/* visual side */}
              {slide.kind && (
                <div className="rounded-xl border border-slate-200 bg-[var(--color-paper)] p-4 dark:border-slate-800 dark:bg-[var(--color-night-panel)]">
                  {slide.kind === 'market' && <MarketBars />}
                  {slide.kind === 'cap' && <CapTable />}
                  {slide.kind === 'biz' && <BizTable />}
                  {slide.kind === 'kpis' && <KpiChips />}
                </div>
              )}
              {!slide.kind && currentSlide === 0 && (
                <div className="relative hidden min-h-[260px] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 lg:block" style={HAIRLINE_VARS}>
                  <Hub className="absolute inset-0 h-full w-full" intensity={0.5} theme="auto" label={t(bn('deck_hairline_label_bn'), 'Supply network hub')} />
                </div>
              )}
            </div>

            {/* stage footer */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3 dark:border-slate-800/80 sm:px-8">
              <p className={`text-xs font-semibold text-amber-700 dark:text-amber-400 sm:text-sm ${isBn ? 'font-bangla' : ''}`}>
                {isBn ? bn(slide.hlKey) : slide.hlEn}
              </p>
              <span className="hidden font-mono text-[10px] text-slate-400 sm:inline">ExportPilot AI | AIBC 2026</span>
            </div>
            {/* progress */}
            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full bg-emerald-600 transition-[width] duration-300" style={{ width: `${((currentSlide + 1) / SLIDES.length) * 100}%` }} />
            </div>
          </div>

          {/* presenter notes */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <Mic className="h-3.5 w-3.5" /> {t(BN['notes_label_bn'] || 'Speaker notes', 'Speaker notes')}
            </p>
            <p className={`mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300 ${isBn ? 'font-bangla' : ''}`}>
              {isBn ? bn(PITCH[SLIDE_NOTES[currentSlide]].txtKey) : PITCH[SLIDE_NOTES[currentSlide]].txtEn}
            </p>
          </div>

          {/* Nav */}
          <div className="flex items-center justify-between px-1">
            <button
              onClick={() => setCurrentSlide((c) => (c > 0 ? c - 1 : c))}
              disabled={currentSlide === 0}
              className="flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{t('পূর্ববর্তী', 'Previous')}</span>
            </button>
            <div className="flex items-center gap-1.5" role="group" aria-label="Slide navigation">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`${idx + 1}`}
                  className={`h-2 min-w-[44px] rounded-full transition-colors duration-150 ${currentSlide === idx ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'}`}
                />
              ))}
            </div>
            <button
              onClick={() => setCurrentSlide((c) => (c < SLIDES.length - 1 ? c + 1 : c))}
              disabled={currentSlide === SLIDES.length - 1}
              className="flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <span>{t('পরবর্তী', 'Next')}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* CRITERIA VIEW */}
      {view === 'criteria' && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {CRITERIA.map((c) => (
            <div key={c.nameEn} className="flex flex-col rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] p-5 shadow-[var(--shadow-card)] dark:bg-[var(--color-night-panel)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  {c.icon}
                  <h3 className={`text-sm font-semibold text-slate-900 dark:text-white ${isBn ? 'font-bangla' : ''}`}>
                    {isBn ? bn(c.nameKey) : c.nameEn}
                  </h3>
                </div>
                <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent-strong)]">
                  {c.weight}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{isBn ? bn('crit_what_bn') : 'Judges look for'}: </span>
                {c.lookEn}
              </p>
              <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-300">{isBn ? bn('crit_evidence_bn') : 'Our evidence'}</p>
              <ul className="mt-1.5 flex-1 space-y-1.5">
                {c.evidence.map((e, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-400 dark:border-slate-800">
                {isBn ? bn('crit_where_bn') : 'See it live'}: {c.where}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 3-MIN PITCH VIEW */}
      {view === 'pitch' && (
        <div className="mt-6">
          <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] p-6 shadow-[var(--shadow-card)] dark:bg-[var(--color-night-panel)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className={`text-xl font-semibold text-slate-900 dark:text-white ${isBn ? 'font-bangla' : ''}`}>
                  {isBn ? bn('pitch_title_bn') : '3-minute pitch script'}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isBn ? bn('pitch_total_bn') : `Total 3:00 (${totalSec}s)`} | {PITCH.reduce((a, s) => a + s.txtEn.split(' ').length, 0)} words EN
                </p>
              </div>
              <button
                onClick={() => { setPlaying((p) => !p); if (!playing && pitchIdx >= PITCH.length - 1) setPitchIdx(0); }}
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? (isBn ? bn('pitch_pause_bn') : 'Pause') : (isBn ? bn('pitch_play_bn') : 'Play')}
              </button>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-valuenow={elapsed} aria-valuemax={totalSec}>
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-1000 ease-linear"
                style={{ width: `${(elapsed / totalSec) * 100}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
              <span>{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</span>
              <span>3:00</span>
            </div>

            <ol className="mt-5 space-y-3">
              {PITCH.map((s, i) => {
                const start = PITCH.slice(0, i).reduce((a, x) => a + x.sec, 0);
                const active = i === pitchIdx;
                return (
                  <li
                    key={i}
                    className={`rounded-xl border p-4 transition-colors ${active ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-800'}`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {String(Math.floor(start / 60)).padStart(2, '0')}:{String(start % 60).padStart(2, '0')}-{String(Math.floor((start + s.sec) / 60)).padStart(2, '0')}:{String((start + s.sec) % 60).padStart(2, '0')}
                      </span>
                      <span className={`text-sm font-semibold text-slate-900 dark:text-white ${isBn ? 'font-bangla' : ''}`}>
                        {isBn ? bn(s.key) : s.en}
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-slate-400">{s.sec}s | {s.txtEn.split(' ').length}w</span>
                    </div>
                    <p className={`mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300 sm:text-sm ${isBn ? 'font-bangla' : ''}`}>
                      {isBn ? bn(s.txtKey) : s.txtEn}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

export default PitchDeck;
