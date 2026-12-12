import React, { useState } from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {ArrowRight, AlertCircle, CheckCircle2, Languages} from 'lucide-react';
import { VoiceGuideButton } from '../components/VoiceGuidePlayer';
import { BN } from '../data/bnStrings';
import { SUPPORTED_LANGUAGES_LIST, normalizeUiLang } from '../data/languages';

export const Register: React.FC = () => {
  const { t, login, uiLang, setUiLang } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'factory_owner' | 'verified_buyer' | 'compliance_auditor'>('factory_owner');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [factoryName, setFactoryName] = useState('');
  const [prefLang, setPrefLang] = useState<string>(uiLang);
  const [error, setError] = useState('');
  const [pendingNotice, setPendingNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPendingNotice('');

    try {
      if (role === 'factory_owner') {
        const res = await fetch('/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name_bn: fullName,
            email,
            password,
            role: 'factory_owner',
            factory_name: factoryName,
            preferred_language: prefLang
          })
        });
        const data = await res.json();

        if (res.ok) {
          const authenticatedUser = await login(email.trim(), password);
          if (authenticatedUser.user) navigate('/app', { replace: true });
          else navigate('/login', { replace: true });
        } else {
          setLoading(false);
          setError(data.detail || t('অ্যাকাউন্ট খোলা যায়নি। আবার চেষ্টা করুন।', 'Registration failed.'));
        }
        return;
      }

      const res = await fetch('/api/v1/auth/access-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name_bn: fullName,
          email,
          password,
          role,
          factory_name: factoryName,
          preferred_language: prefLang
        })
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        setPendingNotice(
          t(
            'আপনার অ্যাক্সেস অনুরোধ জমা হয়েছে। অ্যাডমিনের অনুমোদনের পর আপনি সাইন ইন করতে পারবেন।',
            'Your access request has been submitted. You can sign in once an administrator approves your account.'
          )
        );
      } else {
        setError(data.detail || t('অনুরোধ জমা দেওয়া যায়নি। আবার চেষ্টা করুন।', 'Access request could not be submitted.'));
      }
    } catch {
      setLoading(false);
      setError(t('সার্ভারে যোগাযোগ করা সম্ভব হয়নি।', 'Could not connect to server.'));
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 motion-safe:animate-fade-in">
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-9 sm:p-10 shadow-md space-y-6 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white font-bangla">{t('নতুন অ্যাকাউন্ট তৈরি করুন', 'Create ExportPilot Account')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-bangla">
              {role === 'factory_owner'
                ? t('কারখানা ও রপ্তানিকারক অ্যাকাউন্ট সাথে সাথেই চালু হয়।', 'Factory and exporter accounts activate immediately.')
                : t('আন্তর্জাতিক ক্রেতা ও অডিটর অ্যাকাউন্ট প্রশাসকের যাচাইয়ের পর চালু হয়।', 'Buyer and auditor accounts activate after administrator approval.')}
            </p>
          </div>
          <VoiceGuideButton trackKey="register" className="self-start sm:self-auto shrink-0" />
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-sm flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {pendingNotice && (
          <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 text-sm flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bangla">{pendingNotice}</p>
              <Link to="/login" className="text-xs font-semibold underline">
                {t('লগইন পেজে যান', 'Go to sign in')}
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
              {t('অ্যাকাউন্টের ধরন', 'Account type')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                { id: 'factory_owner', bn: 'রপ্তানিকারক', en: 'Factory Owner' },
                { id: 'verified_buyer', bn: 'আন্তর্জাতিক ক্রেতা', en: 'Buyer' },
                { id: 'compliance_auditor', bn: 'অডিটর', en: 'Auditor' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRole(opt.id);
                    setError('');
                    setPendingNotice('');
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors font-bangla ${
                    role === opt.id
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                  }`}
                >
                  {t(opt.bn, opt.en)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="register-fullname" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
              {t('আপনার নাম (বাংলা বা ইংরেজি)', 'Full Name')}
            </label>
            <input
              id="register-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
              placeholder={t('যেমন: রহিম উদ্দিন', 'e.g. Rahim Uddin')}
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
              {t('ইমেইল অ্যাড্রেস', 'Email Address')}
            </label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
              placeholder="rahim@factory.com"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
              {t('পাসওয়ার্ড', 'Password')}
            </label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={12}
              maxLength={72}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
              placeholder={t('কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড', 'At least 12 characters')}
            />
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block font-bangla">
              {t('পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।', 'Password must be at least 12 characters.')}
            </span>
          </div>

          <div>
              <label htmlFor="register-factory" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
                {role === 'factory_owner'
                  ? t('কারখানা / প্রতিষ্ঠানের নাম', 'Factory Name')
                  : role === 'verified_buyer'
                  ? t('বায়ার প্রতিষ্ঠানের নাম', 'Buyer Company Name')
                  : t('অডিট / সার্টিফিকেশন সংস্থার নাম', 'Audit Organization')}
              </label>
              <input
                id="register-factory"
                type="text"
                value={factoryName}
                onChange={(e) => setFactoryName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
                placeholder={
                  role === 'factory_owner'
                    ? t('যেমন: সাভার গোল্ডেন জুট লিঃ', 'e.g. Savar Golden Jute Ltd')
                    : role === 'verified_buyer'
                    ? t('যেমন: নর্ডিক হোম সোর্সিং জিএমবিএইচ', 'e.g. Nordic Home Sourcing GmbH')
                    : t('যেমন: ইইউ কমপ্লায়েন্স ভেরিফিকেশন ডেস্ক', 'e.g. EU Compliance Verification Desk')
                }
              />
          </div>

          <div>
            <label htmlFor="register-lang" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
              <Languages className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              {t(BN['lang_your_bn'] || 'Your language', 'Your language')}
            </label>
            <select
              id="register-lang"
              value={prefLang}
              onChange={(e) => {
                const next = normalizeUiLang(e.target.value, 'en');
                setPrefLang(next);
                setUiLang(next);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary min-h-tap mt-2 justify-center shadow-md"
          >
            <span>
              {loading
                ? t('প্রক্রিয়া চলছে', 'Submitting')
                : role === 'factory_owner'
                ? t('অ্যাকাউন্ট খুলুন', 'Create account')
                : t('অনুমোদনের অনুরোধ পাঠান', 'Request access')}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
          {t('ইতিমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
          <Link to="/login" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
            {t('লগইন করুন', 'Sign In')}
          </Link>
        </div>
      </div>
    </div>
  );
};
