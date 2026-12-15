import React from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {ShieldCheck, CheckCircle2, ArrowRight} from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
  const { t } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{t('তথ্য ব্যবহারের বিবরণ', 'Privacy information')}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight font-bangla">
          {t('গোপনীয়তা ও তথ্য ব্যবহারের নীতিমালা', 'Privacy and data use')}
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
          {t(
            'কিছু পরিচিত সংবেদনশীল নম্বর বাণিজ্য পরামর্শের আগে আড়াল করা হয়। ভয়েস ব্যবহারে সম্মতি দিলে রেকর্ডিং কথায় রূপান্তরের জন্য বহিরাগত সেবায় পাঠানো হয়।',
            'Some recognized sensitive numbers are masked before trade advice is requested. If you consent to voice transcription, the recording is sent to an external service.'
          )}
        </p>

        <div className="flex items-center justify-center gap-4 text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1">
          <span>{t('হালনাগাদ: ১৫ ডিসেম্বর ২০২৬', 'Updated: December 15, 2026')}</span>
          <span>•</span>
          <span>{t('বর্তমান তথ্য ব্যবহার', 'Current data use')}</span>
        </div>
      </div>

      <aside className="max-w-3xl border-s-4 border-emerald-700 bg-white px-5 py-4 text-sm leading-7 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
        {t(
          'এই পাতা তথ্য কীভাবে জমা, আড়াল ও রাখা হয় তা বলে। সেবার শর্ত আলাদা পাতায়।',
          'This page says how information is collected, masked, and kept. The service terms are a separate page.'
        )}
      </aside>

      {/* Detailed Articles */}
      <div className="space-y-6">
        
        {/* Article 1 */}
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('১. কী তথ্য জমা হয়', '1. Information we collect')}</span>
          </h2>
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            <p>
              {t(
                'রপ্তানির কাজ প্রস্তুত করতে আপনার দেওয়া কারখানা, পণ্য ও যোগাযোগের তথ্য ব্যবহার করা হয়। এর মধ্যে থাকতে পারে:',
                'We use the factory, product, and contact details you provide to prepare export materials. These can include:'
              )}
            </p>
            <ul className="list-disc space-y-1 ps-5 text-slate-700 dark:text-slate-300 text-xs">
              <li>{t('কারখানা বা প্রতিষ্ঠানের বাণিজ্যিক নাম, রপ্তানি উন্নয়ন ব্যুরো নিবন্ধন ও ব্যবসায়িক ইমেইল।', 'Factory or business name, Export Promotion Bureau registration, and business email.')}</li>
              <li>{t('পণ্যের ছবি, উপাদান এবং মাপের বিবরণ।', 'Product photos, materials, and measurements.')}</li>
              <li>{t('কার্বন হিসাবের জন্য বিদ্যুৎ বিল ও উৎপাদনের পরিমাণ।', 'Utility bills and production volume for an emissions estimate.')}</li>
              <li>{t('আপনার কর্মক্ষেত্রে নিরাপদে প্রবেশের জন্য ব্যবহৃত অ্যাকাউন্ট সেশন।', 'Account sessions used to provide access to your workspace.')}</li>
              <li>{t('আপনার ভূমিকা ও ঐচ্ছিক প্রোফাইল ছবি। ছয়টি ব্যবহারকারীর ভূমিকা হলো উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর। অ্যাডমিন প্ল্যাটফর্মের দিক।', 'Your role and optional profile photo. The six user roles are producer, new exporter, licensed exporter, factory owner, verified buyer, and compliance auditor. Admin is the platform side, not a client role.')}</li>
              <li>{t('১২৮ জন ডেমো ব্যবহারকারীর প্রোফাইল ডেমো হিসেবে চিহ্নিত নমুনা রেকর্ড। এগুলোকে বাস্তব ব্যক্তি, ক্রেতা বা যোগাযোগ হিসেবে ধরা যাবে না।', 'The 128 demo user profiles are sample records labelled demo. They must not be treated as real people, buyers, or contacts.')}</li>
            </ul>
          </div>
        </section>

        {/* Article 2 */}
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('২. সংবেদনশীল তথ্য আড়াল', '2. How sensitive details are hidden')}</span>
          </h2>
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            <p>
              {t(
                'জাতীয় পরিচয়পত্র, টিআইএন, বিন ও ফোন নম্বরের পরিচিত ধরন প্রস্তাব তৈরির আগে গোপন করা হয়। স্বয়ংক্রিয় শনাক্তকরণ সব ধরনের ব্যক্তিগত তথ্য ধরতে পারে না, তাই পাঠানোর আগে তথ্য যাচাই করুন।',
                'Recognized national ID, tax, business, and phone number formats are masked before a proposal is prepared. Automatic masking may not catch every private detail, so review information before sending.'
              )}
            </p>
          </div>
        </section>

        {/* Article 3 */}
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('৩. ব্রাউজারে কী থাকে', '3. What the browser stores')}</span>
          </h2>
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            <p>
              {t(
                'এই সাইটে আপনার ভাষা ও থিমের পছন্দ ব্রাউজারে সংরক্ষিত থাকে।',
                'Your language and theme preferences are stored in your browser.'
              )}
            </p>
          </div>
        </section>

        {/* Article 4 */}
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('৪. বহিরাগত সেবা', '4. External services')}</span>
          </h2>
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            <p>
              {t(
                'বাণিজ্য পরামর্শের অনুরোধে পরিচিত সংবেদনশীল নম্বর আড়াল করে কনফিগার করা এআই সেবায় পাঠানো হতে পারে। ভয়েস থেকে লেখা তৈরি করতে সম্মতি দেওয়ার পর রেকর্ডিং বহিরাগত ভয়েস সেবায় পাঠানো হয়। প্রয়োজনের অতিরিক্ত ব্যক্তিগত বা আর্থিক তথ্য দেবেন না।',
                'For a requested trade-advice response, text with recognized sensitive numbers masked may be sent to the configured AI service. Voice recordings are sent to an external transcription service only after you consent. Do not provide unnecessary personal or financial details.'
              )}
            </p>
            <p>
              {t(
                'নির্দিষ্ট সেবাগুলো হলো: কথা থেকে লেখা তৈরির জন্য Deepgram (মার্কিন যুক্তরাষ্ট্র), এবং বাণিজ্য পরামর্শের জন্য Microsoft Azure OpenAI অথবা Google Gemini। ভয়েস রেকর্ডিং আড়াল করা সম্ভব নয়, তাই রেকর্ডিংয়ের আগে সম্মতি নেওয়া হয়। লেখা আকারের বাণিজ্য পরামর্শ পাঠানোর আগে পরিচিত ধরনের পরিচয় ও কর নম্বর আড়াল করা হয়, তবে স্বয়ংক্রিয় আড়াল সব তথ্য ধরতে নাও পারে।',
                'The named services are: Deepgram (United States) for speech transcription, and Microsoft Azure OpenAI or Google Gemini for trade advice. Voice audio cannot be masked before transcription, which is why consent is requested first. Text sent for trade advice masks recognized identity and tax number formats before dispatch, but automatic masking can miss details.'
              )}
            </p>
          </div>
        </section>

        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('৫. কতদিন রাখা হয়', '5. How long information is kept')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            {t(
              'অ্যাকাউন্ট, কারখানা ও খসড়া নথি অ্যাকাউন্ট চালু থাকলে রাখা হয়। নিজে মুছে ফেলার বোতাম এই সংস্করণে নেই। রাখা বন্ধ করতে চাইলে নিচের যোগাযোগ ব্যবহার করুন।',
              'Account, factory, and draft records stay while the account is open. This version has no self-service delete button. Use the contact below to ask for a record to be removed.'
            )}
          </p>
        </section>

        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('৬. কুকি', '6. Cookies')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            {t(
              'লগইন একটি HTTP-only সেশন কুকি ব্যবহার করে। ভাষা ও দিন বা রাতের পছন্দ ব্রাউজারের স্থানীয় স্টোরেজে থাকে। বিজ্ঞাপন কুকি বা তৃতীয় পক্ষের ট্র্যাকার বসানো হয় না।',
              'Sign-in uses an HTTP-only session cookie. Language and day or night preference stay in the browser. Advertising cookies and third-party trackers are not set.'
            )}
          </p>
        </section>

        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{t('৭. যোগাযোগ', '7. Contact')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            {t(
              'তথ্য রাখা বা সরানোর অনুরোধ পাঠান equisaas-bd.com-এ। এই পাতা একটি পণ্যের বর্ণনা, আদালতের আইনি মতামত নয়।',
              'Send a request about keeping or removing a record through equisaas-bd.com. This page describes the product. It is not a legal opinion.'
            )}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bangla">
            {t(
              'ব্যবসায়িক মডেল মাসে ১,০০০ টাকা ও প্রতি চালানে ১%। এই সংস্করণে পেমেন্ট তথ্য নেওয়া হয় না। বিলিং চালু হলে কোন তথ্য লাগবে তা আগে জানানো হবে।',
              'The business model is 1,000 BDT per month plus 1% per shipment. This version does not collect payment details. If billing starts, the information needed will be explained first.'
            )}
          </p>
          <nav aria-label={t('সম্পর্কিত পাতা', 'Related pages')} className="flex flex-wrap gap-3 text-sm font-bangla">
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/profile">{t('আমার প্রোফাইল', 'My profile')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/ecosystem">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
            <Link className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline" to="/docs">{t('নির্দেশিকা', 'Docs')}</Link>
          </nav>
        </section>

      </div>

      {/* Bottom CTA */}
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-bangla">
            {t('তথ্য গোপন রাখার নমুনা দেখুন', 'Review the privacy preview')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-bangla">
            {t('নমুনা তথ্য দিয়ে দেখুন কোন পরিচয়তথ্য গোপন রাখা হয়।', 'Use sample information to see which personal details are hidden.')}
          </p>
        </div>
        <Link
          to="/security"
          className="btn-primary text-xs py-2.5 px-5 flex items-center gap-2 shrink-0 font-bangla"
        >
          <span>{t('সিকিউরিটি ল্যাব চালু করুন', 'Open Security Lab')}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>

    </div>
  );
};
