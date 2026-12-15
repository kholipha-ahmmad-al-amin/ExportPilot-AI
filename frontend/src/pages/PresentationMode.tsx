import React, { useState, useEffect } from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {Play, Pause, RotateCcw, ArrowRight} from 'lucide-react';

export const PresentationMode: React.FC = () => {
  const { t } = useAuth();
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [isRunning, setIsRunning] = useState(false);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((s) => s - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  // Determine active segment based on seconds elapsed (180 - secondsLeft)
  const elapsed = 180 - secondsLeft;
  useEffect(() => {
    if (elapsed < 30) setActiveSegmentIndex(0);
    else if (elapsed < 60) setActiveSegmentIndex(1);
    else if (elapsed < 120) setActiveSegmentIndex(2);
    else if (elapsed < 150) setActiveSegmentIndex(3);
    else setActiveSegmentIndex(4);
  }, [elapsed]);

  const segments = [
    {
      time: '0:00 - 0:30',
      title: t('সমস্যা: রপ্তানির কাজে তথ্য ও নিয়ম সামলানো', 'Problem: managing export information and requirements'),
      talking_points: [
        t('রপ্তানির আগে পণ্য, উৎপাদন, বাজার ও চালানের তথ্য একসঙ্গে গুছিয়ে নিতে হয়।', 'Product, production, market, and shipment details must be organized before export.'),
        t('HS কোড, শুল্ক, উৎপত্তির নিয়ম ও ক্রেতার শর্ত পণ্য ও গন্তব্যভেদে বদলায়।', 'HS codes, tariffs, origin rules, and buyer terms vary by product and destination.'),
        t('অনেক কারখানার জন্য প্রয়োজনীয় তথ্য ও নথির খসড়া প্রস্তুত করা সময়সাপেক্ষ।', 'Preparing the required details and document drafts takes time for many factories.')
      ],
      quick_action: { label: t('নমুনা হিসাব দেখুন', 'View the illustrative estimate'), link: '/#business-model' }
    },
    {
      time: '0:30 - 1:00',
      title: t('সমাধান: এক্সপোর্টপাইলট এআই', 'Solution: ExportPilot AI'),
      talking_points: [
        t('ক্যাটালগে ৮৬টি খাত ও নিশ আছে, যার মধ্যে তাজা সবজি ও আলুর পণ্য।', 'The catalog covers 86 sectors and niches, including fresh vegetables and potato products.'),
        t('ছয়টি ব্যবহারকারী ভূমিকা: উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর। অ্যাডমিন এই গণনায় নেই।', 'Six user roles: producer, new exporter, licensed exporter, factory owner, verified buyer, and compliance auditor. Admin is not counted.'),
        t('১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত। এগুলো বাস্তব ক্রেতা বা অর্ডার নয়।', 'The 128 demo users are labelled demo. They are not real buyers or orders.')
      ],
      quick_action: { label: t('ইকোসিস্টেম দেখুন', 'Explore the ecosystem'), link: '/ecosystem' }
    },
    {
      time: '1:00 - 2:00',
      title: t('নমুনা কাজ: পণ্যের রপ্তানি প্রস্তুতি', 'Example: preparing a product for export'),
      talking_points: [
        t('পণ্যের ছবি ও বিবরণ থেকে প্রাথমিক শ্রেণিবিন্যাস পরামর্শ দেখুন। চূড়ান্ত কোড যাচাই করুন।', 'Review a suggested classification from the product photo and description. Confirm the final code.'),
        t('উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।', 'Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.'),
        t('বিদ্যুৎ বিল ও উৎপাদনের পরিমাণ দিলে আনুমানিক নির্গমন হিসাব দেখুন।', 'Review an emissions estimate from utility and production data.'),
        t('প্রফর্মা ইনভয়েস ও বার্তার খসড়া তৈরি করে সব তথ্য যাচাই করুন।', 'Prepare proforma invoice and message drafts, then check every detail.')
      ],
      quick_action: { label: t('ব্যবহার নির্দেশিকা', 'Read the guide'), link: '/docs' }
    },
    {
      time: '2:00 - 2:30',
      title: t('তথ্যের গোপনীয়তা ও ব্যবহার', 'Information privacy and use'),
      talking_points: [
        t('পরিচিত ধরনের কিছু পরিচয় ও কর নম্বর বাণিজ্য পরামর্শের আগে আড়াল করা হয়।', 'Some recognized identity and tax number formats are masked before trade advice is requested.'),
        t('স্বয়ংক্রিয় শনাক্তকরণ সব ব্যক্তিগত তথ্য ধরতে পারে না। পাঠানোর আগে দেখে নিন।', 'Automatic detection may miss private details. Review text before sending.'),
        t('ভয়েস ব্যবহারে সম্মতি দিলে রেকর্ডিং কথায় রূপান্তরের জন্য বহিরাগত সেবায় পাঠানো হয়।', 'With consent, a voice recording is sent to an external service for transcription.')
      ],
      quick_action: { label: t('আমার প্রোফাইল', 'My profile'), link: '/profile' }
    },
    {
      time: '2:30 - 3:00',
      title: t('ব্যবসায়িক মডেল ও বর্তমান সীমা', 'Business model and current limits'),
      talking_points: [
        t('ব্যবসায়িক মডেল মাসে ১,০০০ টাকা ও প্রতি চালানে ১%। কোনো চার্জের আগে বিলিংয়ের ভিত্তি লিখিতভাবে নিশ্চিত করতে হবে।', 'The business model is 1,000 BDT per month plus 1% per shipment. The billing basis must be confirmed in writing before any charge.'),
        t('ক্যালকুলেটরের ফল আনুমানিক হিসাব, নিশ্চিত মুনাফা নয়।', 'Calculator results are estimates, not guaranteed profit.'),
        t('বর্তমান সংস্করণে পেমেন্ট নিষ্পত্তি বা লাইভ চালান ট্র্যাকিং নেই।', 'This version has no payment settlement or live shipment tracking.')
      ],
      quick_action: { label: t('পিচ ডেক দেখুন', 'View pitch deck'), link: '/pitch-deck' }
    }
  ];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 motion-safe:animate-fade-in">
      
      {/* Pitch Timer Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-night-panel)] border border-[var(--color-rule)] shadow-[var(--shadow-card-hover)] flex flex-col md:flex-row md:items-center justify-between gap-6 text-[var(--color-on-dark)]">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
            {t('তিন মিনিটের পিচ', 'Three-minute pitch')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white mt-1">
            ExportPilot AI
          </h1>
          <p className="text-xs text-slate-200 mt-1 font-bangla">
            {t(
              'তিন মিনিটের উপস্থাপনার জন্য বিষয়গুলো সময় অনুযায়ী সাজানো হয়েছে।',
              'A timed outline for a three-minute presentation.'
            )}
          </p>
        </div>

        {/* Stopwatch Display */}
        <div className="flex flex-wrap items-center gap-4 bg-black/25 p-4 rounded-xl border border-white/15">
          <div className="text-center">
            <div role="timer" aria-label={t('বাকি সময়', 'Time remaining')} className={`text-3xl sm:text-4xl font-semibold font-mono ${secondsLeft < 30 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {formatTime(secondsLeft)}
            </div>
            <div className="text-[11px] text-[var(--color-on-dark-muted)] font-semibold">
              {isRunning ? t('চলছে', 'Running') : secondsLeft === 0 ? t('শেষ', 'Time up') : t('বিরতি', 'Paused')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsRunning(!isRunning)}
              aria-label={isRunning ? t('টাইমার থামান', 'Pause Pitch Timer') : t('টাইমার শুরু করুন', 'Start Pitch Timer')}
              className={`min-h-[44px] min-w-[44px] p-3 rounded-lg font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white text-xs flex items-center justify-center transition-colors shadow-sm ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {isRunning ? <Pause className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5 ms-0.5 rtl:rotate-180" aria-hidden="true" />}
            </button>
            <button
              onClick={() => { setIsRunning(false); setSecondsLeft(180); }}
              aria-label={t('টাইমার রিসেট করুন', 'Reset Pitch Timer')}
              className="min-h-[44px] min-w-[44px] p-3 rounded-lg bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white hover:bg-slate-700 text-slate-300 transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Pitch Video Embed */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white font-bangla mt-0.5">
              {t('উপস্থাপনার ফিল্ম', 'Presentation film')}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-bangla">
              {t(
                'ফিল্মটি আলাদা ট্যাবে খুলবে। সংখ্যা ও দাবি এই পাতার হালনাগাদ তথ্যের সঙ্গে মিলিয়ে দেখুন।',
                'The film opens in a separate tab. Check any figures or claims against the current information on this page.'
              )}
            </p>
          </div>
          <a
            href="https://youtu.be/fHR5ZNmKrxU"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>{t('ফিল্ম খুলুন', 'Open the film')}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 5 Structured Segments Timeline */}
      <div className="space-y-4">
        {segments.map((seg, idx) => {
          const isActive = activeSegmentIndex === idx;
          return (
            <div
              key={idx}
              aria-current={isActive ? 'step' : undefined}
              className={`rounded-xl border p-5 transition-colors shadow-sm ${
                isActive
                  ? 'bg-emerald-50/60 dark:bg-slate-900 border-2 border-emerald-600 shadow-sm'
                  : 'bg-white dark:bg-slate-950/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`px-2.5 py-1 rounded font-mono text-xs font-semibold ${
                    isActive ? 'bg-emerald-600 text-white dark:text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    {seg.time}
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">{seg.title}</h3>
                </div>

                <Link
                  to={seg.quick_action.link}
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300"
                >
                  <span>{seg.quick_action.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>

              <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 font-bangla">
                {seg.talking_points.map((pt, pidx) => (
                  <li key={pidx} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-emerald-600 dark:text-emerald-400 font-semibold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 shadow-sm space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white font-bangla">
          {t('দলের নাম About পাতায়', 'The team is on the About page')}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla">
          {t(
            'এই উপস্থাপনা AIBC 2026 পর্যালোচনার জন্য সাজানো। সেটা কোনো সরকারি সনদ নয়।',
            'This presentation is prepared for the AIBC 2026 review. That is not an official certificate.'
          )}
        </p>
        <Link to="/about" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          <span>{t('About পাতা', 'About page')}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </section>

    </div>
  );
};
