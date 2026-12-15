import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, FileCheck2, Globe, Users, type LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { protectedLink } from '../lib/access';

type ServiceKey = 'producers' | 'license' | 'buyers';

interface ServiceInfo {
  key: ServiceKey;
  path: string;
  Icon: LucideIcon;
  bn: string; en: string;
  bodyBn: string; bodyEn: string;
  steps: [string, string][];
  startTo: string; startBn: string; startEn: string;
  noteBn: string; noteEn: string;
}

const SERVICES: Record<ServiceKey, ServiceInfo> = {
  producers: {
    key: 'producers', path: '/services/producers', Icon: Users,
    bn: 'উৎপাদকদের নিজেদের জায়গা', en: 'The producer surface',
    bodyBn: 'বাংলাদেশের উৎপাদক আর রপ্তানিতে আগ্রহীরা একে অপরকে খুঁজে পান। একা পরিমাণ ছোট হলে কয়েকজন মিলে এক লট বানিয়ে রপ্তানির পরিমাণে পৌঁছান। গ্রুপ শিপমেন্ট এই সেবার একটি কাজ।',
    bodyEn: 'Producers and would-be exporters in Bangladesh find each other here. When one lot is too small alone, several producers combine into one export lot. Group shipment is one function inside this service.',
    steps: [
      ['জেলা, খাত আর পরিমাণ দিয়ে কাছের উৎপাদক খুঁজুন', 'Find nearby producers by district, sector and quantity'],
      ['ছোট ছোট পরিমাণ মিলে একটি রপ্তানি লট বানান', 'Combine small lots into one export lot'],
      ['লাইসেন্সপ্রাপ্ত রপ্তানিকারক সেই চালান গ্রহণ করেন', 'A licensed exporter accepts that shipment'],
    ],
    startTo: '/ecosystem#eco-discovery', startBn: 'উৎপাদক খুঁজতে যাই', startEn: 'Find producers',
    noteBn: 'যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই দেখানো হয়। ডেমো প্রোফাইল ডেমো বলেই চিহ্নিত।',
    noteEn: 'Contact details appear only after both sides agree. Demo profiles are labelled demo.',
  },
  license: {
    key: 'license', path: '/services/license', Icon: FileCheck2,
    bn: 'রপ্তানি লাইসেন্স পরামর্শ', en: 'Export license consultancy',
    bodyBn: 'রপ্তানি লাইসেন্স করতে কোন কাগজ লাগবে, কোথা থেকে পাবেন, এখন কী করতে হবে, সব ধাপে ধাপে। কণ্ঠে প্রশ্ন করা যায়, উত্তর লিখিত চেকলিস্টেও পাওয়া যায়।',
    bodyEn: 'Which papers an export license needs, where each one comes from, and what to do next, step by step. Ask by voice, and keep the answer in a written checklist too.',
    steps: [
      ['ব্যবসার ধরন ও খাত অনুযায়ী কাগজের তালিকা দেখুন', 'See the paper list for your business type and sector'],
      ['প্রতিটি ধাপে পরের একটিমাত্র কাজ শেষ করুন', 'Finish one clear next action at every step'],
      ['কণ্ঠে প্রশ্ন করুন, লিখিত চেকলিস্টে উত্তর রাখুন', 'Ask by voice, keep the answer in the written checklist'],
    ],
    startTo: '/ecosystem#eco-license', startBn: 'লাইসেন্সের ধাপ শুরু করি', startEn: 'Start the license steps',
    noteBn: 'এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। ফি আনুমানিক, আবেদনের আগে সিসিআইঅ্যান্ডইতে যাচাই করুন।',
    noteEn: 'This is general information, not legal advice. Fees are estimates, confirm with CCI&E before you apply.',
  },
  buyers: {
    key: 'buyers', path: '/services/buyers', Icon: Globe,
    bn: 'ক্রেতার সঙ্গে সংযোগ', en: 'Buyer connection',
    bodyBn: 'বাংলাদেশি রপ্তানিকারক ও কারখানা বিদেশি ক্রেতার চাহিদার সঙ্গে যুক্ত হন। ক্রেতা যেমন চান, সেই অনুযায়ী পিচ আর কাগজপত্র তার দেশের ভাষায় খসড়া করা যায়।',
    bodyEn: 'Bangladeshi exporters and factories connect with foreign buyer demand. The pitch and documents are drafted to the buyer expectation, in the language of the buyer country.',
    steps: [
      ['ক্রেতার চাহিদা আর ক্যাটালগ এক জায়গায় দেখুন', 'See buyer demand and the catalog in one place'],
      ['ক্রেতার প্রত্যাশা অনুযায়ী পিচ তৈরি করুন', 'Prepare the pitch to the buyer expectation'],
      ['কাগজপত্র ক্রেতার দেশের ভাষায় খসড়া করুন', 'Draft documents in the buyer country language'],
    ],
    startTo: '/buyers', startBn: 'ক্রেতা ক্যাটালগ দেখুন', startEn: 'Open the buyer catalog',
    noteBn: 'ক্রেতারা যাচাই করা ফোনবুক নন। যোগাযোগ দুই পক্ষের সম্মতির পরেই খোলে।',
    noteEn: 'Buyers are not a verified phonebook. Contact opens only after both sides agree.',
  },
};

export const ServiceSurface: React.FC<{ service: ServiceKey }> = ({ service }) => {
  const { user, t } = useAuth();
  const info = SERVICES[service];
  const others = (Object.values(SERVICES)).filter((s) => s.key !== service);
  const startTo = protectedLink(user, info.startTo);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-4">
        <span className="inline-flex rounded-2xl bg-[#006A4E]/10 p-3 text-[#006A4E] dark:text-emerald-200">
          <info.Icon className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-4xl">
          {t(info.bn, info.en)}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          {t(info.bodyBn, info.bodyEn)}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to={startTo} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#006A4E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#00563F] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/50">
            {t(info.startBn, info.startEn)}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/#services" className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#006A4E]/30 bg-white/70 px-5 py-3 text-sm font-bold text-[#006A4E] transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#006A4E]/40 dark:bg-slate-900 dark:text-emerald-200">
            {t('তিনটি মূল সেবা', 'Three main services')}
          </Link>
        </div>
      </header>

      <section aria-label={t('ধাপগুলো', 'Steps')} className="grid gap-4 md:grid-cols-3">
        {info.steps.map(([bn, en], index) => (
          <article key={en} className="rounded-3xl border border-[#006A4E]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <p className="text-sm font-extrabold tabular-nums text-[#006A4E] dark:text-emerald-200">{index + 1}</p>
            <p className="mt-2 flex gap-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
              {t(bn, en)}
            </p>
          </article>
        ))}
      </section>

      <p className="rounded-2xl border border-[#006A4E]/15 bg-[#F4F0E6] p-4 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">
        {t(info.noteBn, info.noteEn)}
      </p>

      <nav aria-label={t('অন্য সেবা', 'Other services')} className="grid gap-4 sm:grid-cols-2">
        {others.map((other) => (
          <Link key={other.key} to={other.path} className="rounded-3xl border border-[#006A4E]/15 bg-white p-5 shadow-sm transition hover:border-[#006A4E]/40 focus:outline-none focus:ring-2 focus:ring-[#006A4E]/40 dark:border-white/10 dark:bg-slate-900">
            <other.Icon className="h-6 w-6 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
            <p className="mt-2 font-extrabold text-slate-900 dark:text-white">{t(other.bn, other.en)}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t(other.bodyBn, other.bodyEn)}</p>
          </Link>
        ))}
      </nav>
    </div>
  );
};
