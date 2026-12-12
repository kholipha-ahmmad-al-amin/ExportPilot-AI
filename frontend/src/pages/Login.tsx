import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, ArrowRight, AlertCircle, Eye, EyeOff, Lock, Mail, CheckCircle2, Languages } from 'lucide-react';
import { VoiceGuideButton } from '../components/VoiceGuidePlayer';
import { BN } from '../data/bnStrings';
import { SUPPORTED_LANGUAGES_LIST, normalizeUiLang } from '../data/languages';
import { loginDestination } from '../lib/access';

export const Login: React.FC = () => {
  const { login, t, uiLang, setUiLang, setPreferredLanguage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target. ProtectedRoute writes ?from=... while public CTAs use
  // ?redirect=...; both are honored with identical path-safety checks.
  const requestedPath =
    new URLSearchParams(location.search).get('from') ||
    new URLSearchParams(location.search).get('redirect');
  const statePath = (location.state as { from?: { pathname?: string } })?.from?.pathname;
  const fromLocation = requestedPath || statePath;

  const [email, setEmail] = useState('');
  const [prefLang, setPrefLang] = useState<string>(uiLang);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(t('আপনার ইমেইল ও পাসওয়ার্ড লিখুন।', 'Please enter your email and password.'));
      return;
    }

    setLoading(true);
    setError('');

    const result = await login(email.trim(), password);
    setLoading(false);

    if (result.user) {
      const normalized = normalizeUiLang(prefLang, 'en');
      setUiLang(normalized);
      if (result.user.preferred_language !== normalized) void setPreferredLanguage(normalized);
      navigate(loginDestination(fromLocation, result.user.role), { replace: true });
    } else if (result.networkError) {
      setError(t(
        'সার্ভারে সংযোগ স্থাপন করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
        'Could not reach the server. Check your connection and try again.'
      ));
    } else if (result.status === 429) {
      setError(t('অনেকবার ভুল তথ্য দেওয়া হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।', 'Too many sign-in attempts. Wait a while and try again.'));
    } else if (result.status === 403) {
      setError(t('এই অ্যাকাউন্টে এখন প্রবেশ করা যাচ্ছে না। যাচাই বা প্রবেশাধিকারের জন্য প্রশাসকের সঙ্গে যোগাযোগ করুন।', 'This account cannot sign in right now. Contact your administrator about verification or access.'));
    } else if (result.status && result.status >= 500) {
      setError(t('লগইন সেবা এখন পাওয়া যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।', 'Sign-in is temporarily unavailable. Please try again shortly.'));
    } else {
      setError(t('ইমেইল বা পাসওয়ার্ড মেলেনি। দেখে আবার চেষ্টা করুন।', 'Invalid email or password. Please verify your credentials and try again.'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 motion-safe:animate-fade-in">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm transition-colors">

        {/* Left Column: Institutional Brand & Trust Panel */}
        <div className="lg:col-span-5 p-8 sm:p-10 bg-slate-50 dark:bg-slate-950/80 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] border border-[var(--color-accent)]/30 dark:border-[var(--color-accent)]/40">
                {t('নিরাপদ বাণিজ্য অ্যাকাউন্ট', 'Secure trade access')}
              </span>
              <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--color-paper-2)] text-[var(--color-neutral)] border border-[var(--color-rule)]">
                {t('আপনার অ্যাকাউন্ট', 'Your account')}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-white leading-tight font-bangla">
                {t('আপনার কাজের জায়গায় ফিরুন', 'International Trade Workspace')}
              </h1>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-bangla">
                {t(
                  'আপনার পণ্যের তথ্য, ক্রেতার চাহিদা আর তৈরি করা কাগজপত্র এখানেই পাবেন।',
                  'Trade support for Bangladeshi exporters and international buyers.'
                )}
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-bangla">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('বিদ্যুৎ বিল থেকে প্রাথমিক নির্গমন হিসাব', 'Preliminary emissions estimates from utility bills')}</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-bangla">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('সহজ ও নির্ভুল কথ্য বাংলা ভয়েস সুবিধা', 'Accurate natural spoken Bangla voice interface')}</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-bangla">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('দর ও বাণিজ্যিক শর্ত পর্যালোচনার সহায়তা', 'Support for reviewing prices and trade terms')}</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-bangla">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('পরিচিত এনআইডি ও টিআইএন নম্বর আড়াল', 'Masking recognized NID and TIN formats')}</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-bangla">
              {t('নিজের অ্যাকাউন্টের তথ্য দিয়ে লগইন করুন।', 'Workspace access is limited to authorized account holders.')}
            </span>
          </div>
        </div>

        {/* Right Column: Production Authentication Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-white dark:bg-slate-900">
          <div className="max-w-md w-full mx-auto space-y-6">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-bangla">
                  {t('অ্যাকাউন্টে লগইন করুন', 'Sign In to Your Account')}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-bangla">
                  {t(
                    'অ্যাকাউন্ট খোলার সময় যে ইমেইল ও পাসওয়ার্ড দিয়েছেন, তা লিখুন।',
                    'Enter the email address and password used for your account.'
                  )}
                </p>
              </div>
              <VoiceGuideButton trackKey="login" className="self-start sm:self-auto shrink-0" />
            </div>

            {error && (
              <div role="alert" className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span className="font-bangla leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-lang" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
                  <Languages className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  {t(BN['lang_your_bn'] || 'Your language', 'Your language')}
                </label>
                <select
                  id="login-lang"
                  value={prefLang}
                  onChange={(e) => {
                    const next = normalizeUiLang(e.target.value, 'en');
                    setPrefLang(next);
                    setUiLang(next);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  {SUPPORTED_LANGUAGES_LIST.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.nativeName} - {item.name} ({item.code.toUpperCase()})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block font-bangla">
                  {t(BN['lang_ai_note_bn'] || 'Interface, AI translation, and voice language', 'Interface, AI translation, and voice language')}
                </span>
              </div>
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
                  {t('ইমেইল ঠিকানা', 'Email Address')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="text-sm font-semibold text-slate-700 dark:text-slate-300 font-bangla">
                    {t('পাসওয়ার্ড', 'Password')}
                  </label>
                  <Link
                    to="/docs"
                    className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline transition-colors font-bangla"
                  >
                    {t('সহায়তা প্রয়োজন?', 'Need Help?')}
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label={showPassword ? t('পাসওয়ার্ড লুকান', 'Hide password') : t('পাসওয়ার্ড দেখান', 'Show password')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-strong)] active:bg-[var(--color-accent-strong)] text-[var(--color-accent-ink)] font-semibold text-sm transition-colors shadow-[var(--shadow-card)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed min-h-tap font-bangla"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full motion-safe:animate-spin" />
                    <span>{t('যাচাই করা হচ্ছে', 'Verifying session')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('লগইন করুন', 'Sign In')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla">
                {t('নতুন এক্সপোর্টার?', 'New exporter?')}{' '}
                <Link
                  to="/register"
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline transition-colors"
                >
                  {t('অ্যাকাউন্ট খুলুন', 'Create Account')}
                </Link>
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
