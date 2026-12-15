import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function sampleMark(raw: string): string {
  if (!raw) return 'Illustrative sample';
  if (raw.includes('_') || raw === raw.toUpperCase()) return 'Illustrative sample';
  return raw;
}

interface Lead {
  buyer_id: string;
  company_name: string;
  country: string;
  city: string;
  segment: string;
  image: string;
  score: number;
  sentiment: { label: string; score: number; evidence_status: string };
  ticket: string;
  milestone: { kind: string; detail: string; source: string } | null;
  action_bn: string;
  action_en: string;
  evidence_status: string;
}
interface CampaignSide {
  label_bn: string;
  label_en: string;
  spend_usd: number;
  leads: number;
  won: number;
  cac_usd: number;
  conversion_pct: number;
}
interface Board {
  leads: Lead[];
  campaign: {
    evidence_status: string;
    note_bn: string;
    note_en: string;
    before: CampaignSide;
    after: CampaignSide;
    cac_delta_usd: number;
    conversion_delta_pct: number;
  };
  sources: { id: string; purpose: string; configured: boolean; evidence_status: string; note_en: string }[];
  keywords: { market: string; term: string; interest: number; evidence_status: string }[];
  images: string[];
  note_bn: string;
  note_en: string;
}

const TABS = [
  ['scores', 'কাকে লিখব', 'Who to write'],
  ['outreach', 'চিঠি', 'The letter'],
  ['offers', 'অফার', 'The offer'],
  ['content', 'পাঁচ বাজার', 'Five markets'],
  ['copy', 'পাতার লেখা', 'Page text'],
  ['sources', 'উৎস', 'Sources'],
] as const;

async function postJson(path: string, body: unknown) {
  const res = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(path);
  return res.json();
}

export const GrowthDesk: React.FC = () => {
  const { t, lang, user } = useAuth();
  const bn = lang === 'bn';
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('scores');
  const [leadId, setLeadId] = useState('');
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);
  const [offer, setOffer] = useState<Record<string, unknown> | null>(null);
  const [content, setContent] = useState<Record<string, unknown> | null>(null);
  const [copy, setCopy] = useState<Record<string, unknown> | null>(null);
  const [product, setProduct] = useState('Charcoal pique polo');
  const [hs, setHs] = useState('6109.10');
  const [fob, setFob] = useState(4.8);
  const [industry, setIndustry] = useState('rmg');
  const [referral, setReferral] = useState('whatsapp');
  const [useModel, setUseModel] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/v1/growth/board', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) throw new Error('board');
        return res.json();
      })
      .then((data: Board) => {
        setBoard(data);
        if (data.leads[0]) setLeadId(data.leads[0].buyer_id);
      })
      .catch(() => setError(t('গ্রোথ ডেস্ক লোড হয়নি।', 'The growth desk did not load.')));
  }, [t]);

  const selected = board?.leads.find((row) => row.buyer_id === leadId) || board?.leads[0];

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch {
      setError(t('এই ধাপ সম্পন্ন হয়নি।', 'That step did not finish.'));
    } finally {
      setBusy(false);
    }
  };

  if (!board) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-3">
        <p role={error ? 'alert' : 'status'} className="text-sm font-bangla text-slate-600 dark:text-slate-300">{error || t('গ্রোথ ডেস্ক খুলছে।', 'Opening the growth desk.')}</p>
        {error && <Link to="/ecosystem" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেমে যান', 'Go to ecosystem')}</Link>}
      </div>
    );
  }

  const campaign = board.campaign;

  return (
    <div className="shell-page py-6 space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white font-bangla">{t('ক্রেতাকে চিঠি', 'Letters to buyers')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla max-w-2xl">{bn ? board.note_bn : board.note_en}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla max-w-2xl">
            {t(
              'ক্রেতার তালিকা ও খরচের তুলনা নমুনা। ডেমো অ্যাকাউন্টে ডেমো লেবেল থাকে। ক্যাটালগে ৮৬টি খাত ও নিশ আছে, তাজা সবজিসহ। প্রস্তাবিত মডেল মাসে ১,০০০ টাকা, সফল চালানে ১ শতাংশ। চিঠি এখান থেকে পাঠানো হয় না।',
              'Buyer lists and cost comparisons here are samples. Demo accounts are labelled. The catalog covers 86 sectors and niches, including fresh vegetables. Proposed model: 1,000 BDT per month plus 1 percent on a successful shipment. Letters are not sent from here.'
            )}
          </p>
          {(user?.role === 'producer' || user?.role === 'new_exporter') && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla max-w-2xl">
              {t('ক্রেতার কাছে যাওয়ার আগে ইকোসিস্টেমে লাইসেন্সপ্রাপ্ত রপ্তানিকারক বা গ্রুপ চালান দেখুন।', 'Before approaching buyers, check licensed exporters and group shipments in the ecosystem.')}
            </p>
          )}
          <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
            <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম ও ক্যাটালগ', 'Ecosystem and catalog')}</Link>
            <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
            <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
            <Link to="/pitch-deck" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('পিচ ডেক', 'Pitch deck')}</Link>
          </nav>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <article className="card p-3">
            <p className="text-[11px] text-slate-500">{bn ? campaign.before.label_bn : campaign.before.label_en}</p>
            <p className="text-xl font-semibold font-mono">${campaign.before.cac_usd}</p>
            <p className="text-xs text-slate-500">{t('একজন ক্রেতা পেতে খরচ', 'Cost per buyer')}, {campaign.before.conversion_pct}% {t('সাড়া', 'replies')}</p>
          </article>
          <article className="card p-3">
            <p className="text-[11px] text-slate-500">{bn ? campaign.after.label_bn : campaign.after.label_en}</p>
            <p className="text-xl font-semibold font-mono">${campaign.after.cac_usd}</p>
            <p className="text-xs text-slate-500">{t('একজন ক্রেতা পেতে খরচ', 'Cost per buyer')}, {campaign.after.conversion_pct}% {t('সাড়া', 'replies')}</p>
          </article>
          <p className="col-span-2 text-[11px] text-amber-800 dark:text-amber-200 font-bangla">
            {bn ? campaign.note_bn : campaign.note_en} {t('নমুনা তুলনা।', 'Illustrative comparison.')} {t('অর্জন খরচের পার্থক্য', 'Acquisition-cost change')} {Number(campaign.cac_delta_usd).toFixed(2)}. {t('রূপান্তরের পার্থক্য', 'Conversion change')} {Number(campaign.conversion_delta_pct).toFixed(2)}.
          </p>
        </div>
      </div>

      {board.images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {board.images.map((src, index) => (
            <img key={src} src={src} alt={t(`নমুনা পণ্যের ছবি ${index + 1}`, `Sample product photo ${index + 1}`)} className="h-20 w-32 shrink-0 rounded-lg object-cover" />
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {TABS.map(([id, labelBn, labelEn]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border ${tab === id ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'border-slate-300 dark:border-slate-700'}`}
          >
            {t(labelBn, labelEn)}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-rose-700 font-bangla">{error}</p>}

      {tab === 'scores' && (
        <div className="grid gap-3 lg:grid-cols-[1fr_0.8fr]">
          <div className="card overflow-x-auto">
            {board.leads.length === 0 && (
              <p className="p-6 text-sm text-slate-500 font-bangla">{t('নমুনা ক্রেতার তালিকা এখনো নেই। ইকোসিস্টেমে ক্যাটালগ দেখুন।', 'No sample buyer list yet. Browse the catalog in the ecosystem.')}</p>
            )}
            <table className="data-table min-w-[560px]">
              <caption className="sr-only">{t('নমুনা ক্রেতা ও পরের কাজ', 'Sample buyers and next steps')}</caption>
              <thead>
                <tr>
                  <th>{t('ক্রেতা', 'Buyer')}</th>
                  <th>{t('স্কোর', 'Score')}</th>
                  <th>{t('ভাব', 'Tone')}</th>
                  <th>{t('পরের কাজ', 'Next step')}</th>
                </tr>
              </thead>
              <tbody>
                {board.leads.map((lead) => (
                  <tr key={lead.buyer_id} onClick={() => setLeadId(lead.buyer_id)} className={lead.buyer_id === selected?.buyer_id ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}>
                    <td>
                      <button type="button" aria-pressed={lead.buyer_id === selected?.buyer_id} onClick={() => setLeadId(lead.buyer_id)} className="font-semibold text-start hover:underline">
                        {lead.company_name}
                      </button>
                      <div className="text-xs text-slate-500">{lead.city}, {lead.country}</div>
                    </td>
                    <td className="font-mono">{lead.score}</td>
                    <td className="text-xs">{lead.sentiment.label}</td>
                    <td className="text-xs font-bangla">{bn ? lead.action_bn : lead.action_en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected && (
            <aside className="card p-4 space-y-2 text-sm">
              <img src={selected.image} alt={selected.company_name} className="h-32 w-full rounded-lg object-cover" />
              <h2 className="font-semibold">{selected.company_name}</h2>
              <p className="text-slate-500">{selected.segment}</p>
              {selected.milestone && <p>{selected.milestone.detail}</p>}
              <p className="text-slate-600 dark:text-slate-300">{selected.ticket}</p>
              <p className="text-[10px] text-slate-500">{sampleMark(selected.evidence_status)}</p>
              <button type="button" className="btn-primary" onClick={() => { setTab('outreach'); }}>{t('চিঠির খসড়া', 'Draft the letter')}</button>
            </aside>
          )}
        </div>
      )}

      {tab === 'outreach' && (
        <section className="card p-4 space-y-3 max-w-3xl">
          <h2 className="font-semibold font-bangla">{t('মাইলস্টোন থেকে খসড়া চিঠি', 'Draft from a milestone')}</h2>
          <p className="text-xs text-slate-500 font-bangla">{t('লিংকডইন স্ক্র্যাপ করা হয় না। চিঠি পাঠানো হয় না।', 'LinkedIn is not scraped. The letter is not sent.')}</p>
          <label className="block text-xs font-bangla">
            {t('ক্রেতা', 'Buyer')}
            <select className="field mt-1" value={leadId} onChange={(event) => setLeadId(event.target.value)}>
              {board.leads.map((lead) => <option key={lead.buyer_id} value={lead.buyer_id}>{lead.company_name}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs font-bangla">
            <input type="checkbox" checked={useModel} onChange={(event) => setUseModel(event.target.checked)} />
            {t('সংযুক্ত মডেল দিয়ে আবার লিখুন', 'Rewrite with the connected model')}
          </label>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => run(async () => setDraft(await postJson('/api/v1/growth/outreach', { buyer_id: leadId, use_model: useModel })))}>{t('খসড়া তৈরি', 'Build the draft')}</button>
          {draft && (
            <div className="space-y-2 text-sm">
              <p className="font-semibold">{String(draft.subject || '')}</p>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 dark:text-slate-200">{String(draft.body || '')}</pre>
              <p className="text-[10px] text-slate-500">{sampleMark(String(draft.evidence_status || ''))}. {bn ? String(draft.note_bn || '') : String(draft.note_en || '')}</p>
            </div>
          )}
        </section>
      )}

      {tab === 'offers' && (
        <section className="card p-4 space-y-3 max-w-3xl">
          <h2 className="font-semibold font-bangla">{t('কোন অফার আগে দেবে', 'Which offer to try first')}</h2>
          <p className="text-xs text-slate-500 font-bangla">{t('টমসন স্যাম্পলিং। জেতা বা হারা বসালে পরের ড্র বদলায়।', 'Thompson sampling. Marking a win or a loss changes the next draw.')}</p>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => run(async () => setOffer(await postJson('/api/v1/growth/offers', { buyer_id: leadId })))}>{t('অফার বাছুন', 'Draw an offer')}</button>
          {offer && (
            <div className="space-y-2 text-sm">
              <p className="font-semibold font-bangla">{bn ? String((offer.arm as { label_bn?: string })?.label_bn || '') : String((offer.arm as { label_en?: string })?.label_en || '')}</p>
              <p className="font-mono text-xs">alpha {String(offer.alpha)} beta {String(offer.beta)} draw {String(offer.posterior_draw)}</p>
              <div className="flex gap-2">
                <button type="button" className="btn-ghost" disabled={busy} onClick={() => run(async () => { await postJson('/api/v1/growth/offers/outcome', { arm_id: String((offer.arm as { id?: string })?.id || ''), won: true }); setOffer(await postJson('/api/v1/growth/offers', { buyer_id: leadId })); })}>{t('জেতা বসান', 'Mark a win')}</button>
                <button type="button" className="btn-ghost" disabled={busy} onClick={() => run(async () => { await postJson('/api/v1/growth/offers/outcome', { arm_id: String((offer.arm as { id?: string })?.id || ''), won: false }); setOffer(await postJson('/api/v1/growth/offers', { buyer_id: leadId })); })}>{t('হারা বসান', 'Mark a loss')}</button>
              </div>
              <p className="text-[11px] text-slate-500 font-bangla">{bn ? String(offer.note_bn || '') : String(offer.note_en || '')}</p>
            </div>
          )}
        </section>
      )}

      {tab === 'content' && (
        <section className="card p-4 space-y-3">
          <h2 className="font-semibold font-bangla">{t('এক পণ্য, পাঁচ বাজার', 'One product, five markets')}</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <label className="text-xs font-bangla">{t('পণ্য', 'Product')}<input className="field mt-1" value={product} onChange={(event) => setProduct(event.target.value)} /></label>
            <label className="text-xs font-bangla">HS<input className="field mt-1" value={hs} onChange={(event) => setHs(event.target.value)} /></label>
            <label className="text-xs font-bangla">FOB<input className="field mt-1" type="number" step="0.1" value={fob} onChange={(event) => setFob(Number(event.target.value))} /></label>
          </div>
          <label className="flex items-center gap-2 text-xs font-bangla">
            <input type="checkbox" checked={useModel} onChange={(event) => setUseModel(event.target.checked)} />
            {t('সংযুক্ত মডেল দিয়ে আবার লিখুন', 'Rewrite with the connected model')}
          </label>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => run(async () => setContent(await postJson('/api/v1/growth/content', { product_name: product, hs_code: hs, fob_usd: fob, use_model: useModel })))}>{t('কপি তৈরি', 'Build the copy')}</button>
          {Array.isArray(content?.markets) && (
            <div className="grid md:grid-cols-2 gap-3">
              {(content.markets as { market: string; blog_en: string; social_en: string; ad_en: string }[]).map((item) => (
                <article key={item.market} className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm space-y-1">
                  <h3 className="font-semibold">{item.market}</h3>
                  <p>{item.blog_en}</p>
                  <p className="text-slate-500">{item.social_en}</p>
                  <p className="text-xs font-mono">{item.ad_en}</p>
                </article>
              ))}
            </div>
          )}
          {Array.isArray(content?.keyword_demand) && (
            <ul className="text-xs font-mono text-slate-500 space-y-1">
              {(content.keyword_demand as { market: string; term: string; interest: number; evidence_status: string }[]).map((row) => (
                <li key={row.term}>{row.market}: {row.term} {row.interest} ({sampleMark(row.evidence_status)})</li>
              ))}
            </ul>
          )}
          {typeof content?.model_rewrite === 'string' && content.model_rewrite && (
            <pre className="whitespace-pre-wrap text-sm">{content.model_rewrite}</pre>
          )}
        </section>
      )}

      {tab === 'copy' && (
        <section className="card p-4 space-y-3 max-w-3xl">
          <h2 className="font-semibold font-bangla">{t('কে এসেছে, সেই অনুযায়ী লাইন', 'A line for who arrived')}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-xs font-bangla">{t('খাত', 'Industry')}
              <select className="field mt-1" value={industry} onChange={(event) => setIndustry(event.target.value)}>
                <option value="rmg">{t('তৈরি পোশাক', 'RMG')}</option>
                <option value="jute">{t('পাট', 'Jute')}</option>
                <option value="ceramics">{t('সিরামিক', 'Ceramics')}</option>
                <option value="bank">{t('ব্যাংক ডেস্ক', 'Bank desk')}</option>
              </select>
            </label>
            <label className="text-xs font-bangla">{t('কোথা থেকে এসেছে', 'Referral')}
              <select className="field mt-1" value={referral} onChange={(event) => setReferral(event.target.value)}>
                <option value="buyer_email">{t('ক্রেতার ইমেইল', 'Buyer email')}</option>
                <option value="bank_desk">{t('ব্যাংক', 'Bank')}</option>
                <option value="bgmea">BGMEA</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="search">{t('সার্চ', 'Search')}</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs font-bangla">
            <input type="checkbox" checked={useModel} onChange={(event) => setUseModel(event.target.checked)} />
            {t('সংযুক্ত মডেল দিয়ে আবার লিখুন', 'Rewrite with the connected model')}
          </label>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => run(async () => setCopy(await postJson('/api/v1/growth/copy', { industry, referral, use_model: useModel })))}>{t('লাইন দেখুন', 'Show the line')}</button>
          {copy && (
            <div className="space-y-2 text-sm">
              <p>{String(copy.copy_en || '')}</p>
              <p className="text-[10px] text-slate-500">{sampleMark(String(copy.evidence_status || ''))}</p>
              <p className="text-xs text-slate-500 font-bangla">{bn ? String(copy.note_bn || '') : String(copy.note_en || '')}</p>
            </div>
          )}
        </section>
      )}

      {tab === 'sources' && (
        <section className="card overflow-x-auto">
          {board.sources.length === 0 && (
            <p className="p-6 text-sm text-slate-500 font-bangla">{t('উৎসের তালিকা এখনো নেই।', 'No sources listed yet.')}</p>
          )}
          <table className="data-table min-w-[560px]">
            <caption className="sr-only">{t('তথ্যের উৎস ও অবস্থা', 'Information sources and their state')}</caption>
            <thead>
              <tr>
                <th>{t('উৎস', 'Source')}</th>
                <th>{t('কাজ', 'Job')}</th>
                <th>{t('অবস্থা', 'State')}</th>
                <th>{t('প্রমাণ', 'Evidence')}</th>
              </tr>
            </thead>
            <tbody>
              {board.sources.map((source) => (
                <tr key={source.id}>
                  <td className="font-semibold">{source.id}</td>
                  <td className="text-xs">{source.purpose}</td>
                  <td className="text-xs">{source.configured ? t('কী আছে', 'Key present') : t('ফলব্যাক', 'Fallback')}</td>
                  <td className="text-[10px]">{sampleMark(source.evidence_status)}<div className="text-slate-500 font-sans mt-1">{source.note_en}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};
