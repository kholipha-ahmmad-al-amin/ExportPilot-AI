import React, { useState, useEffect, useMemo } from 'react';
import {useSearchParams, Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {CANONICAL_DOCS_DATA, DocSection} from '../data/canonicalDocsData';
import {Search, Copy, Check, ChevronRight, ChevronLeft, Shield, ArrowUpRight, Menu, X, AlertTriangle, Lightbulb, CheckCircle2, Bookmark} from 'lucide-react';

export const DocsViewer: React.FC = () => {
  const { t, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active section tracking from URL query or default to 'overview'
  const activeSectionId = searchParams.get('topic') || 'overview';
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<string | null>(null);

  // Group sections by category
  const categories = useMemo(() => {
    const map = new Map<string, { categoryBn: string; categoryEn: string; sections: DocSection[] }>();
    CANONICAL_DOCS_DATA.forEach((sec) => {
      const key = sec.categoryEn;
      if (!map.has(key)) {
        map.set(key, { categoryBn: sec.categoryBn, categoryEn: sec.categoryEn, sections: [] });
      }
      map.get(key)!.sections.push(sec);
    });
    return Array.from(map.values());
  }, []);

  // Filter sections by search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase();

    return categories.map((cat) => {
      const matchedSections = cat.sections.filter((s) => {
        return (
          s.titleBn.toLowerCase().includes(q) ||
          s.titleEn.toLowerCase().includes(q) ||
          s.descriptionBn.toLowerCase().includes(q) ||
          s.descriptionEn.toLowerCase().includes(q) ||
          s.subsections.some(
            (sub) =>
              sub.headingBn.toLowerCase().includes(q) ||
              sub.headingEn.toLowerCase().includes(q) ||
              sub.contentBn.toLowerCase().includes(q) ||
              sub.contentEn.toLowerCase().includes(q)
          )
        );
      });
      return { ...cat, sections: matchedSections };
    }).filter((cat) => cat.sections.length > 0);
  }, [categories, searchQuery]);

  // Active section data
  const activeSection = useMemo(() => {
    return CANONICAL_DOCS_DATA.find((s) => s.id === activeSectionId) || CANONICAL_DOCS_DATA[0];
  }, [activeSectionId]);

  // Section index for pagination
  const currentIndex = CANONICAL_DOCS_DATA.findIndex((s) => s.id === activeSection.id);
  const prevSection = currentIndex > 0 ? CANONICAL_DOCS_DATA[currentIndex - 1] : null;
  const nextSection = currentIndex < CANONICAL_DOCS_DATA.length - 1 ? CANONICAL_DOCS_DATA[currentIndex + 1] : null;

  const selectSection = (id: string) => {
    setSearchParams({ topic: id });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyCode = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeIndex(id);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
    } catch {
      setCopiedCodeIndex(null);
    }
  };

  // Scroll to hash on load, and close the mobile drawer whenever the topic
  // changes (covers browser navigation, not just sidebar taps).
  useEffect(() => {
    setMobileMenuOpen(false);
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [activeSectionId]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">

      {/* Top Docs Sub-Header */}
      <div className="sticky top-16 z-40 backdrop-blur-md bg-white/90 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-2.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-h-[44px] min-w-[44px] p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-colors"
              aria-label={t('ডকুমেন্টেশন নেভিগেশন খুলুন বা বন্ধ করুন', 'Toggle documentation navigation')}
              aria-expanded={mobileMenuOpen}
              aria-controls="docs-mobile-nav"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">Docs</span>
              <span>/</span>
              <span className="hidden sm:inline font-bangla text-slate-700 dark:text-slate-300">
                {t(activeSection.categoryBn, activeSection.categoryEn)}
              </span>
              <span className="hidden sm:inline">/</span>
              <span className="text-slate-900 dark:text-white font-semibold font-bangla truncate max-w-[200px]">
                {t(activeSection.titleBn, activeSection.titleEn)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <nav aria-label={t('সম্পর্কিত পাতা', 'Related pages')} className="flex flex-wrap items-center gap-2 font-bangla">
              <Link to="/ecosystem" className="btn-secondary text-xs px-3 py-2 min-h-[44px] flex items-center gap-1">
                <span>{t('ইকোসিস্টেম', 'Ecosystem')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
              <Link to="/pitch-deck" className="btn-secondary text-xs px-3 py-2 min-h-[44px] flex items-center gap-1">
                <span>{t('পিচ ডেক', 'Pitch deck')}</span>
              </Link>
              {user && (
                <Link to="/profile" className="btn-primary text-xs px-3 py-2 min-h-[44px] flex items-center gap-1 shadow-sm">
                  <span>{t('আমার প্রোফাইল', 'My profile')}</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Documentation Three-Column Layout */}
      <div className="shell-page py-6 w-full flex-1 flex flex-col lg:flex-row gap-8">

        {/* Column 1: Left Navigation Sidebar */}
        <aside
          id="docs-mobile-nav"
          className={`lg:w-72 shrink-0 ${
            mobileMenuOpen
              ? 'fixed inset-x-0 top-28 bottom-[var(--shell-tab-space)] z-50 bg-white dark:bg-slate-950 p-6 overflow-y-auto border-e border-slate-200 dark:border-slate-800 shadow-xl'
              : 'hidden lg:block'
          }`}
        >
          <div className="sticky top-28 space-y-6">

            {/* Real-time Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5 pointer-events-none" aria-hidden="true" />
              <label htmlFor="docs-search" className="sr-only">
                {t('ডকুমেন্টেশনে খুঁজুন', 'Search documentation')}
              </label>
              <input
                id="docs-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('বিষয় খুঁজুন...', 'Search topics...')}
                className="w-full min-h-[44px] ps-10 pe-12 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors font-bangla shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label={t('অনুসন্ধান মুছুন', 'Clear search')}
                  className="absolute end-1 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <p aria-live="polite" className="sr-only">
              {searchQuery.trim()
                ? t(`${filteredCategories.reduce((sum, cat) => sum + cat.sections.length, 0)}টি বিষয় পাওয়া গেছে`, `${filteredCategories.reduce((sum, cat) => sum + cat.sections.length, 0)} topics found`)
                : ''}
            </p>
            {searchQuery.trim() && filteredCategories.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-600 dark:text-slate-300 font-bangla space-y-3">
                <p>{t('এই শব্দে কোনো নির্দেশিকা পাওয়া যায়নি। অন্য শব্দ লিখুন বা অনুসন্ধান মুছে ফেলুন।', 'No guide matches this search. Try another word or clear the search.')}</p>
                <button type="button" onClick={() => setSearchQuery('')} className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
                  {t('অনুসন্ধান মুছুন', 'Clear search')}
                </button>
              </div>
            )}

            {/* Navigation Category Groups */}
            <nav className="space-y-6" aria-label={t('ডকুমেন্টেশন সূচি', 'Documentation index')}>
              {filteredCategories.map((cat) => (
                <div key={cat.categoryEn} className="space-y-2">
                  <h3 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 font-bangla px-2 flex items-center gap-1.5">
                    <Bookmark className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>{t(cat.categoryBn, cat.categoryEn)}</span>
                  </h3>
                  <div className="space-y-1">
                    {cat.sections.map((sec) => {
                      const isActive = sec.id === activeSection.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => selectSection(sec.id)}
                          className={`w-full text-start px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between gap-2 min-h-tap ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800/80 shadow-sm'
                              : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900/80 border border-transparent'
                          }`}
                        >
                          <span className="font-bangla truncate">
                            {t(sec.titleBn, sec.titleEn)}
                          </span>
                          <span className={`text-[10px] font-mono shrink-0 ${isActive ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-slate-500'}`}>
                            {sec.readTime}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

          </div>
        </aside>

        {/* Column 2: Central Documentation Article Body */}
        <main className="flex-1 min-w-0 max-w-3xl space-y-8 animate-fade-in pb-16">

          {searchParams.get('topic') && !CANONICAL_DOCS_DATA.some((sec) => sec.id === searchParams.get('topic')) && (
            <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 font-bangla">
              {t('চাওয়া বিষয়টি পাওয়া যায়নি, তাই প্রথম নির্দেশিকা দেখানো হচ্ছে।', 'That topic was not found, so the first guide is shown instead.')}
            </p>
          )}

          {/* Article Header */}
          <div className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="badge badge-em text-[10px]">
                {t(activeSection.categoryBn, activeSection.categoryEn)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {activeSection.readTime} {t('পড়ার সময়', 'read')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-bangla">
              {t(activeSection.titleBn, activeSection.titleEn)}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-bangla">
              {t(activeSection.descriptionBn, activeSection.descriptionEn)}
            </p>
          </div>

          {/* Subsections */}
          <div className="space-y-10">
            {activeSection.subsections.map((sub, idx) => (
              <section key={sub.id} id={sub.id} className="space-y-4 scroll-mt-28">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-bangla flex items-center gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono text-sm">#</span>
                  <span>{t(sub.headingBn, sub.headingEn)}</span>
                </h2>

                {/* Callout Box if present */}
                {sub.callout && (
                  <div
                    className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed font-bangla ${
                      sub.callout.type === 'important'
                        ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/20 dark:border-rose-800/60 dark:text-rose-200'
                        : sub.callout.type === 'compliance'
                        ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/20 dark:border-amber-800/60 dark:text-amber-200'
                        : sub.callout.type === 'tip'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/20 dark:border-emerald-800/60 dark:text-emerald-200'
                        : 'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/20 dark:border-blue-800/60 dark:text-blue-200'
                    }`}
                  >
                    {sub.callout.type === 'important' && <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />}
                    {sub.callout.type === 'compliance' && <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />}
                    {sub.callout.type === 'tip' && <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />}
                    {sub.callout.type === 'note' && <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />}
                    <div>
                      <span className="font-bold block mb-1 text-[10px]">
                        {sub.callout.type}
                      </span>
                      <span>{t(sub.callout.textBn, sub.callout.textEn)}</span>
                    </div>
                  </div>
                )}

                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-bangla whitespace-pre-line">
                  {t(sub.contentBn, sub.contentEn)}
                </div>

                {/* Code Snippet if present */}
                {sub.codeSnippet && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 overflow-hidden shadow-sm dark:shadow-lg">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/80 text-xs font-mono text-slate-400">
                      <span>{sub.codeSnippet.language}</span>
                      <button
                        onClick={() => copyCode(sub.codeSnippet!.code, `${activeSection.id}-${idx}`)}
                        className="flex min-h-[44px] items-center gap-1.5 px-2.5 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 border border-slate-700 bg-slate-800 hover:text-white transition-colors"
                        title={t('কপি করুন', 'Copy to clipboard')}
                        aria-label={t('কোড কপি করুন', 'Copy code to clipboard')}
                      >
                        {copiedCodeIndex === `${activeSection.id}-${idx}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">{t('কপি হয়েছে', 'Copied')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t('কপি করুন', 'Copy')}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 text-xs font-mono text-emerald-200 overflow-x-auto leading-relaxed">
                      <code>{sub.codeSnippet.code}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Article Footer Pagination */}
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            {prevSection ? (
              <button
                onClick={() => selectSection(prevSection.id)}
                className="flex min-h-[44px] items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-start max-w-[48%] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <ChevronLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bangla">
                    {t('পূর্ববর্তী পাতা', 'Previous')}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white font-bangla truncate block">
                    {t(prevSection.titleBn, prevSection.titleEn)}
                  </span>
                </div>
              </button>
            ) : <div />}

            {nextSection && (
              <button
                onClick={() => selectSection(nextSection.id)}
                className="flex min-h-[44px] items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-end max-w-[48%] ms-auto shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bangla">
                    {t('পরবর্তী পাতা', 'Next')}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white font-bangla truncate block">
                    {t(nextSection.titleBn, nextSection.titleEn)}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}
          </div>

        </main>

        {/* Column 3: Right Sidebar Table of Contents */}
        <aside className="hidden xl:block w-56 shrink-0">
          <div className="sticky top-28 space-y-4">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 font-bangla flex items-center gap-1.5">
              <span>{t('এই পৃষ্ঠায় সূচিপত্র', 'On this page')}</span>
            </h4>
            <nav className="space-y-1.5 text-xs border-s border-slate-200 dark:border-slate-800 ps-3">
              {activeSection.subsections.map((sub) => (
                <a
                  key={sub.id}
                  href={`#${sub.id}`}
                  className="block py-1 text-slate-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-300 transition-colors font-bangla truncate"
                >
                  {t(sub.headingBn, sub.headingEn)}
                </a>
              ))}
            </nav>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 space-y-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bangla">
                {t('ডকুমেন্টেশন সংস্করণ', 'Documentation Version')}
              </span>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold block">
                2026.12
              </span>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
};
