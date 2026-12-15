import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {ShieldCheck, Lock, EyeOff} from 'lucide-react';
import {redactBangladeshPii} from '../utils/piiRedactor';

const MASK_LABEL: Record<string, string> = {
  BD_NID_17: 'National ID',
  BD_NID_13: 'National ID',
  BD_NID_10: 'National ID',
  BD_SMART_NID_10: 'National ID',
  BD_TIN_12: 'Tax ID',
  BD_BIN: 'VAT number',
  BD_BIN_KEYWORD: 'VAT number',
  BD_PHONE: 'Phone',
  BD_PHONE_LOCAL: 'Phone',
  BANK_ACCOUNT: 'Bank account',
  IBAN: 'Account number',
};

function friendlyMask(text: string): string {
  return text
    .split('[REDACTED_BD_NID]').join('[national ID hidden]')
    .split('[REDACTED_TIN]').join('[tax ID hidden]')
    .split('[REDACTED_BIN]').join('[VAT number hidden]')
    .split('[REDACTED_BD_PHONE]').join('[phone hidden]')
    .split('[REDACTED_BANK_ACCOUNT]').join('[bank account hidden]')
    .split('[REDACTED_IBAN]').join('[account hidden]');
}
import {SovereignShieldBadge} from '../components/SovereignShieldBadge';

export const SecurityLab: React.FC = () => {
  const { t } = useAuth();

  const [inputSample, setInputSample] = useState(
    'Sample factory note, not a real identity. NID: 19000000000000000. TIN: 000000000000. BIN: 000000000-0000. Phone: +8801700000000. Bank: 00000000000000.'
  );
  const [redactedResult, setRedactedResult] = useState<any>(null);

  const handleTestFilter = () => {
    setRedactedResult(redactBangladeshPii(inputSample));
  };

  useEffect(() => {
    handleTestFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800">
          {t('তথ্যের গোপনীয়তা', 'Information privacy')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
          {t('সংবেদনশীল তথ্য কীভাবে গোপন থাকে', 'How sensitive information is protected')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl font-bangla">
          {t(
            'জাতীয় পরিচয়পত্র, টিআইএন, বিন, ফোন ও ব্যাংক হিসাবের মতো সংবেদনশীল তথ্য ব্রাউজারেই গোপন করা হয়।',
            'National IDs, tax numbers, phone numbers, and bank details are masked in your browser before the request is sent.'
          )}
        </p>
        <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs font-semibold">
          <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
          <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
          <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
        </nav>
      </div>

      {/* Interactive privacy preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('তথ্য গোপন রাখার নমুনা', 'Privacy preview')}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t('নমুনা তথ্য দেখে কোন অংশগুলো গোপন করা হয় তা যাচাই করুন:', 'Review the sample to see which details are hidden before sharing.')}
            </p>
          </div>

          <button
            onClick={handleTestFilter}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white dark:text-slate-950 font-bold text-xs transition-colors shadow-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t('নমুনা যাচাই করুন', 'Review sample')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Raw Input */}
          <div className="space-y-2">
            <label htmlFor="security-lab-sample" className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t('নমুনা বাণিজ্যিক তথ্য:', 'Sample business information:')}
            </label>
            <textarea
              id="security-lab-sample"
              rows={8}
              maxLength={20000}
              value={inputSample}
              onChange={(e) => setInputSample(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-300 focus:border-emerald-500 outline-none leading-relaxed"
            />
          </div>

          {/* Redacted Output */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {t('তথ্য গোপন করার পর:', 'After details are hidden:')}
              </label>
              {redactedResult && (
                <span aria-live="polite" className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800">
                  {redactedResult.total_redactions} {t('টি তথ্য গোপন', 'details hidden')}
                </span>
              )}
            </div>

            <div className="h-[188px] p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-emerald-700 dark:text-emerald-300 overflow-y-auto leading-relaxed">
              {redactedResult ? (
                friendlyMask(redactedResult.redacted_text)
              ) : (
                <span className="text-slate-500 dark:text-slate-400 italic">
                  {t('উপরে নমুনা যাচাই করুন বোতামে ক্লিক করুন।', 'Select Review sample above to continue.')}
                </span>
              )}
            </div>
          </div>

        </div>

        {redactedResult && redactedResult.detected_entities.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla" role="status">
            {t('এই নমুনায় গোপন করার মতো তথ্য পাওয়া যায়নি।', 'No sensitive details were found in this sample.')}
          </p>
        )}

        {/* Entities Detected Breakdown */}
        {redactedResult && redactedResult.detected_entities.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {t('যে তথ্যগুলো গোপন রাখা হয়েছে:', 'Details that were hidden:')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {redactedResult.detected_entities.map((ent: any, idx: number) => (
                <div key={idx} className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1 shadow-sm">
                  <div className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">{MASK_LABEL[ent.type] || 'Hidden detail'}</div>
                  <div className="text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">{friendlyMask(ent.replacement)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sovereign shield status */}
      <SovereignShieldBadge />

      {/* Account access overview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>{t('অ্যাকাউন্ট অনুযায়ী তথ্যের প্রবেশাধিকার', 'Information access by account type')}</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start text-xs border border-slate-200 dark:border-slate-800">
            <caption className="sr-only">{t('ছয়টি ব্যবহারকারী ভূমিকার তথ্য প্রবেশাধিকার, অ্যাডমিন গণনায় নেই', 'Information access for the six user roles, admin not counted')}</caption>
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-semibold text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">{t('অ্যাকাউন্ট ভূমিকা', 'Account role')}</th>
                <th className="p-3">{t('এফওবি মূল্য ও ডিল', 'FOB pricing & deals')}</th>
                <th className="p-3">{t('বিদ্যুৎ বিলের মূল তথ্য', 'Raw utility bill data')}</th>
                <th className="p-3">{t('বায়ার যোগাযোগ', 'Buyer outreach')}</th>
                <th className="p-3">{t('সিস্টেম লগ ও কনফিগ', 'System logs & config')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <tr>
                <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{t('উৎপাদক', 'Producer')}</td>
                <td className="p-3">{t('নিজের পণ্য ও গ্রুপ চালানের আগ্রহ', 'Own listings and group shipment interest')}</td>
                <td className="p-3 text-rose-700 dark:text-rose-400">{t('প্রবেশাধিকার নেই', 'No access')}</td>
                <td className="p-3">{t('ইকোসিস্টেমে খোঁজা, যোগাযোগ সম্মতিতে', 'Discovery in the ecosystem, contact by consent')}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{t('সীমাবদ্ধ', 'Restricted')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{t('নতুন রপ্তানিকারক', 'New exporter')}</td>
                <td className="p-3">{t('নিজের প্রোফাইল ও লাইসেন্সের ধাপ', 'Own profile and license checklist')}</td>
                <td className="p-3">{t('নিজের আপলোড করা নথি, তথ্য আড়ালকৃত', 'Own uploads, details masked')}</td>
                <td className="p-3">{t('ক্রেতা খোঁজা ও নমুনা প্রোফাইল দেখা', 'Buyer discovery and sample profiles')}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{t('সীমাবদ্ধ', 'Restricted')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{t('লাইসেন্সপ্রাপ্ত রপ্তানিকারক', 'Licensed exporter')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('নিজের দরপ্রস্তাব, গ্রুপ চালান ও চুক্তি', 'Own quotations, group shipments, and agreements')}</td>
                <td className="p-3">{t('নিজের নথি, তথ্য আড়ালকৃত', 'Own documents, details masked')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('খোলা আরএফকিউতে কোটেশন পাঠানো', 'Quote on open buyer RFQs')}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{t('সীমাবদ্ধ', 'Restricted')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{t('কারখানার মালিক', 'Factory owner')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('নিজের বিশ্লেষণ, বিড ও চুক্তি', 'Own analyses, bids & agreements')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('নিজের বিল (তথ্য আড়ালকৃত)', 'Own bills (PII redacted)')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('খোলা আরএফকিউতে কোটেশন পাঠানো', 'Quote on open buyer RFQs')}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{t('সীমাবদ্ধ', 'Restricted')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-blue-700 dark:text-blue-400">{t('যাচাইকৃত আন্তর্জাতিক ক্রেতা', 'Verified buyer')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('প্রাপ্ত কোটেশন ও নিজের চুক্তি', 'Quoted offers & own agreements')}</td>
                <td className="p-3 text-rose-700 dark:text-rose-400">{t('প্রবেশাধিকার নেই', 'No access')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('আরএফকিউ প্রকাশ ও প্রফরমা ডাউনলোড', 'Post RFQs, review & proforma')}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{t('সীমাবদ্ধ', 'Restricted')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-amber-700 dark:text-amber-400">{t('কমপ্লায়েন্স অডিটর', 'Compliance auditor')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('পঠনযোগ্য UCP 600 ও ধাপ পর্যবেক্ষণ', 'Read-only UCP 600 & stages')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('আড়ালকৃত মেট্রিক্স ও পিডিএফ স্ক্যান', 'Redacted metrics & PDF scan')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('কারখানা যাচাই ও সিবিএএম অডিট নোট', 'Verify factories & CBAM notes')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('নিরাপত্তা ও পিআইআই ইভেন্ট লগ', 'Read security & PII logs')}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-sky-700 dark:text-sky-400">{t('সিস্টেম অ্যাডমিনিস্ট্রেটর', 'System administrator')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('পূর্ণ পর্যবেক্ষণ (দরদামে নিরপেক্ষ)', 'Oversight (non-participant)')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('অডিট লগ ও আড়ালকৃত নথি', 'Audit logs & redacted docs')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400">{t('অ্যাকাউন্ট অনুমোদন ও ডক্স নিয়ন্ত্রণ', 'Approve accounts & manage docs')}</td>
                <td className="p-3 text-emerald-700 dark:text-emerald-400 font-bold">{t('পূর্ণ নিয়ন্ত্রণ', 'Full control')}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
          {t(
            'অ্যাডমিন ও অডিটর সারি শুধু ওই দুই ভূমিকার জন্য। ডেমো অ্যাকাউন্টে ডেমো লেবেল থাকে এবং যোগাযোগের তথ্য সম্মতি ছাড়া দেখানো হয় না।',
            'Admin and auditor queues stay with those two roles only. Demo accounts are labelled, and contact details are not shown without consent.'
          )}
        </p>
      </div>

    </div>
  );
};
