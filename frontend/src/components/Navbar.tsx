import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SovereignShieldBadge } from './SovereignShieldBadge';
import { BrandLogo } from './ui/brand-logo';
import { motion } from 'framer-motion';
import {
  Globe, Shield, Database, Cpu, LogOut, UserCheck,
  Menu, X, TrendingUp, BookOpen, ChevronDown, Layers, Award,
  ArrowRight, Sun, Moon, LayoutDashboard, Command, BellRing, Zap,
  Network, Compass, Presentation, Languages, Check, Loader2, ClipboardList, LineChart,
} from 'lucide-react';
import { BN } from '../data/bnStrings';
import { SUPPORTED_LANGUAGES_LIST, getLanguageMeta } from '../data/languages';
import { useGuide } from './SpotlightGuide';

export const Navbar: React.FC = () => {
  const { user, uiLang, setUiLang, isTranslatingUi, theme, toggleTheme, liteMode, toggleLiteMode, t, logout } = useAuth();
  const { hasGuideOnPage, startGuide } = useGuide();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openRfqCount, setOpenRfqCount] = useState(0);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const activeLangMeta = getLanguageMeta(uiLang);

  // Exporters see a live count of open buyer RFQs as a demand signal.
  useEffect(() => {
    if (!user || !(user.role === 'factory_owner' || user.role === 'admin')) {
      setOpenRfqCount(0);
      return;
    }
    let cancelled = false;
    const loadCount = () => {
      fetch('/api/v1/rfq/feed')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data && Array.isArray(data.items)) {
            setOpenRfqCount(typeof data.total === 'number' ? data.total : data.items.length);
          }
        })
        .catch(() => {});
    };
    loadCount();
    const timer = setInterval(loadCount, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user]);

  // Close dropdowns on outside click or Esc
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setToolsDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setToolsDropdownOpen(false);
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Close the mobile drawer whenever the route changes (covers browser back
  // and keyboard navigation, not just link clicks).
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Public visitor navigation: minimal, high-value anchors to key sections.
  const publicNav = [
    { href: '/#corridor',      labelBn: 'পরিবহনপথ',        labelEn: 'Trade Corridors' },
    { href: '/#how-it-works',  labelBn: 'কীভাবে কাজ করে',      labelEn: 'How It Works' },
    { href: '/#sectors',      labelBn: 'পণ্য ও খাত',          labelEn: 'Sectors & Presets' },
    { href: '/#calculator',    labelBn: 'খরচের হিসাব', labelEn: 'Margin Calculator' },
    { href: '/pitch-deck',     labelBn: BN['nav_pitchdeck_bn'] || 'Pitch Deck', labelEn: 'Pitch Deck' },
  ];

  // Authenticated workspaces navigation
  const authCoreNav = [
    { path: '/app',      labelBn: 'আমার কাজ',        labelEn: 'Workspace',    Icon: LayoutDashboard },
    { path: '/dealroom', labelBn: 'ডিল রুম',         labelEn: 'Deal Room',    Icon: TrendingUp },
    { path: '/buyers',   labelBn: 'ক্রেতা',           labelEn: 'Buyers',       Icon: Globe },
    { path: '/floor',    labelBn: 'ডেস্ক',            labelEn: 'Floor',        Icon: ClipboardList },
    { path: '/growth',   labelBn: 'গ্রোথ',            labelEn: 'Growth',       Icon: LineChart },
    { path: '/intelligence', labelBn: 'রপ্তানি সহায়তা',    labelEn: 'Trade Tools',       Icon: Zap },
    { path: '/nexus',      labelBn: 'বন্দর পথ',       labelEn: 'Port & Supply',  Icon: Network },
    { path: '/audit',    labelBn: 'প্রস্তুতি প্রতিবেদন',  labelEn: 'Readiness Report', Icon: Award },
    { path: '/docs',     labelBn: 'ব্যবহার নির্দেশিকা',      labelEn: 'Guide',         Icon: BookOpen },
  ];

  const toolsNav = [
    { path: '/pitch-deck', labelBn: BN['nav_pitchdeck_bn'] || 'Pitch Deck', labelEn: 'Pitch Deck', Icon: Presentation, descBn: BN['nav_pitchdeck_desc_bn'] || '3-minute investor deck', descEn: '3-minute investor deck for judges, BN/EN toggle' },
    { path: '/floor', labelBn: 'মার্চেন্ডাইজিং ডেস্ক', labelEn: 'Merchandising desk', Icon: ClipboardList, descBn: 'কস্টিং, টিএনএ, কাগজ, নগদ সহায়তা', descEn: 'Costing, TNA, papers, cash assistance' },
    { path: '/growth', labelBn: 'গ্রোথ ডেস্ক', labelEn: 'Growth desk', Icon: LineChart, descBn: 'স্কোর, চিঠি, অফার ও পাঁচ বাজারের কপি', descEn: 'Scores, letters, offers, and five-market copy' },
    { path: '/intelligence', labelBn: 'রপ্তানি সহায়তা',        labelEn: 'Trade Tools',  Icon: Zap,      descBn: 'ছবি, এলসি যাচাই ও ক্রেতা বার্তা', descEn: 'Product review, LC check & offers' },
    { path: '/nexus', labelBn: '\u09ac\u09a8\u09cd\u09a6\u09b0 \u09aa\u09a5', labelEn: 'Port & Supply', Icon: Network, descBn: '\u09aa\u09a3\u09cd\u09af \u09a5\u09c7\u0995\u09c7 \u09ac\u09a8\u09cd\u09a6\u09b0 \u09aa\u09b0\u09cd\u09af\u09a8\u09cd\u09a4 \u09aa\u09a5', descEn: 'Port and supply path for a shipment' },
    { path: '/docs',         labelBn: 'ব্যবহার নির্দেশিকা',     labelEn: 'Help & Guide',      Icon: BookOpen, descBn: 'ধাপে ধাপে ব্যবহারের নির্দেশিকা', descEn: 'Usage guide and live platform notes' },
    { path: '/data',         labelBn: 'নথি ও বাজার তথ্য',      labelEn: 'Trade data',  Icon: Database, descBn: 'নথি ও পণ্যের বাজার দেখুন', descEn: 'Review documents and product markets' },
    { path: '/security',     labelBn: 'তথ্যের গোপনীয়তা',       labelEn: 'Data privacy', Icon: Shield,   descBn: 'সংবেদনশীল তথ্য কীভাবে গোপন থাকে', descEn: 'How sensitive details stay private' },
    { path: '/architecture', labelBn: 'রপ্তানি প্রক্রিয়া',     labelEn: 'Export workflow', Icon: Cpu,      descBn: 'পণ্য থেকে রপ্তানি নথি পর্যন্ত', descEn: 'From product to export documents' },
    { path: '/audit',        labelBn: 'মান ও সুরক্ষা প্রতিবেদন',     labelEn: 'Readiness & privacy report',  Icon: Award,    descBn: 'রপ্তানি ও তথ্যের সুরক্ষা যাচাই', descEn: 'Export and privacy review' },
  ];

  const role = user?.role || '';
  const canExport = role === 'factory_owner' || role === 'admin';
  const isBuyer = role === 'verified_buyer';
  const canReview = role === 'compliance_auditor' || role === 'admin';
  const visibleCoreNav = authCoreNav.filter((item) => {
    if (item.path === '/docs') return true;
    if (item.path === '/intelligence' || item.path === '/nexus') return canExport || canReview;
    // Auditors and admins get the scorecard in the core bar; exporters reach
    // it through Tools, so the link never appears twice for any role.
    if (item.path === '/audit') return canReview;
    if (item.path === '/app') return canExport;
    if (item.path === '/dealroom') return canExport;
    if (item.path === '/buyers') return canExport || isBuyer;
    if (item.path === '/floor' || item.path === '/growth') return canExport || canReview;
    return false;
  });
  const visibleToolsNav = toolsNav.filter((item) => {
    if (item.path === '/pitch-deck') return true;
    if (item.path === '/floor' || item.path === '/growth') return canExport || canReview;
    if (item.path === '/intelligence' || item.path === '/nexus') return canExport || canReview;
    if (item.path === '/architecture' || item.path === '/docs') return true;
    if (item.path === '/audit') return canExport;
    if (item.path === '/data' || item.path === '/security') return canExport || canReview;
    return false;
  });

  const isToolsActive = visibleToolsNav.some(item => location.pathname === item.path);

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-paper-card)] border-b border-[var(--color-rule)] transition-colors">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">

        {/* Brand Logo (Clean & Responsive) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link to="/" className="group flex items-center" aria-label="ExportPilot AI - Home">
            <span className="sm:hidden"><BrandLogo variant="mark-only" size="md" /></span>
            <span className="hidden sm:inline-flex"><BrandLogo variant="compact" size="md" /></span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className={`${user ? 'hidden lg:flex' : 'hidden xl:flex'} items-center gap-0.5 xl:gap-1 flex-nowrap min-w-0 overflow-x-auto [scrollbar-width:none]`} aria-label="Main navigation">
          {user ? (
            /* Authenticated Nav */
            <>
              {visibleCoreNav.map(({ path, labelBn, labelEn, Icon }) => {
                const isActive = location.pathname === path;
                const deferToDesktop = path === '/docs' || path === '/intelligence' || path === '/floor' || path === '/growth' || path === '/nexus';
                const hideUntilWide = deferToDesktop ? 'hidden 2xl:flex' : 'flex';
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`relative ${hideUntilWide} items-center gap-1.5 whitespace-nowrap shrink-0 px-2.5 2xl:px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-lg bg-emerald-50 border border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800/60"
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="relative font-bangla">{t(labelBn, labelEn)}</span>
                  </Link>
                );
              })}

              {/* Tools & Labs Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
                  className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isToolsActive
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900'
                  }`}
                  aria-expanded={toolsDropdownOpen}
                  aria-haspopup="true"
                >
                  <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-bangla">{t('সহায়তা', 'Tools')}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {toolsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-72 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] p-2 z-50 motion-safe:animate-fade-in shadow-[var(--shadow-card)]">
                    <div className="px-3 py-1.5 text-xs font-semibold text-[var(--color-muted)] border-b border-[var(--color-rule)]">
                      {t('বাণিজ্য সহায়তা', 'Trade support')}
                    </div>
                    <div className="mt-1 space-y-1">
                      {visibleToolsNav.map(({ path, labelBn, labelEn, Icon, descBn, descEn }) => {
                        const isActive = location.pathname === path;
                        const deferToDesktop = path === '/docs' || path === '/intelligence' || path === '/floor' || path === '/growth' || path === '/nexus';
                        const onlyBeforeWide = deferToDesktop ? 'flex 2xl:hidden' : 'flex';
                        return (
                          <Link
                            key={path}
                            to={path}
                            onClick={() => setToolsDropdownOpen(false)}
                            className={`${onlyBeforeWide} items-start gap-2.5 p-2.5 rounded-lg transition-colors ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800/60'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/90'
                            }`}
                          >
                            <div className="p-1.5 rounded-md bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold leading-snug font-bangla">
                                {t(labelBn, labelEn)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-bangla">
                                {t(descBn, descEn)}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Public Clean Nav */
            publicNav.map(({ href, labelBn, labelEn }) => {
              const isExternalOrAnchor = href.includes('#');
              const isActive = !isExternalOrAnchor && location.pathname === href;
              return (
                <Link
                  key={href}
                  to={href}
                  className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900/80'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="font-bangla">{t(labelBn, labelEn)}</span>
                </Link>
              );
            })
          )}
        </nav>

        {/* Right rail: Guide, Theme Toggle, Language Toggle, and Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

          {hasGuideOnPage && (
            <button
              type="button"
              data-tour="navbar-guide"
              onClick={() => startGuide()}
              className="flex min-h-[44px] items-center gap-1.5 px-2.5 sm:px-3 rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 active:translate-y-px disabled:opacity-50 transition-colors shrink-0"
              title={t('এই পাতাটি ধাপে ধাপে বুঝে নিন', 'Take a guided tour of this page')}
              aria-label={t('এই পাতাটি ঘুরে দেখুন', 'Open page guide')}
            >
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline font-bangla">{t('ঘুরে দেখুন', 'Guide')}</span>
            </button>
          )}

          {/* Low-Bandwidth / Lite Mode Toggle */}
          <button
            type="button"
            onClick={toggleLiteMode}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border transition-colors shadow-sm select-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              liteMode
                ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-300 dark:hover:border-slate-700'
            }`}
            title={liteMode ? t('হালকা মোড চালু (কম ডেটা খরচ)', 'Lite Mode Active (3D Off)') : t('কম ডেটা মোড চালু করুন', 'Enable Lite Mode')}
            aria-label={liteMode ? t('হালকা মোড চালু', 'Lite Mode Active') : t('হালকা মোড চালু করুন', 'Enable Lite Mode')}
          >
            <Zap className={`w-4 h-4 ${liteMode ? 'text-amber-600 dark:text-amber-400 fill-current' : ''}`} />
          </button>

          {/* Theme Mode Toggle (Day / Night) */}
          <button
            type="button"
            data-tour="theme-toggle"
            onClick={toggleTheme}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 transition-colors shadow-sm select-none shrink-0"
            title={theme === 'dark' ? t('দিনের আলোয় দেখুন', 'Switch to Day Mode') : t('রাতের মোডে দেখুন', 'Switch to Night Mode')}
            aria-label={theme === 'dark' ? t('দিনের আলোয় দেখুন', 'Switch to Day Mode') : t('রাতের মোডে দেখুন', 'Switch to Night Mode')}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* Global 22-Language Selector */}
          <div className="relative" ref={langDropdownRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen((open) => !open)}
              className="min-h-[44px] px-2.5 sm:px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-emerald-300 dark:hover:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 transition-colors select-none shadow-sm shrink-0 inline-flex items-center gap-1.5"
              title={t(BN['lang_ui_note_bn'] || 'Change platform language', 'Change platform language')}
              aria-label={t(BN['lang_your_bn'] || 'Select language', 'Select language')}
              aria-expanded={langDropdownOpen}
              aria-haspopup="listbox"
            >
              {isTranslatingUi ? (
                <Loader2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 motion-safe:animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Languages className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              )}
              <span className="max-w-[76px] truncate">{activeLangMeta.nativeName}</span>
              <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 ${langDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {langDropdownOpen && (
              <div
                role="listbox"
                aria-label={t(BN['lang_your_bn'] || 'Select language', 'Select language')}
                className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] p-2 z-50 shadow-[var(--shadow-card-hover)] motion-safe:animate-fade-in"
              >
                <div className="px-2.5 py-1.5 border-b border-[var(--color-rule)] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--color-muted)] font-bangla">
                    {t(BN['lang_your_bn'] || 'Your language', 'Your language')} (22)
                  </span>
                  <div className="flex items-center gap-1">
                    {(['bn', 'en'] as const).map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => {
                          setUiLang(quick);
                          setLangDropdownOpen(false);
                        }}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                          uiLang === quick
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {quick === 'bn' ? '\u09ac\u09be\u0982\u09b2\u09be' : 'EN'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-1.5 max-h-72 overflow-y-auto grid grid-cols-2 gap-1 pr-0.5">
                  {SUPPORTED_LANGUAGES_LIST.map((item) => {
                    const selected = uiLang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setUiLang(item.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                          selected
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800/60'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80 border border-transparent'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold leading-tight truncate">{item.nativeName}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {item.name} ({item.code.toUpperCase()})
                          </div>
                        </div>
                        {selected && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 pt-1.5 px-2.5 border-t border-[var(--color-rule)] text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                  {t(
                    BN['voice_guide_note_bn'] || 'Voice guide plays in Bangla for BN and English for all other languages.',
                    'Voice guide plays in Bangla for BN and English for all other languages.'
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sovereign shield, open RFQ signal, and command palette: ONLY WHEN AUTHENTICATED */}
          {user && (
            <>
              <SovereignShieldBadge compact className="hidden 2xl:inline-flex" />

              {canExport && openRfqCount > 0 && (
                <Link
                  to="/buyers"
                  className="hidden 2xl:inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold font-bangla"
                  title={t('নতুন ক্রেতার চাহিদপত্র দেখুন', 'Review open buyer requests for quotation')}
                >
                  <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono">{openRfqCount}</span>
                  <span className="hidden lg:inline">{t('RFQ', 'RFQ')}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('exportpilot:open-palette'))}
                className="hidden lg:inline-flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-slate-700 transition-colors"
                title={t('কমান্ড প্যালেট (Ctrl K)', 'Command palette (Ctrl K)')}
                aria-label={t('কমান্ড প্যালেট খুলুন', 'Open command palette')}
              >
                <Command className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          )}

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden md:inline-flex lg:hidden min-h-[44px] items-center px-2.5 rounded-lg text-xs font-semibold bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] border border-[var(--color-accent)]/30 dark:border-[var(--color-accent)]/40 hover:bg-[var(--color-accent-subtle)] transition-colors shrink-0"
              title="System Admin Panel"
            >
              {t('অ্যাডমিন', 'Admin')}
            </Link>
          )}

          {/* Auth state */}
          {user ? (
            <div className="hidden lg:flex items-center gap-1.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs max-w-[96px] xl:max-w-[130px] 2xl:max-w-[180px]">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate font-bangla">
                  {user.full_name_bn}
                </span>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] border border-[var(--color-accent)]/30 dark:border-[var(--color-accent)]/40 hover:bg-[var(--color-accent-subtle)] transition-colors"
                    title="System Admin Panel"
                  >
                    {t('অ্যাডমিন', 'Admin')}
                  </Link>
                )}
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-slate-900 transition-colors"
                aria-label={t('লগআউট', 'Log out')}
                title={t('লগআউট', 'Log out')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors font-bangla"
              >
                {t('লগইন করুন', 'Sign In')}
              </Link>
              <Link
                to="/register"
                className="btn-primary text-xs py-1.5 px-3.5 shadow-sm flex items-center gap-1.5 font-bangla"
              >
                <span>{t('শুরু করুন', 'Get Started')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Mobile / Tablet menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`${user ? 'lg:hidden' : 'xl:hidden'} min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 transition-colors shrink-0`}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? t('মেনু বন্ধ করুন', 'Close menu') : t('মেনু খুলুন', 'Open menu')}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu"
          className={`${user ? 'lg:hidden' : 'xl:hidden'} max-h-[calc(100dvh-4rem-var(--shell-tab-space))] overflow-y-auto border-b border-[var(--color-rule)] bg-[var(--color-paper-card)] px-4 pt-3 pb-5 space-y-1 motion-safe:animate-slide-up shadow-[var(--shadow-card-hover)]`}
          aria-label="Mobile navigation"
        >
          {hasGuideOnPage && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTimeout(() => startGuide(), 120);
              }}
              className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/70 transition-colors font-bangla mb-2"
            >
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('এই পাতাটি ঘুরে দেখুন', 'Guide me on this page')}</span>
            </button>
          )}
          {user ? (
            <>
              <div className="px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
                {t('কাজের মূল অংশ', 'Main Workspaces')}
              </div>
              {visibleCoreNav.map(({ path, labelBn, labelEn, Icon }) => {
                const isActive = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-bangla">{t(labelBn, labelEn)}</span>
                  </Link>
                );
              })}

              {visibleToolsNav.length > 0 && (
                <>
                  <div className="pt-2 px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
                    {t('আরও সহায়তা', 'Tools & Support')}
                  </div>
                  {visibleToolsNav.map(({ path, labelBn, labelEn, Icon }) => {
                    const isActive = location.pathname === path;
                    return (
                      <Link
                        key={path}
                        to={path}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="font-bangla">{t(labelBn, labelEn)}</span>
                      </Link>
                    );
                  })}
                </>
              )}

              {role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={location.pathname === '/admin' ? 'page' : undefined}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-bold text-amber-800 bg-amber-50 border border-amber-200 dark:text-amber-300 dark:bg-amber-950 dark:border-amber-800/80 font-bangla transition-colors"
                >
                  <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('সিস্টেম অ্যাডমিন প্যানেল', 'System Admin Panel')}</span>
                </Link>
              )}
              <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <div className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                  <UserCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span className="min-w-0 break-words font-semibold font-bangla">{user.full_name_bn}</span>
                </div>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); window.dispatchEvent(new CustomEvent('exportpilot:open-palette')); }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  <Command className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('দ্রুত খুঁজুন', 'Quick search')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); void logout(); }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('লগআউট', 'Log out')}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {publicNav.map(({ href, labelBn, labelEn }) => {
                const isAnchor = href.includes('#');
                const targetPath = href.split('?')[0];
                const isActive = !isAnchor && location.pathname === targetPath;
                return (
                  <Link
                    key={href}
                    to={href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white transition-colors"
                  >
                    <span className="font-bangla">{t(labelBn, labelEn)}</span>
                  </Link>
                );
              })}

              <div className="pt-3 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center justify-center py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-200 dark:text-slate-300 dark:hover:text-white dark:bg-slate-900 dark:border-slate-800 rounded-lg transition-colors"
                >
                  {t('লগইন করুন', 'Sign In')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary min-h-[44px] text-xs py-2.5 justify-center font-bangla"
                >
                  {t('শুরু করুন', 'Get Started')}
                </Link>
              </div>
            </>
          )}
        </nav>
      )}
    </header>
  );
};
