import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, ArrowRight, Home, TrendingUp, Globe, BookOpen, UserRound } from 'lucide-react';
import { roleHome } from '../lib/access';

export const NotFound: React.FC = () => {
  const { t, user } = useAuth();
  const home = user ? roleHome(user.role) : '/login';

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-16 motion-safe:animate-fade-in">
      <div className="max-w-xl w-full text-center space-y-8">
        
        {/* Status Badge & Icon */}
        <div className="space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
            <Compass className="w-8 h-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-paper-2)] text-[var(--color-neutral)] border border-[var(--color-rule)]">
              HTTP 404, page not found
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white font-bangla tracking-tight">
              {t('এই পাতাটি খুঁজে পাওয়া গেল না', 'Page Not Found')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed font-bangla">
              {t(
                'লিংকটি বদলে যেতে পারে, অথবা ঠিকানায় ভুল থাকতে পারে। নিচের লিংক থেকে প্রয়োজনের পাতায় যান।',
                'The link you followed may be broken or the URL was entered incorrectly. Use the quick links below to navigate back to your workspace.'
              )}
            </p>
          </div>
        </div>

        {/* Quick Navigation Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
          <Link
            to={home}
            className="block min-h-[44px] p-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors shadow-sm group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white font-bangla">
                    {t('আমার কাজে ফিরি', 'Return to my workspace')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bangla">
                    {t('পণ্যের তথ্য ও নথির খসড়া', 'Review products and document drafts')}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            to="/ecosystem"
            className="block min-h-[44px] p-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors shadow-sm group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white font-bangla">
                    {t('ইকোসিস্টেম', 'Ecosystem')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bangla">
                    {t('৮৬টি খাত ও নিশ, ১২৮ জন চিহ্নিত ডেমো ব্যবহারকারী', '86 sectors and niches, 128 labelled demo users')}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            to="/docs"
            className="block min-h-[44px] p-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors shadow-sm group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white font-bangla">
                    {t('ব্যবহারকারী নির্দেশিকা', 'User Documentation')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bangla">
                    {t('ধাপে ধাপে ব্যবহারের নিয়মাবলী', 'Step-by-step user tutorials')}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            to={user ? '/profile' : '/login?from=%2Fprofile'}
            className="block min-h-[44px] p-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors shadow-sm group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  {user ? <UserRound className="w-4 h-4" aria-hidden="true" /> : <Home className="w-4 h-4" aria-hidden="true" />}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white font-bangla">
                    {user ? t('আমার প্রোফাইল', 'My profile') : t('পিচ ডেক', 'Pitch deck')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bangla">
                    {user ? t('ভূমিকা, ছবি ও ভাষার পছন্দ', 'Role, photo, and language preference') : t('মাসে ১,০০০ টাকা ও প্রতি চালানে ১% মডেল', '1,000 BDT per month plus 1% per shipment model')}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Primary Return Button */}
        <div className="pt-2">
          <Link
            to="/"
            className="btn-primary text-xs py-3 px-6 inline-flex items-center gap-2 shadow-sm font-bangla"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t('প্রধান পাতায় ফিরে যান', 'Back to Home')}</span>
          </Link>
        </div>

      </div>
    </div>
  );
};
