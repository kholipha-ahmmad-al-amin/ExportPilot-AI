import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type Lang = 'bn' | 'en';

interface TnaStep { id: string; name_bn: string; name_en: string; due: string; state: string }
interface Paper { id: string; name_bn: string; name_en: string; ready: boolean }
interface Order {
  id: string;
  style: string;
  buyer: string;
  destination: string;
  qty: number;
  hs_code: string;
  image: string;
  ship_date: string;
  costing: Record<string, number>;
  tna: TnaStep[];
  papers: Paper[];
  incentive_id: string;
}
interface Sheet {
  evidence_status: string;
  formula_bn: string;
  formula_en: string;
  fabric_kg: number;
  lines: Record<string, number>;
  subtotal_usd: number;
  commission_usd: number;
  profit_usd: number;
  fob_usd: number;
  qty: number;
  shipment_usd: number;
  shipment_bdt: number;
  desk_usd_bdt: number;
  rate_note_bn: string;
  rate_note_en: string;
}
interface Program { id: string; label_bn: string; label_en: string; rate_pct: number }
interface Incentive {
  evidence_status: string;
  source: string;
  window: string;
  note_bn: string;
  note_en: string;
  assistance_usd: number;
  program: Program;
  audit_required: boolean;
}
interface Desk {
  note_bn: string;
  note_en: string;
  orders: Order[];
  sheets: { order_id: string; sheet: Sheet; incentive: Incentive }[];
  samples: { id: string; order_id: string; kind_bn: string; kind_en: string; status_bn: string; status_en: string; courier: string; image: string }[];
  realization: { id: string; style: string; invoice_usd: number; bank_rate: number | null; proceeds_bdt: number | null; assistance_usd: number; state_bn: string; state_en: string; evidence_status: string; rate_note_en: string }[];
  morning: { bn: string; en: string }[];
  incentive_programs: Program[];
  incentive_source: { source: string; window: string; note_bn: string; note_en: string };
}

const TABS = [
  ['costing', 'কস্টিং', 'Costing'],
  ['tna', 'সময়সূচি', 'Schedule'],
  ['papers', 'কাগজ', 'Papers'],
  ['incentive', 'নগদ সহায়তা', 'Cash assistance'],
  ['samples', 'নমুনা', 'Samples'],
  ['money', 'টাকা আসা', 'Money in'],
  ['check', 'ক্রেতা দেখা', 'Check a buyer'],
] as const;

const COST_FIELDS: { key: string; bn: string; en: string }[] = [
  { key: 'consumption_g', bn: 'কনজাম্পশন (গ্রাম)', en: 'Consumption (grams)' },
  { key: 'wastage_pct', bn: 'ওয়েস্টেজ %', en: 'Wastage %' },
  { key: 'fabric_usd_per_kg', bn: 'কাপড়, ডলার/কেজি', en: 'Fabric, USD per kg' },
  { key: 'cm_usd', bn: 'সিএম', en: 'CM' },
  { key: 'trim_usd', bn: 'ট্রিম', en: 'Trim' },
  { key: 'print_usd', bn: 'প্রিন্ট', en: 'Print' },
  { key: 'wash_usd', bn: 'ওয়াশ', en: 'Wash' },
  { key: 'test_usd', bn: 'টেস্ট', en: 'Test' },
  { key: 'commercial_usd', bn: 'কমার্শিয়াল', en: 'Commercial' },
  { key: 'commission_pct', bn: 'কমিশন %', en: 'Commission %' },
  { key: 'profit_pct', bn: 'প্রফিট %', en: 'Profit %' },
];

function money(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-';
  return value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export const FloorDesk: React.FC = () => {
  const { t, lang, user } = useAuth();
  const ui: Lang = lang === 'bn' ? 'bn' : 'en';
  const [desk, setDesk] = useState<Desk | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('costing');
  const [orderId, setOrderId] = useState('POLO-1842');
  const [form, setForm] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [claim, setClaim] = useState<Incentive | null>(null);
  const [programId, setProgramId] = useState('rmg_sme');
  const [company, setCompany] = useState('Northline GmbH');
  const [note, setNote] = useState('');
  const [screen, setScreen] = useState<Record<string, unknown> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/v1/floor/desk', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) throw new Error('desk');
        return res.json();
      })
      .then((data: Desk) => {
        setDesk(data);
        const first = data.orders[0];
        if (first) {
          setOrderId(first.id);
          setForm({ ...first.costing, qty: first.qty });
          setProgramId(first.incentive_id);
          const packed = data.sheets.find((row) => row.order_id === first.id);
          if (packed) {
            setSheet(packed.sheet);
            setClaim(packed.incentive);
          }
        }
      })
      .catch(() => setError(t('ডেস্ক লোড হয়নি। আবার ঢুকুন।', 'The desk did not load. Sign in again.')));
  }, [t]);

  const order = useMemo(() => desk?.orders.find((row) => row.id === orderId) || null, [desk, orderId]);

  const pickOrder = (id: string) => {
    const next = desk?.orders.find((row) => row.id === id);
    if (!next || !desk) return;
    setOrderId(id);
    setForm({ ...next.costing, qty: next.qty });
    setProgramId(next.incentive_id);
    const packed = desk.sheets.find((row) => row.order_id === id);
    setSheet(packed?.sheet || null);
    setClaim(packed?.incentive || null);
  };

  const recalculate = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/floor/costing', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('cost');
      const next = await res.json() as Sheet;
      setSheet(next);
    } catch {
      setError(t('কস্টিং হিসাব হয়নি।', 'The costing did not calculate.'));
    } finally {
      setBusy(false);
    }
  };

  const runCheck = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/floor/buyer-check', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company, note }),
      });
      if (!res.ok) throw new Error('check');
      setScreen(await res.json());
    } catch {
      setError(t('যাচাই চলেনি।', 'The screen did not run.'));
    } finally {
      setBusy(false);
    }
  };

  if (error && !desk) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-3">
        <p role="alert" className="text-sm text-slate-600 dark:text-slate-300 font-bangla">{error}</p>
        <Link to="/ecosystem" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেমে যান', 'Go to ecosystem')}</Link>
      </div>
    );
  }
  if (desk && desk.orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-3">
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300 font-bangla">
          {t('এখনো কোনো নমুনা অর্ডার নেই। ইকোসিস্টেমে পণ্য ও গ্রুপ চালান দেখুন।', 'No sample orders yet. Browse listings and group shipments in the ecosystem.')}
        </p>
        <Link to="/ecosystem" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেমে যান', 'Go to ecosystem')}</Link>
      </div>
    );
  }
  if (!desk || !order) {
    return <p role="status" className="max-w-3xl mx-auto px-4 py-10 text-sm text-slate-500 font-bangla">{t('ডেস্ক খুলছে।', 'Opening the desk.')}</p>;
  }

  const programs = desk.incentive_programs;
  const activeProgram = programs.find((item) => item.id === programId) || programs[0];
  const assistance = sheet && activeProgram ? Math.round(sheet.shipment_usd * activeProgram.rate_pct) / 100 : 0;

  return (
    <div className="shell-page py-6 space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white font-bangla">{t('নমুনা অর্ডার', 'Sample orders')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla max-w-2xl">{ui === 'bn' ? desk.note_bn : desk.note_en}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla max-w-2xl">
            {t(
              'এগুলো নমুনা অর্ডার। ক্যাটালগে ৮৬টি খাত ও নিশ আছে, তাজা সবজি, পাট ও আনারসের পাতার আঁশসহ। কস্টিংয়ের কমিশন ঘরটি অর্ডারের হিসাব, প্ল্যাটফর্মের প্রস্তাবিত মাসে ১,০০০ টাকা ও সফল চালানে ১ শতাংশ মডেল নয়।',
              'These are sample orders. The catalog covers 86 sectors and niches, including fresh vegetables, jute and pineapple leaf fiber. The commission field in costing belongs to the order calculation. It is not the proposed platform model of 1,000 BDT per month plus 1 percent on a successful shipment.'
            )}
          </p>
          {(user?.role === 'producer' || user?.role === 'new_exporter' || user?.role === 'licensed_exporter') && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla max-w-2xl">
              {t('আপনার পণ্য, গ্রুপ চালান ও লাইসেন্সের ধাপ ইকোসিস্টেমে আছে।', 'Your listings, group shipments, and license steps live in the ecosystem.')}
            </p>
          )}
          <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
            <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম ও ক্যাটালগ', 'Ecosystem and catalog')}</Link>
            <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
            <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
          </nav>
        </div>
        <aside className="card p-4 space-y-2 bg-slate-950 text-slate-100">
          <p className="text-xs font-medium text-emerald-300">{t('সকালের তিন লাইন', 'Morning note')}</p>
          <p className="text-[10px] text-slate-400">{t('এটা ডেস্কের নমুনা নোট। এখান থেকে কিছু পাঠানো হয় না।', 'A sample note on this desk. Nothing is sent from here.')}</p>
          {desk.morning.length === 0 && (
            <p className="text-xs text-slate-400 font-bangla">{t('আজকের নোট এখনো নেই।', 'No morning note yet.')}</p>
          )}
          <ul className="space-y-2 text-sm">
            {desk.morning.map((line) => (
              <li key={line.en} className="border-t border-slate-800 pt-2">{ui === 'bn' ? line.bn : line.en}</li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {desk.orders.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === orderId}
            onClick={() => pickOrder(item.id)}
            className={`card min-w-[220px] p-3 text-start ${item.id === orderId ? 'ring-2 ring-emerald-600' : ''}`}
          >
            <img src={item.image} alt={item.style} className="h-24 w-full rounded-lg object-cover" />
            <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{item.style}</div>
            <div className="text-xs text-slate-500">{t('নমুনা অর্ডার', 'Sample order')} {item.id}</div>
            <div className="text-xs text-slate-500">{item.buyer}, {item.destination}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map(([id, bn, en]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border ${tab === id ? 'bg-emerald-700 text-white border-emerald-700' : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
          >
            {t(bn, en)}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-rose-700 dark:text-rose-300 font-bangla">{error}</p>}

      {tab === 'costing' && (
        <section className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold font-bangla text-slate-900 dark:text-white">{t('স্টাইল কস্টিং', 'Style costing')}</h2>
              <span className="text-[10px] font-mono text-slate-500">{sheet?.evidence_status}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {COST_FIELDS.map((field) => (
                <label key={field.key} className="text-xs text-slate-600 dark:text-slate-300 font-bangla">
                  {t(field.bn, field.en)}
                  <input
                    className="field mt-1"
                    type="number"
                    min={0}
                    step="0.01"
                    value={form[field.key] ?? 0}
                    onChange={(event) => setForm((prev) => ({ ...prev, [field.key]: Number(event.target.value) }))}
                  />
                </label>
              ))}
              <label className="text-xs text-slate-600 dark:text-slate-300 font-bangla">
                {t('পরিমাণ (পিস)', 'Quantity (pieces)')}
                <input className="field mt-1" type="number" min={1} value={form.qty ?? order.qty} onChange={(event) => setForm((prev) => ({ ...prev, qty: Number(event.target.value) }))} />
              </label>
            </div>
            <button type="button" className="btn-primary" onClick={recalculate} disabled={busy}>{t('হিসাব করুন', 'Calculate')}</button>
            <p className="text-xs text-slate-500 font-bangla">{sheet ? (ui === 'bn' ? sheet.formula_bn : sheet.formula_en) : ''}</p>
          </div>
          {sheet && (
            <div className="card p-4 space-y-2">
              <img src={order.image} alt={order.style} className="h-36 w-full rounded-lg object-cover" />
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-slate-500">{t('কাপড় কেজি', 'Fabric kg')}</dt><dd className="font-mono text-end">{sheet.fabric_kg}</dd>
                <dt className="text-slate-500">{t('সাবটোটাল', 'Subtotal')}</dt><dd className="font-mono text-end">${money(sheet.subtotal_usd, 4)}</dd>
                <dt className="text-slate-500">{t('কমিশন', 'Commission')}</dt><dd className="font-mono text-end">${money(sheet.commission_usd, 4)}</dd>
                <dt className="text-slate-500">{t('প্রফিট', 'Profit')}</dt><dd className="font-mono text-end">${money(sheet.profit_usd, 4)}</dd>
                <dt className="text-slate-500">FOB</dt><dd className="font-mono text-end font-semibold">${money(sheet.fob_usd, 4)}</dd>
                <dt className="text-slate-500">{t('চালান', 'Shipment')}</dt><dd className="font-mono text-end">${money(sheet.shipment_usd)}</dd>
                <dt className="text-slate-500">{t('টাকায়', 'In taka')}</dt><dd className="font-mono text-end">{money(sheet.shipment_bdt, 0)}</dd>
              </dl>
              <p className="text-[11px] text-amber-800 dark:text-amber-200 font-bangla">{ui === 'bn' ? sheet.rate_note_bn : sheet.rate_note_en}</p>
            </div>
          )}
        </section>
      )}

      {tab === 'tna' && (
        <section className="card p-4">
          <h2 className="font-semibold font-bangla mb-3">{order.id} {t('সময়রেখা', 'timeline')}</h2>
          {order.tna.length === 0 && <p className="text-sm text-slate-500 font-bangla">{t('এই অর্ডারের সময়সূচি এখনো নেই।', 'No schedule for this order yet.')}</p>}
          <ol className="space-y-2">
            {order.tna.map((step) => (
              <li key={step.id} className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 py-2 text-sm">
                <span className="font-bangla">{ui === 'bn' ? step.name_bn : step.name_en}</span>
                <span className="font-mono text-xs text-slate-500">{step.due}</span>
                <span className={`badge ${step.state === 'done' ? 'badge-em' : step.state === 'late' ? 'badge-rose' : 'badge-blue'}`}>{step.state}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {tab === 'papers' && (
        <section className="card p-4 space-y-2">
          <h2 className="font-semibold font-bangla">{t('শিপমেন্টের কাগজ', 'Shipment papers')}</h2>
          <p className="text-xs text-slate-500 font-bangla">{t('সিঅ্যান্ডএফকে দেওয়ার আগে যা বাকি।', 'What is still open before the C&F agent is called.')}</p>
          {order.papers.length === 0 && <p className="text-sm text-slate-500 font-bangla">{t('কাগজের তালিকা এখনো নেই।', 'No papers list yet.')}</p>}
          <ul className="space-y-2">
            {order.papers.map((paper) => (
              <li key={paper.id} className="flex items-center justify-between text-sm border-b border-slate-200 dark:border-slate-800 py-2">
                <span className="font-bangla">{ui === 'bn' ? paper.name_bn : paper.name_en}</span>
                <span className={`badge ${paper.ready ? 'badge-em' : 'badge-rose'}`}>{paper.ready ? t('আছে', 'Ready') : t('বাকি', 'Missing')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'incentive' && (
        <section className="card p-4 space-y-3">
          <h2 className="font-semibold font-bangla">{t('নগদ সহায়তার হিসাব', 'Cash assistance')}</h2>
          <p className="text-xs text-slate-500">{desk.incentive_source.source}. {desk.incentive_source.window}</p>
          <label className="block text-xs font-bangla text-slate-600 dark:text-slate-300">
            {t('খাত', 'Program')}
            <select className="field mt-1" value={programId} onChange={(event) => setProgramId(event.target.value)}>
              {programs.map((item) => (
                <option key={item.id} value={item.id}>{ui === 'bn' ? item.label_bn : item.label_en} ({item.rate_pct}%)</option>
              ))}
            </select>
          </label>
          <p className="text-2xl font-semibold font-mono">${money(assistance)}</p>
          <p className="text-xs text-amber-800 dark:text-amber-200 font-bangla">{ui === 'bn' ? desk.incentive_source.note_bn : desk.incentive_source.note_en}</p>
          {claim && <p className="text-[10px] font-mono text-slate-500">{claim.evidence_status}. {t('অডিট লাগবে।', 'An external audit is required.')}</p>}
        </section>
      )}

      {tab === 'samples' && (
        <section className="grid gap-3 sm:grid-cols-2">
          {desk.samples.filter((item) => item.order_id === order.id).length === 0 && (
            <p className="card p-6 text-sm text-slate-500 font-bangla">{t('এই অর্ডারের নমুনা এখনো নেই।', 'No samples for this order yet.')}</p>
          )}
          {desk.samples.filter((item) => item.order_id === order.id).map((item) => (
            <article key={item.id} className="card overflow-hidden">
              <img src={item.image} alt={ui === 'bn' ? item.kind_bn : item.kind_en} className="h-32 w-full object-cover" />
              <div className="p-3 space-y-1 text-sm">
                <div className="font-semibold">{item.order_id}</div>
                <div className="font-bangla">{ui === 'bn' ? item.kind_bn : item.kind_en}</div>
                <div className="text-slate-500 font-bangla">{ui === 'bn' ? item.status_bn : item.status_en}</div>
                <div className="font-mono text-xs">{item.courier || t('কুরিয়ার এখনো নেই', 'No courier yet')}</div>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'money' && (
        <section className="card overflow-x-auto">
          {desk.realization.length === 0 && (
            <p className="p-6 text-sm text-slate-500 font-bangla">{t('টাকা আসার কোনো রেকর্ড এখনো নেই।', 'No money-in records yet.')}</p>
          )}
          <table className="data-table min-w-[640px]">
            <caption className="sr-only">{t('নমুনা চালানের টাকা আসার হিসাব', 'Sample shipment money-in records')}</caption>
            <thead>
              <tr>
                <th>{t('চালান', 'Shipment')}</th>
                <th>{t('ইনভয়েস', 'Invoice')}</th>
                <th>{t('ব্যাংক রেট', 'Bank rate')}</th>
                <th>{t('টাকা', 'Taka')}</th>
                <th>{t('সহায়তা', 'Assistance')}</th>
                <th>{t('অবস্থা', 'State')}</th>
              </tr>
            </thead>
            <tbody>
              {desk.realization.map((row) => (
                <tr key={row.id}>
                  <td><div className="font-semibold">{row.id}</div><div className="text-xs text-slate-500">{row.style}</div></td>
                  <td className="font-mono">${money(row.invoice_usd)}</td>
                  <td className="font-mono">{row.bank_rate ?? '-'}</td>
                  <td className="font-mono">{row.proceeds_bdt === null ? '-' : money(row.proceeds_bdt, 0)}</td>
                  <td className="font-mono">${money(row.assistance_usd)}</td>
                  <td className="text-xs font-bangla">{ui === 'bn' ? row.state_bn : row.state_en}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="p-3 text-[11px] text-slate-500">{desk.realization[0]?.rate_note_en} {desk.realization[0]?.evidence_status}</p>
        </section>
      )}

      {tab === 'check' && (
        <section className="card p-4 space-y-3 max-w-2xl">
          <h2 className="font-semibold font-bangla">{t('চিঠিতে লাল নিশান', 'Red flags in a letter')}</h2>
          <label className="block text-xs font-bangla">
            {t('কোম্পানির নাম', 'Company name')}
            <input className="field mt-1" value={company} onChange={(event) => setCompany(event.target.value)} />
          </label>
          <label className="block text-xs font-bangla">
            {t('তাদের বার্তা', 'Their message')}
            <textarea className="field mt-1 min-h-28" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t('যেমন registration fee চাইলে এখানে বসান', 'Paste a note, for example one that asks for a registration fee')} />
          </label>
          <button type="button" className="btn-primary" onClick={runCheck} disabled={busy}>{t('দেখুন', 'Screen')}</button>
          {screen && (
            <div className="text-sm space-y-2 font-bangla">
              <p>{t('ডিরেক্টরিতে আছে', 'In the illustrative directory')}: {String(screen.in_illustrative_directory)}</p>
              <p>{t('নিশান', 'Flags')}: {Array.isArray(screen.red_flags) && screen.red_flags.length ? (screen.red_flags as string[]).join(', ') : t('কোনো নিশান নেই', 'No flag phrases')}</p>
              <p className="text-xs text-slate-500">{ui === 'bn' ? String(screen.note_bn || '') : String(screen.note_en || '')}</p>
              <p className="text-[10px] font-mono text-slate-500">{String(screen.evidence_status || '')}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
