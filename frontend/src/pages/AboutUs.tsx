import React from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {protectedLink} from '../lib/access';
import {TrendingUp, ArrowRight, Leaf, Lock} from 'lucide-react';
import {motion} from 'framer-motion';

export const AboutUs: React.FC = () => {
  const { t, user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 motion-safe:animate-fade-in">
      
      {/* Hero Mission Statement */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight leading-tight font-bangla">
          {t('কারখানার রপ্তানি প্রস্তুতি সহজভাবে গুছিয়ে নিন', 'Prepare your factory for export, step by step')}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
          {t(
            'এক্সপোর্টপাইলট এআই কারখানার পণ্যের তথ্য, প্রাথমিক বাজার-রেফারেন্স, কার্বন হিসাব, নমুনা ক্রেতার চাহিদা, কোটেশনের খসড়া, শর্তাবলির খসড়া এবং রপ্তানি নথি এক জায়গায় গুছিয়ে রাখতে সাহায্য করে। ক্রেতার প্রোফাইল নমুনা, যাচাই করা যোগাযোগ নয়। পেমেন্ট নিষ্পত্তি ও লাইভ শিপমেন্ট ট্র্যাকিং এই প্ল্যাটফর্মের বাইরে।',
            'ExportPilot AI helps Bangladeshi manufacturers organize factory profiles, product catalogs, indicative market benchmarks, emissions estimates, illustrative buyer requests, draft quotations, draft deal agreements, and proforma invoice PDFs. Buyer profiles are samples, not verified contacts. External payment settlement and live shipment tracking remain outside the platform.'
          )}
        </p>
      </motion.section>

      {/* 3 Core Impact Highlights */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-paper-2)] border-[var(--color-rule)] text-[var(--color-ink)] flex items-center justify-center font-semibold">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
            {t('নমুনা মার্জিন হিসাব', 'Illustrative margin estimate')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-bangla">
            {t(
              'ক্যালকুলেটরের নমুনা অনুমানের ভিত্তিতে হিসাব দেখানো হয়। প্রকৃত লাভ পণ্যের দর, খরচ, চালান ও চুক্তির শর্তের ওপর নির্ভর করে।',
              'The calculator uses sample assumptions. Actual returns depend on product price, costs, shipment details, and contract terms.'
            )}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-paper-2)] border-[var(--color-rule)] text-[var(--color-ink)] flex items-center justify-center font-semibold">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
            {t('পরিচিত সংবেদনশীল নম্বর আড়াল', 'Masking known sensitive numbers')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-bangla">
            {t(
              'পরামর্শের অনুরোধে পরিচিত কিছু পরিচয় ও কর নম্বর আড়াল করা হয়। স্বয়ংক্রিয় শনাক্তকরণ সব তথ্য ধরতে পারে না, তাই পাঠানোর আগে দেখে নিন।',
              'Some recognized identity and tax numbers are masked before trade advice is requested. Automatic detection may miss details, so review text before sending.'
            )}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-paper-2)] border-[var(--color-rule)] text-[var(--color-ink)] flex items-center justify-center font-semibold">
            <Leaf className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
            {t('বিদ্যুৎ বিল থেকে কার্বন অনুমান', 'Emissions estimate from utility bills')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-bangla">
            {t(
              'বিদ্যুৎ বিল ও উৎপাদনের তথ্য থেকে প্রাথমিক নির্গমন হিসাব তৈরি হয়। এটি নিরীক্ষিত CBAM ঘোষণা বা সনদ নয়।',
              'A preliminary emissions estimate can be prepared from utility and production data. It is not an audited CBAM declaration or certificate.'
            )}
          </p>
        </div>
      </motion.section>

      {/* Export preparation tools */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white font-bangla">
            {t('রপ্তানির কাজ সহজভাবে গুছিয়ে নিন', 'A simpler way to prepare for export')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bangla">
            {t(
              'পণ্যের ছবি, বিবরণ বা বাংলায় বলা তথ্য দিয়ে শুরু করে প্রয়োজনীয় বাণিজ্যিক তথ্য এক জায়গায় গুছিয়ে নিন।',
              'Start with a product photo, description, or spoken brief, then organize the details needed for export preparation.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t('পণ্যের প্রস্তুতি', 'Product preparation')}</div>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bangla">
              {t('পণ্যের তথ্য সাজান এবং HS কোডের প্রাথমিক পরামর্শ দেখুন। চূড়ান্ত কোড যাচাই করুন।', 'Organize product details and review a suggested HS code. Confirm the final classification.')}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">{t('বাজার ও ডেমো প্রোফাইল', 'Markets and demo profiles')}</div>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bangla">
              {t('নমুনা বাজার প্রোফাইল ও শুল্কের রেফারেন্স দেখুন। এগুলো যাচাইকৃত বায়ার বা বর্তমান শুল্কের নিশ্চয়তা নয়।', 'Review illustrative market profiles and tariff references. They are not verified buyers or guaranteed current rates.')}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">{t('কার্বন তথ্য', 'Carbon estimate')}</div>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bangla">
              {t('বিদ্যুৎ বিলের তথ্য থেকে প্রতি ইউনিটের কার্বন নিঃসরণ হিসাব করতে সাহায্য করে।', 'Estimates emissions per unit from the factory electricity bill.')}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-400">{t('দর ও নথি', 'Price and documents')}</div>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bangla">
              {t('এফওবি দর, প্রফর্মা ইনভয়েস ও বার্তার খসড়া তৈরি করুন। পাঠানোর আগে সব তথ্য যাচাই করুন।', 'Prepare an FOB price, proforma invoice, and message draft. Check every detail before sharing.')}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Congress Context & Institutional Alignment */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-bangla mt-1">
              {t('সরাসরি রপ্তানির কাজে সহায়তা', 'Support for direct exports')}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-[var(--color-paper-card)] border border-[var(--color-rule)] text-[var(--color-ink)] shadow-[var(--shadow-card)]">
              {t('বাংলাদেশি কারখানার জন্য', 'For Bangladeshi factories')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs font-bangla">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
            <div className="font-semibold text-slate-900 dark:text-white">{t('পণ্যের তথ্য', 'Product details')}</div>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t('ছবি, বিবরণ এবং উৎপাদন সক্ষমতা যোগ করুন।', 'Add photos, descriptions, and production capacity.')}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
            <div className="font-semibold text-slate-900 dark:text-white">{t('বাজার ও বায়ার', 'Markets and demo profiles')}</div>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t('গন্তব্য বাজার ও সম্ভাব্য ক্রেতা দেখুন।', 'Review destination markets and clearly labelled demo profiles.')}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
            <div className="font-semibold text-slate-900 dark:text-white">{t('কার্বন হিসাব', 'Carbon estimate')}</div>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t('বিদ্যুৎ বিল থেকে নির্গমনের হিসাব দেখুন।', 'Review an emissions estimate from utility data.')}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
            <div className="font-semibold text-slate-900 dark:text-white">{t('দর ও চুক্তি', 'Price and draft terms')}</div>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t('এফওবি দর ও রপ্তানি নথি প্রস্তুত করুন।', 'Prepare an FOB price and export document drafts.')}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
            <div className="font-semibold text-slate-900 dark:text-white">{t('তথ্যের গোপনীয়তা', 'Privacy')}</div>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t('সংবেদনশীল তথ্য সুরক্ষায় সহায়তা পান।', 'Review text before sharing sensitive details.')}</p>
          </div>
        </div>
      </motion.section>

      {/* Multidisciplinary Team & Advisory Board */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-bangla mt-1">
              {t('আমাদের টিম', 'Our team')}
            </h2>
          </div>
          <span className="px-3 py-1 rounded-md text-xs font-semibold bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-neutral)]">
            {t('টিমের কাজ', 'Team roles')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Leader, Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Khadija Tull Khushbu</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Md Rifat Khan</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">MD Badsha Miah</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Md Sharif Foysal Shoron</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Md Ahthasham Rasul Alif</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">Team EquiSaaS</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Abu Hurayra</div>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 space-y-4 text-sm">
          <h3 className="font-semibold text-slate-900 dark:text-white font-bangla">
            {t('ক্যাটালগ, ডেমো ব্যবহারকারী, ভূমিকা ও ব্যবসায়িক মডেল', 'Catalog, demo users, roles, and business model')}
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 text-slate-700 dark:text-slate-300 font-bangla leading-relaxed">
            <li>{t('ক্যাটালগে ৮৬টি খাত ও নিশ আছে, যার মধ্যে তাজা সবজি ও আলুর পণ্য।', 'The catalog covers 86 sectors and niches, including fresh vegetables and potato products.')}</li>
            <li>{t('১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত। এগুলো বাস্তব ক্রেতা, যোগাযোগ বা অর্ডার নয়।', 'There are 128 demo users, each labelled demo. They are not real buyers, contacts, or orders.')}</li>
            <li>{t('ছয়টি ব্যবহারকারী ভূমিকা: উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর। অ্যাডমিন এই গণনায় নেই।', 'Six user roles: producer, new exporter, licensed exporter, factory owner, verified buyer, and compliance auditor. Admin is not counted.')}</li>
            <li>{t('ব্যবসায়িক মডেল: মাসে ১,০০০ টাকা এবং সফল চালানে ১%। কোনো চার্জের আগে বিলিংয়ের ভিত্তি লিখিতভাবে নিশ্চিত করতে হবে।', 'Business model: 1,000 BDT per month plus 1% on a successful shipment. The billing basis must be confirmed in writing before any charge.')}</li>
            <li>{t('উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।', 'Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.')}</li>
            <li>{t('দর, শুল্ক, কার্বন ও মার্জিনের সংখ্যা আনুমানিক হিসাব হিসেবে চিহ্নিত থাকবে।', 'Price, tariff, carbon, and margin figures are labelled as estimates.')}</li>
          </ul>
          <nav aria-label={t('সম্পর্কিত পাতা', 'Related pages')} className="flex flex-wrap gap-3 font-bangla">
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/services/producers">{t('উৎপাদক সেবা', 'Producer service')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/services/license">{t('লাইসেন্স পরামর্শ', 'License consultancy')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/services/buyers">{t('ক্রেতা সংযোগ', 'Buyer connection')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/docs">{t('নির্দেশিকা', 'Docs')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/pitch-deck">{t('পিচ ডেক', 'Pitch deck')}</Link>
            {user && <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/profile">{t('আমার প্রোফাইল', 'My profile')}</Link>}
          </nav>
        </div>
      </motion.section>

      {/* Ready to Test CTA */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="p-5 sm:p-12 rounded-2xl bg-[var(--color-night-panel)] border border-[var(--color-rule)] text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[var(--shadow-card-hover)]">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-semibold font-bangla">
            {t('রপ্তানির তথ্য ও নথির খসড়া গুছিয়ে নিন', 'Organize export details and document drafts')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 font-bangla leading-relaxed">
            {t(
              'পণ্যের তথ্য, বাজার-রেফারেন্স ও নথির খসড়া এক জায়গায় প্রস্তুত করুন। বায়ার যোগাযোগ ও চুক্তি আলাদাভাবে যাচাই ও সম্পন্ন করতে হবে।',
              'Prepare product details, market references, and document drafts in one workspace. Buyer contact and any contract must be verified and completed separately.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={protectedLink(user, '/ecosystem')}
            className="btn-primary text-xs py-3 px-6 shadow-sm flex items-center gap-2 font-bangla"
          >
            <span>{t('ইকোসিস্টেম দেখুন', 'Explore the ecosystem')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
          <Link
            to="/docs"
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 border border-white/20 text-xs font-semibold transition-colors font-bangla"
          >
            <span>{t('ব্যবহার নির্দেশিকা', 'Read the guide')}</span>
          </Link>
        </div>
      </motion.section>

    </div>
  );
};
