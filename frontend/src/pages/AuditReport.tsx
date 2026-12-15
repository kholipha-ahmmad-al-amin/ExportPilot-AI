import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award, CheckCircle2, Download, RefreshCw, XCircle, ShieldCheck, FileText } from 'lucide-react';
import { SourceDisclosure } from '../components/ui/SourceDisclosure';
import { ListPager } from '../components/ui/ListPager';

function plainAuditCode(code: string): string {
  const labels: Record<string, string> = {
    cbam_esg_screening: 'CBAM screening',
    WITHIN_TOLERANCE: 'Within tolerance',
    terms_draft: 'Terms draft',
    scope2_emission_audit: 'Scope 2 estimate',
    producer: 'Producer',
    new_exporter: 'New exporter',
    licensed_exporter: 'Licensed exporter',
    factory_owner: 'Factory owner',
    verified_buyer: 'Buyer',
    compliance_auditor: 'Auditor',
    admin: 'Admin',
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
  };
  if (labels[code]) return labels[code];
  if (code.includes('_')) return 'Review note';
  return code;
}

interface FactoryQueueItem {
  id: string;
  legal_name: string;
  country_code: string;
  verification_status: string;
  has_registration: boolean;
  has_erc: boolean;
  product_count: number;
  capacity_configured: boolean;
  available_units: number;
  audit_review?: { note?: string; reviewer?: string; reviewed_at?: string; decision?: string } | null;
  is_illustrative?: boolean;
}

interface ComplianceAuditRow {
  id: string;
  trade_deal_id: string;
  product_title: string;
  hs_code: string;
  audit_type: string;
  verdict: string;
  measured_value: string;
  reference_value: string;
  required_certificates: string[];
  auditor_notes: { note: string; by_role?: string; at?: string }[] | string;
  created_at: string | null;
}

interface AgreementOversightRow {
  id: string;
  product_title: string;
  hs_code: string;
  destination_country: string;
  incoterm: string;
  stage: string;
  latest_lc_check?: { status?: string; discrepancy_count?: number } | null;
  created_at: string | null;
  quantity_units?: number;
  unit_price_usd?: number;
}

interface ParsedDocRow {
  id: string;
  doc_type: string;
  source: string;
  pii_redacted_count: number;
  metrics: Record<string, unknown>;
  execution_time_ms: number;
  created_at: string | null;
}

interface AuditEventRow {
  id: string;
  name: string;
  category: string;
  status: string;
  details: string;
  timestamp: string | null;
}

interface ComplianceOverviewData {
  factories: FactoryQueueItem[];
  compliance_audits: ComplianceAuditRow[];
  agreements_oversight: AgreementOversightRow[];
  parsed_documents: ParsedDocRow[];
}

export const AuditReport: React.FC = () => {
  const { user, t, lang } = useAuth();
  const canReviewCompliance = user?.role === 'compliance_auditor' || user?.role === 'admin';
  const [activeView, setActiveView] = useState<'compliance' | 'diagnostics'>(
    user?.role === 'compliance_auditor' ? 'compliance' : 'diagnostics'
  );
  const [auditData, setAuditData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [overview, setOverview] = useState<ComplianceOverviewData | null>(null);
  const [events, setEvents] = useState<AuditEventRow[]>([]);
  const [overviewError, setOverviewError] = useState('');
  const [factoryNotes, setFactoryNotes] = useState<Record<string, string>>({});
  const [auditNotes, setAuditNotes] = useState<Record<string, string>>({});
  const [auditVerdicts, setAuditVerdicts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [factoryPage, setFactoryPage] = useState(0);

  const runAudit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/audit/run', { method: 'POST' });
      if (!res.ok) throw new Error('Audit request failed');
      const data = await res.json();
      setAuditData(data);
      setError('');
    } catch {
      setError(t('অডিট চালানো যায়নি। আবার চেষ্টা করুন।', 'The audit could not be completed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const CATEGORY_MAP: Record<string, { bn: string; en: string; prefix: string; rubricCategoryBn: string; rubricCategoryEn: string; rubricMax: number }> = {
    innovation: {
      bn: 'নতুন প্রযুক্তি ও বাজার তথ্য',
      en: 'Smart tools & market matching',
      prefix: 'CHK_04',
      rubricCategoryBn: 'ক্যাটাগরি ১: নতুনত্ব ও আধুনিক ডিজাইন',
      rubricCategoryEn: 'Category 1: Innovation & AI-Native Design',
      rubricMax: 20,
    },
    technical: {
      bn: 'সিস্টেম গতি ও স্থায়িত্ব',
      en: 'Platform speed & reliability',
      prefix: 'CHK_01',
      rubricCategoryBn: 'ক্যাটাগরি ২: কারিগরি মান ও অবকাঠামো',
      rubricCategoryEn: 'Category 2: Technical Excellence & Architecture',
      rubricMax: 20,
    },
    business: {
      bn: 'বাণিজ্যিক প্রস্তুতি ও কাজ',
      en: 'Business workflow readiness',
      prefix: 'CHK_05',
      rubricCategoryBn: 'ক্যাটাগরি ৩: বাণিজ্যিক মূল্য ও সহায়ক সেবা',
      rubricCategoryEn: 'Category 3: Business Value & Modular Services',
      rubricMax: 20,
    },
    scalability: {
      bn: 'কার্বন ও আন্তর্জাতিক মান',
      en: 'Carbon & export standards',
      prefix: 'CHK_03',
      rubricCategoryBn: 'ক্যাটাগরি ৪: বৈশ্বিক প্রসার ও কার্বন হিসাব',
      rubricCategoryEn: 'Category 4: Global Scalability & CBAM Carbon',
      rubricMax: 20,
    },
    sovereignty: {
      bn: 'ব্যক্তিগত তথ্যের নিরাপত্তা',
      en: 'Privacy & sensitive data safety',
      prefix: 'CHK_02',
      rubricCategoryBn: 'ক্যাটাগরি ৫: দায়িত্বশীল প্রযুক্তি ও তথ্য সুরক্ষা',
      rubricCategoryEn: 'Category 5: Responsible AI & Privacy Shield',
      rubricMax: 20,
    },
  };

  const categoryOf = (testId: string): string => {
    const entry = Object.entries(CATEGORY_MAP).find(([, cat]) => testId.startsWith(cat.prefix));
    return entry ? entry[0] : 'other';
  };

  const visibleChecks = (auditData?.checklist ?? []).filter(
    (item: any) => categoryFilter === 'all' || categoryOf(item.test_id) === categoryFilter
  );

  const loadComplianceDesk = async () => {
    if (!canReviewCompliance) return;
    setOverviewError('');
    try {
      const [ovRes, evRes] = await Promise.all([
        fetch('/api/v1/audit/compliance-overview', { credentials: 'include' }),
        fetch('/api/v1/audit/events', { credentials: 'include' }),
      ]);
      if (ovRes.ok) {
        setOverview(await ovRes.json());
      } else {
        setOverviewError(t('কমপ্লায়েন্স তথ্য লোড করা যায়নি।', 'Could not load compliance oversight queue.'));
      }
      if (evRes.ok) {
        const evData = await evRes.json();
        setEvents(Array.isArray(evData) ? evData : []);
      }
    } catch {
      setOverviewError(t('কমপ্লায়েন্স তথ্য লোড করা যায়নি।', 'Could not load compliance oversight queue.'));
    }
  };

  useEffect(() => {
    runAudit();
  }, []);

  useEffect(() => {
    if (canReviewCompliance) {
      if (user?.role === 'compliance_auditor') setActiveView('compliance');
      loadComplianceDesk();
    }
  }, [canReviewCompliance, user?.role]);

  const submitFactoryReview = async (profileId: string, status: 'verified' | 'rejected' | 'pending') => {
    setSavingId(profileId);
    setNotice('');
    try {
      const res = await fetch(`/api/v1/audit/factories/${encodeURIComponent(profileId)}/review`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verification_status: status, note: factoryNotes[profileId] || '' }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Review failed');
      }
      setNotice(t('কারখানার যাচাই অবস্থা হালনাগাদ হয়েছে।', 'Factory verification status updated.'));
      await loadComplianceDesk();
    } catch (e) {
      setOverviewError(e instanceof Error ? e.message : t('হালনাগাদ করা যায়নি।', 'Could not save factory review.'));
    } finally {
      setSavingId(null);
    }
  };

  const submitAuditNote = async (auditId: string) => {
    const note = (auditNotes[auditId] || '').trim();
    if (!note) return;
    setSavingId(auditId);
    setNotice('');
    try {
      const verdict = auditVerdicts[auditId];
      const res = await fetch(`/api/v1/audit/compliance-audits/${encodeURIComponent(auditId)}/note`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note, ...(verdict ? { verdict } : {}) }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Could not save note');
      }
      setAuditNotes((prev) => ({ ...prev, [auditId]: '' }));
      setNotice(t('অডিট নোট সংরক্ষিত হয়েছে।', 'Compliance audit note saved.'));
      await loadComplianceDesk();
    } catch (e) {
      setOverviewError(e instanceof Error ? e.message : t('নোট সংরক্ষণ করা যায়নি।', 'Could not save note.'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 motion-safe:animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] border border-[var(--color-accent)]/30 dark:border-[var(--color-accent)]/40">
            {canReviewCompliance
              ? t('কমপ্লায়েন্স অডিট ও প্ল্যাটফর্ম পরীক্ষা', 'Compliance review & system diagnostics')
              : t('প্ল্যাটফর্ম পরীক্ষা', 'Platform diagnostics')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white mt-1">
            {canReviewCompliance
              ? t('উৎপাদক, রপ্তানিকারক ও কারখানা যাচাই ডেস্ক', 'Producer, Exporter and Factory Verification Desk')
              : t('প্ল্যাটফর্ম সিস্টেম পরীক্ষা', 'Platform System Diagnostics')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl font-bangla">
            {t(
              'সার্ভার, গোপনীয়তা যাচাই, বিদ্যুৎ বিলের হিসাব, বাজার তথ্য ও সেশনের অবস্থা পরীক্ষা করে।',
              'Checks the server, privacy screening, utility bill calculations, market data, and session configuration.'
            )}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-3xl font-bangla">
            {canReviewCompliance
              ? t('যাচাইয়ের সারি শুধু অডিটর ও অ্যাডমিন দেখতে পান। উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক ও কারখানার প্রোফাইল এখানে যাচাই হয়। ডেমো রেকর্ডে লেবেল থাকে।', 'The review queue is visible to auditors and admins only. Producer, new exporter, licensed exporter, and factory profiles are reviewed here. Demo records are labelled.')
              : t('যাচাইয়ের সারি শুধু অডিটর ও অ্যাডমিনের জন্য। আপনার প্রোফাইল ও লাইসেন্সের ধাপ ইকোসিস্টেমে দেখুন।', 'The review queue is for auditors and admins only. See your profile and license steps in the ecosystem.')}
          </p>
          <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs font-semibold">
            <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
            <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
            <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canReviewCompliance && (
            <>
              <button
                type="button"
                onClick={() => setActiveView('compliance')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  activeView === 'compliance'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {t('কমপ্লায়েন্স কিউ', 'Compliance Queue')}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('diagnostics')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  activeView === 'diagnostics'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {t('সিস্টেম পরীক্ষা', 'System Diagnostics')}
              </button>
            </>
          )}
          <button
            onClick={() => { runAudit(); if (canReviewCompliance) loadComplianceDesk(); }}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white dark:text-slate-950 font-semibold text-xs transition-colors shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? t('অডিট চলছে...', 'Running diagnostics...') : t('আবার পরীক্ষা করুন', 'Run checks again')}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-bangla">{notice}</span>
        </div>
      )}

      {overviewError && (
        <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
          {overviewError}
        </div>
      )}

      {canReviewCompliance && activeView === 'compliance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('যাচাইয়ের অপেক্ষায় কারখানা', 'Factories pending review')}</div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono mt-1">
                {(overview?.factories || []).filter((f) => f.verification_status === 'pending').length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('যাচাইকৃত কারখানা', 'Verified factories')}</div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                {(overview?.factories || []).filter((f) => f.verification_status === 'verified').length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('সিবিএএম / অডিট রেকর্ড', 'Compliance audit records')}</div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono mt-1">
                {(overview?.compliance_audits || []).length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('আড়ালকৃত নথি স্ক্যান', 'Redacted PDF scans')}</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                {(overview?.parsed_documents || []).length}
              </div>
            </div>
          </div>

          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 font-bangla">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('উৎপাদক, রপ্তানিকারক ও কারখানা যাচাই সারি', 'Producer, Exporter and Factory Queue')}</span>
              </h2>
              <div className="flex items-center gap-3 text-xs">
                <Link to="/data" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline font-bangla">
                  {t('বিল ও নথি স্ক্যান', 'Open Document Scan')}
                </Link>
                <Link to="/security" className="text-slate-600 dark:text-slate-400 font-semibold hover:underline font-bangla">
                  {t('পিআইআই নিরাপত্তা ল্যাব', 'Privacy Lab')}
                </Link>
              </div>
            </div>
            {(overview?.factories || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                {t('যাচাইয়ের অপেক্ষায় কোনো প্রোফাইল নেই। নতুন প্রোফাইল এলে এখানে দেখা যাবে।', 'No profiles are waiting for review. New profiles will appear here.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(overview?.factories || []).slice(factoryPage * 8, factoryPage * 8 + 8).map((f) => (
                  <div key={f.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">{f.legal_name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {f.country_code} / {t('পণ্য', 'Products')}: {f.product_count} / {t('ক্ষমতা', 'Capacity')}: {f.capacity_configured ? `${f.available_units} ${t('ইউনিট', 'units')}` : t('এই নমুনায় নেই', 'Not on this sample')}
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        f.verification_status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : f.verification_status === 'rejected'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {plainAuditCode(f.verification_status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        {f.has_registration ? t('রেজিস্ট্রেশন নথি আছে', 'Registration on file') : t('এই নমুনায় রেজিস্ট্রেশন নেই', 'Registration not on this sample')}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        {f.has_erc ? t('ERC দেওয়া আছে', 'ERC on file') : t('এই নমুনায় ERC নেই', 'ERC not on this sample')}
                      </span>
                      {f.is_illustrative && (
                        <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-500">
                          {t('ডেমো রেকর্ড', 'Demo record')}
                        </span>
                      )}
                    </div>
                    {f.audit_review?.note && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                        {t('পূর্ববর্তী মন্তব্য:', 'Previous note:')} {f.audit_review.note}
                      </p>
                    )}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={factoryNotes[f.id] || ''}
                        onChange={(e) => setFactoryNotes((prev) => ({ ...prev, [f.id]: e.target.value }))}
                        aria-label={t(`${f.legal_name} সম্পর্কে অডিটর মন্তব্য`, `Auditor note for ${f.legal_name}`)}
                        placeholder={t('অডিটর মন্তব্য লিখুন (ব্যক্তিগত তথ্য ছাড়া)', 'Enter compliance note (no personal info)')}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={savingId === f.id}
                          onClick={() => submitFactoryReview(f.id, 'verified')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                        >
                          {t('যাচাই সম্পন্ন', 'Verify')}
                        </button>
                        <button
                          type="button"
                          disabled={savingId === f.id}
                          onClick={() => submitFactoryReview(f.id, 'pending')}
                          className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-semibold"
                        >
                          {t('সংশোধন', 'Pending')}
                        </button>
                        <button
                          type="button"
                          disabled={savingId === f.id}
                          onClick={() => submitFactoryReview(f.id, 'rejected')}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                        >
                          {t('বাতিল', 'Reject')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ListPager
              page={factoryPage}
              pageCount={Math.ceil((overview?.factories || []).length / 8)}
              total={(overview?.factories || []).length}
              onPage={setFactoryPage}
              label={t('নমুনা কারখানা, আটটি করে', 'Sample factories, eight at a time')}
            />
          </section>

          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
              {t('সিবিএএম ও রপ্তানি কমপ্লায়েন্স অডিট নোট', 'CBAM & Export Compliance Audit Notes')}
            </h2>
            {(overview?.compliance_audits || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                {t('কোনো ডিল-স্তরের কমপ্লায়েন্স অডিট এখনো জমা হয়নি।', 'No deal-level compliance audits recorded yet.')}
              </p>
            ) : (
              <div className="space-y-3">
                {(overview?.compliance_audits || []).map((a) => (
                  <div key={a.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {a.product_title} (HS {a.hs_code})
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        {plainAuditCode(a.audit_type)} / {plainAuditCode(a.verdict)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {a.measured_value} ({a.reference_value})
                    </div>
                    {Array.isArray(a.auditor_notes) && a.auditor_notes.length > 0 && (
                      <div className="space-y-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-[11px] text-slate-700 dark:text-slate-300">
                        {a.auditor_notes.map((entry, idx) => (
                          <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800 pb-1 last:pb-0">
                            <span className="font-bangla">{typeof entry === 'string' ? entry : entry.note}</span>
                            {typeof entry !== 'string' && entry.by_role && (
                              <span className="text-[10px] text-slate-400">{plainAuditCode(entry.by_role)}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={auditVerdicts[a.id] ?? a.verdict}
                        onChange={(e) => setAuditVerdicts((prev) => ({ ...prev, [a.id]: e.target.value }))}
                        aria-label={t('অডিট সিদ্ধান্ত', 'Audit verdict')}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      >
                        <option value="PASS">{t('ঠিক আছে', 'Pass')}</option>
                        <option value="REVIEW_REQUIRED">{t('আবার দেখতে হবে', 'Review required')}</option>
                        <option value="FLAGGED">{t('নিশান দেওয়া', 'Flagged')}</option>
                      </select>
                      <input
                        type="text"
                        value={auditNotes[a.id] || ''}
                        onChange={(e) => setAuditNotes((prev) => ({ ...prev, [a.id]: e.target.value }))}
                        aria-label={t(`${a.product_title} সম্পর্কে অডিট নোট`, `Audit note for ${a.product_title}`)}
                        placeholder={t('নতুন অডিট নোট লিখুন', 'Add compliance review note')}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        disabled={savingId === a.id}
                        onClick={() => submitAuditNote(a.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                      >
                        {t('নোট যোগ করুন', 'Save note')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
                {t('ডিল এগ্রিমেন্ট ও UCP 600 পর্যবেক্ষণ', 'Deal Agreements & UCP 600 Oversight')}
              </h2>
              {(overview?.agreements_oversight || []).length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                  {t('কোনো চুক্তি রেকর্ড নেই।', 'No deal agreements yet.')}
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {(overview?.agreements_oversight || []).map((ag) => (
                    <div key={ag.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{ag.product_title}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          HS {ag.hs_code} / {ag.destination_country} / {ag.incoterm}
                        </div>
                      </div>
                      <div className="text-end font-mono text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {ag.stage}
                        </span>
                        {ag.latest_lc_check?.status && (
                          <div className="mt-1 text-slate-500">UCP 600: {ag.latest_lc_check.status}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 font-bangla">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>{t('স্ক্যানকৃত নথি ও নিরাপত্তা লগ', 'Parsed Documents & Privacy Events')}</span>
              </h2>
              <div className="space-y-2 text-xs">
                {(overview?.parsed_documents || []).slice(0, 4).map((doc) => (
                  <div key={doc.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="font-semibold text-slate-900 dark:text-white">{doc.doc_type}</span>
                      <span className="text-emerald-700 dark:text-emerald-400">PII masked: {doc.pii_redacted_count}</span>
                    </div>
                  </div>
                ))}
                {events.slice(0, 5).map((ev) => (
                  <div key={ev.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-800 dark:text-slate-200 truncate">{ev.name}: {ev.details}</span>
                    <span className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">{ev.status}</span>
                  </div>
                ))}
                {(overview?.parsed_documents || []).length === 0 && events.length === 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                    {t('কোনো নথি বা নিরাপত্তা লগ এখনো তৈরি হয়নি।', 'No parsed documents or audit events recorded yet.')}
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {(!canReviewCompliance || activeView === 'diagnostics') && (
        <>

      {/* Main Scorecard Banner */}
      <div className="rounded-2xl bg-[var(--color-night-panel)] border border-[var(--color-rule)] p-6 sm:p-8 shadow-[var(--shadow-card-hover)] flex flex-col md:flex-row md:items-center justify-between gap-6 text-[var(--color-on-dark)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-200" />
            <span className="text-lg font-semibold text-white">
              {t('সিস্টেম প্রস্তুতি ও নিরাপত্তা যাচাই প্রতিবেদন', 'Platform Readiness & Privacy Diagnostic')}
            </span>
          </div>
          <p className="text-xs text-slate-200 font-bangla max-w-xl">
            {t(
              '৫টি মূল বিষয়ে (প্রতিটিতে ২০ নম্বর) সরাসরি সিস্টেমের গতি, নিরাপত্তা ও কাজের সক্ষমতা যাচাই।',
              'Automated diagnostic checks across five readiness and safety areas (20 points each). A score is a check result, not a certification.'
            )}
          </p>
        </div>

        <div className="text-end flex items-center gap-6">
          <div>
            <div className="text-xs font-semibold text-[var(--color-on-dark-muted)]">{t('মোট স্কোর', 'Total score')}</div>
            <div className="text-4xl sm:text-5xl font-semibold text-emerald-200 font-mono">
              {loading && !auditData ? (
                <span className="text-2xl sm:text-3xl text-emerald-200">{t('যাচাই চলছে...', 'Testing...')}</span>
              ) : (
                <>{auditData ? auditData.total_score : t('চালানো হয়নি', 'Not run')}{auditData ? ' / 100' : ''}</>
              )}
            </div>
            {auditData && <div className="text-[11px] text-amber-200 font-semibold mt-0.5">{auditData.grade}</div>}
          </div>

          <a
            href="/api/v1/reports/download/enterprise_audit/deal_active"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-white/10 border border-white/15 hover:border-[var(--color-accent)] text-[var(--color-on-dark)] text-xs font-semibold flex flex-col items-center justify-center space-y-1 transition-colors shadow-[var(--shadow-card)]"
            title={t('পিডিএফ ডাউনলোড করুন', 'Download PDF')}
          >
            <Download className="w-5 h-5 text-emerald-200" />
            <span>{t('অডিট PDF', 'Audit PDF')}</span>
          </a>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>}

      {/* Diagnostic checklist */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t('সিস্টেম পরীক্ষার ফল:', 'System diagnostic results:')}
        </h2>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('বিভাগ অনুযায়ী বাছাই', 'Category filter')}>
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            aria-pressed={categoryFilter === 'all'}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-semibold font-bangla transition-colors ${
              categoryFilter === 'all'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {t('সব পরীক্ষা', 'All checks')}
          </button>
          {Object.entries(CATEGORY_MAP).map(([key, cat]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategoryFilter(key)}
              aria-pressed={categoryFilter === key}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-semibold font-bangla transition-colors ${
                categoryFilter === key
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {t(cat.bn, cat.en)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {visibleChecks.map((item: any) => {
            const catMeta = CATEGORY_MAP[categoryOf(item.test_id)];
            return (
              <div key={item.test_id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{item.score} / 20</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border ${item.status === 'PASS' ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800' : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'}`}>
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white font-bangla">{item.name}</h3>
                  {catMeta && (
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 truncate font-bangla">
                      {lang === 'bn' ? catMeta.bn : catMeta.en}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-bangla leading-relaxed">{item.details}</p>
                  {catMeta && (
                    <SourceDisclosure
                      evidenceCode="live_verified_db"
                      className="mt-2"
                      summaryBn={catMeta.rubricCategoryBn}
                      summaryEn={catMeta.rubricCategoryEn}
                    />
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {item.latency_ms} ms
                </div>
              </div>
            );
          })}
        </div>
        {!auditData && loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {['db', 'pii', 'carbon', 'graph', 'auth'].map((key) => (
              <div key={key} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                <div className="h-10 bg-slate-100 dark:bg-slate-800/60 rounded" />
              </div>
            ))}
          </div>
        )}
        {!auditData && !loading && <p className="text-sm text-slate-500 dark:text-slate-400 font-bangla">{t('এখনো ফলাফল নেই। উপরের বোতামে পরীক্ষা চালান।', 'No results yet. Run the checks with the button above.')}</p>}
        {auditData && visibleChecks.length === 0 && (
          <p className="text-sm text-slate-500 dark:text-slate-400 font-bangla">{t('এই বিভাগে কোনো পরীক্ষা নেই। অন্য বিভাগ বেছে নিন।', 'No checks in this category. Choose another category.')}</p>
        )}
      </div>

      {/* Diagnostic details */}
      {auditData && auditData.checklist && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t('পরীক্ষার বিস্তারিত:', 'Diagnostic details:')}
          </h3>
          <div className="space-y-2">
            {auditData.checklist.map((c: any, i: number) => (
              <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {c.status === 'PASS'
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      : <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />}
                    <span>{c.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">{c.details}</div>
                </div>
                <div className="text-end tabular-nums text-[11px]">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{c.score} pts</span>
                  <div className="text-slate-500 dark:text-slate-400">{c.latency_ms} ms</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}

    </div>
  );
};
