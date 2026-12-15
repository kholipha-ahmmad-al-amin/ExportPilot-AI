import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getSeoRoute } from '../components/SeoManager';
import { getSeoLandingPage, SEO_LANDING_PAGES, SeoPageKind } from '../data/seoLandingPages';
import { protectedLink, roleHome } from '../lib/access';

interface ProgrammaticLandingPageProps {
  kind: SeoPageKind;
}

const PRODUCT_IMAGES: Record<string, { src: string; bn: string; en: string }> = {
  'jute-tote': { src: '/images/ecosystem/product-jute-tossa.svg', bn: 'পাটের আঁশ', en: 'Jute fiber' },
  'denim-jacket': { src: '/images/ecosystem/product-garment-accessories.svg', bn: 'পোশাকের আনুষঙ্গিক', en: 'Garment accessories' },
  'leather-boot': { src: '/images/ecosystem/product-leather-wallet.svg', bn: 'চামড়াজাত পণ্য', en: 'Leather goods' },
  'pineapple-fiber': { src: '/images/ecosystem/product-pineapple-fiber.svg', bn: 'আনারসের পাতার আঁশ', en: 'Pineapple leaf fiber' },
  'fresh-potato': { src: '/images/ecosystem/product-fresh-potato.svg', bn: 'তাজা আলু', en: 'Fresh potato' },
};

const LOCATION_IMAGES: Record<string, { src: string; bn: string; en: string }> = {
  savar: { src: '/images/ecosystem/product-jute-tossa.svg', bn: 'পাটের আঁশ', en: 'Jute fiber' },
  gazipur: { src: '/images/ecosystem/product-garment-accessories.svg', bn: 'পোশাকের আনুষঙ্গিক', en: 'Garment accessories' },
  bogura: { src: '/images/ecosystem/product-seeds-potato.svg', bn: 'আলু ও বীজজাত পণ্য', en: 'Potato and seed products' },
  chattogram: { src: '/images/ecosystem/product-processed-food.svg', bn: 'প্রক্রিয়াজাত খাদ্যপণ্য', en: 'Processed food products' },
};

const SECTOR_IMAGES: Record<string, { src: string; bn: string; en: string }> = {
  garments: { src: '/images/ecosystem/product-garment-accessories.svg', bn: 'পোশাকের আনুষঙ্গিক', en: 'Garment accessories' },
  jute: { src: '/images/ecosystem/product-jute-tossa.svg', bn: 'পাটের আঁশ', en: 'Jute fiber' },
  leather: { src: '/images/ecosystem/product-leather-wallet.svg', bn: 'চামড়াজাত পণ্য', en: 'Leather goods' },
  'agro-processing': { src: '/images/ecosystem/product-processed-food.svg', bn: 'প্রক্রিয়াজাত খাদ্যপণ্য', en: 'Processed food products' },
  'fresh-vegetables': { src: '/images/ecosystem/product-tomato.svg', bn: 'তাজা সবজি', en: 'Fresh vegetables' },
};

export const ProgrammaticLandingPage: React.FC<ProgrammaticLandingPageProps> = ({ kind }) => {
  const { slug = '' } = useParams();
  const { t, user } = useAuth();
  const workspacePath = user ? roleHome(user.role) : '/register';
  const heroImage = kind === 'product' ? PRODUCT_IMAGES[slug] : kind === 'sector' ? SECTOR_IMAGES[slug] : undefined;
  const placeImage = kind === 'location' ? LOCATION_IMAGES[slug] : undefined;
  const page = getSeoLandingPage(kind, slug);

  if (!page) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('পাতাটি পাওয়া যায়নি', 'Page not found')}</h1>
        <p className="text-slate-600 dark:text-slate-300">{t('ঠিকানা মিলিয়ে আবার চেষ্টা করুন।', 'Check the address and try again.')}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary inline-flex min-h-[44px] items-center gap-2">
            {t('হোমে ফিরুন', 'Return home')} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
          <Link to={protectedLink(user, '/ecosystem')} className="btn-secondary inline-flex min-h-[44px] items-center gap-2">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
          <Link to="/docs" className="btn-secondary inline-flex min-h-[44px] items-center gap-2">{t('নির্দেশিকা', 'Docs')}</Link>
        </div>
      </section>
    );
  }

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-emerald-700 dark:hover:text-emerald-400">
          {t('হোম', 'Home')}
        </Link>
        <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span aria-current="page">{t(page.heading.bn, page.heading.en)}</span>
      </nav>

      <header className={kind === 'location' ? 'grid items-start gap-6 lg:grid-cols-[1fr_18rem]' : 'max-w-4xl space-y-5'}>
        <div className="space-y-5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white font-bangla leading-tight">
            {t(page.heading.bn, page.heading.en)}
          </h1>
          {heroImage && (
            <img
              src={heroImage.src}
              alt={t(heroImage.bn, heroImage.en)}
              width="640"
              height="640"
              loading="lazy"
              decoding="async"
              className="h-56 w-full rounded-2xl object-cover sm:h-80"
            />
          )}
          <p className="text-base sm:text-lg leading-8 text-slate-700 dark:text-slate-300 font-bangla max-w-3xl">
            {t(page.lead.bn, page.lead.en)}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={workspacePath} className="btn-primary inline-flex min-h-[44px] items-center gap-2">
              {user ? t('কাজের ঘর খুলুন', 'Open workspace') : t('অ্যাকাউন্ট তৈরি করুন', 'Create an account')} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link to="/docs" className="btn-secondary inline-flex min-h-[44px] items-center gap-2">
              {t('ব্যবহার নির্দেশিকা', 'Read the guide')}
            </Link>
            <Link to={protectedLink(user, '/ecosystem')} className="btn-secondary inline-flex min-h-[44px] items-center gap-2">
              {t('৮৬টি খাত ও নিশ দেখুন', 'Explore 86 sectors and niches')}
            </Link>
            <Link to="/pitch-deck" className="btn-secondary inline-flex min-h-[44px] items-center gap-2">
              {t('পিচ ডেক', 'Pitch deck')}
            </Link>
            {user && (
              <Link to="/profile" className="btn-secondary inline-flex min-h-[44px] items-center gap-2">
                {t('আমার প্রোফাইল', 'My profile')}
              </Link>
            )}
          </div>
        </div>
        {placeImage && (
          <img
            src={placeImage.src}
            alt={t(placeImage.bn, placeImage.en)}
            width="640"
            height="640"
            loading="lazy"
            decoding="async"
            className="h-56 w-full rounded-2xl object-cover lg:h-72"
          />
        )}
      </header>

      {kind === 'location' ? (
        <section aria-labelledby="place-notes" className="space-y-3">
          <h2 id="place-notes" className="text-sm font-semibold text-slate-900 dark:text-white font-bangla">
            {t(page.sectionHeading.bn, page.sectionHeading.en)}
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {page.points.map((point) => (
              <p key={point.en} className="rounded-2xl border border-slate-200 bg-[#F4F0E6] p-5 text-sm leading-6 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 font-bangla">
                {t(point.bn, point.en)}
              </p>
            ))}
          </div>
        </section>
      ) : kind === 'sector' ? (
        <section aria-labelledby="programmatic-details" className="space-y-5">
          <h2 id="programmatic-details" className="text-xl font-semibold text-slate-900 dark:text-white font-bangla">
            {t(page.sectionHeading.bn, page.sectionHeading.en)}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {page.points.map((point) => (
              <li key={point.en} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 font-bangla">
                {t(point.bn, point.en)}
              </li>
            ))}
          </ul>
        </section>
      ) : (
      <motion.section
        aria-labelledby="programmatic-details"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-9 lg:grid-cols-[1.1fr_0.9fr]"
      >
        <div className="space-y-4">
          <h2 id="programmatic-details" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-bangla">
            {t(page.sectionHeading.bn, page.sectionHeading.en)}
          </h2>
          <p className="text-sm sm:text-base leading-7 text-slate-700 dark:text-slate-300 font-bangla">
            {t(page.sectionBody.bn, page.sectionBody.en)}
          </p>
        </div>
        <ul className="space-y-3">
          {page.points.map((point) => (
            <li key={point.en} className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-300 font-bangla">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
              <span>{t(point.bn, point.en)}</span>
            </li>
          ))}
        </ul>
      </motion.section>
      )}

      <motion.section
        aria-labelledby="related-guides"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
        className="space-y-5"
      >
        <h2 id="related-guides" className="text-xl font-bold text-slate-900 dark:text-white font-bangla">
          {t('সম্পর্কিত নির্দেশিকা', 'Related guides')}
        </h2>
        {page.related.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-sm text-slate-600 dark:text-slate-300 font-bangla">
            {t('এই পাতার জন্য সম্পর্কিত নির্দেশিকা এখনো যোগ করা হয়নি।', 'No related guides have been added for this page yet.')}{' '}
            <Link to="/docs" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">{t('সব নির্দেশিকা দেখুন', 'Browse all guides')}</Link>
          </p>
        ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {page.related.map((path) => {
            const related = getSeoRoute(path);
            const seoPage = SEO_LANDING_PAGES.find((item) => `/${item.kind === 'location' ? 'locations' : item.kind === 'sector' ? 'sectors' : item.kind === 'feature' ? 'features' : 'products'}/${item.slug}` === path);
            const fallback = path === '/ecosystem'
              ? t('ইকোসিস্টেম', 'Ecosystem')
              : path === '/docs'
              ? t('ব্যবহার নির্দেশিকা', 'User guide')
              : path === '/pitch-deck'
              ? t('পিচ ডেক', 'Pitch deck')
              : path === '/profile'
              ? t('আমার প্রোফাইল', 'My profile')
              : seoPage
              ? t(seoPage.heading.bn, seoPage.heading.en)
              : path;
            return (
              <li key={path}>
                <Link to={path} className="group flex min-h-[44px] h-full items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800 transition-colors hover:border-emerald-300 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-800 dark:hover:text-emerald-300">
                  <span>{related?.title || fallback}</span>
                  <ChevronRight className="ms-3 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        )}
      </motion.section>
    </article>
  );
};

export default ProgrammaticLandingPage;
