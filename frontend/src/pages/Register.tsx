import React, { useEffect, useState } from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {ArrowRight, AlertCircle, Camera, CheckCircle2, Languages, Trash2} from 'lucide-react';
import { PhotoCropper, uploadProfilePhoto, type PhotoCropResult } from '../components/PhotoCropper';
import { VoiceGuideButton } from '../components/VoiceGuidePlayer';
import { BN } from '../data/bnStrings';
import { SUPPORTED_LANGUAGES_LIST, normalizeUiLang } from '../data/languages';
import { emailError, passwordError, requiredError, firstError } from '../lib/validation';

export const Register: React.FC = () => {
  const { t, login, uiLang, setUiLang } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const initialRole = (['producer', 'new_exporter', 'factory_owner', 'licensed_exporter', 'verified_buyer', 'compliance_auditor'] as const)
    .find((r) => r === requestedRole) ?? 'factory_owner';

  const [role, setRole] = useState<'producer' | 'new_exporter' | 'factory_owner' | 'licensed_exporter' | 'verified_buyer' | 'compliance_auditor'>(initialRole);
  const selfRegister = role === 'factory_owner' || role === 'producer' || role === 'new_exporter';
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [factoryName, setFactoryName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [prefLang, setPrefLang] = useState<string>(uiLang);
  const [error, setError] = useState('');
  const [pendingNotice, setPendingNotice] = useState('');
  const [loading, setLoading] = useState(false);
  // Optional profile photo. It is only uploaded after the account exists and
  // the user is signed in, because the photo endpoint needs a session.
  const [photo, setPhoto] = useState<PhotoCropResult | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoNatural, setPhotoNatural] = useState<{ width: number; height: number } | null>(null);
  const [showPhotoCropper, setShowPhotoCropper] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');
  const [continueTo, setContinueTo] = useState('');

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  const clearPhoto = () => {
    setPhoto(null);
    setPhotoPreviewUrl('');
    setPhotoNatural(null);
    setShowPhotoCropper(false);
  };

  const handlePhotoConfirm = (result: PhotoCropResult) => {
    const url = URL.createObjectURL(result.file);
    const probe = new Image();
    probe.onload = () => setPhotoNatural({ width: probe.naturalWidth, height: probe.naturalHeight });
    probe.src = url;
    setPhoto(result);
    setPhotoPreviewUrl(url);
    setShowPhotoCropper(false);
    setPhotoNotice('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPendingNotice('');
    setPhotoNotice('');
    setContinueTo('');
    const phoneDigits = phone.replace(/\D/g, '');
    const problem = firstError([
      requiredError(fullName, 'your name'),
      emailError(email),
      passwordError(password),
      phoneDigits.length < 7 || phoneDigits.length > 15 ? 'Enter a valid phone number with country code.' : '',
    ]);
    if (problem) {
      setLoading(false);
      setError(t('নাম, সঠিক ইমেইল আর কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড দিন, অক্ষর আর সংখ্যা মিলিয়ে।', problem));
      return;
    }

    try {
      if (selfRegister) {
        const res = await fetch('/api/v1/auth/register', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name_bn: fullName,
            email,
            password,
            role,
            factory_name: factoryName,
            phone: phone.trim(),
            district: district.trim() || null,
            preferred_language: prefLang
          })
        });
        const data = await res.json();

        if (res.ok) {
          const authenticatedUser = await login(email.trim(), password);
          if (authenticatedUser.user) {
            const destination = role === 'factory_owner' ? '/app' : '/ecosystem';
            if (photo) {
              try {
                await uploadProfilePhoto(photo);
              } catch {
                // The account is ready. A failed photo must not block entry,
                // so show a short note and let the user continue from here.
                // The same note is kept for the profile page as a fallback.
                const note = t(
                  'আপনার অ্যাকাউন্ট তৈরি হয়েছে, কিন্তু ছবিটি আপলোড করা যায়নি। প্রোফাইল পেজ থেকে পরে আবার ছবি যোগ করতে পারবেন।',
                  'Your account is ready, but the photo could not be uploaded. You can add it later from your profile page.'
                );
                try {
                  sessionStorage.setItem('exportpilot_photo_upload_note', note);
                } catch {
                  // The on-screen note below still covers this case.
                }
                setLoading(false);
                setPhotoNotice(note);
                setContinueTo(destination);
                return;
              }
            }
            navigate(destination, { replace: true });
          } else navigate('/login', { replace: true });
        } else {
          setLoading(false);
          setError(data.detail || t('অ্যাকাউন্ট খোলা যায়নি। আবার চেষ্টা করুন।', 'Registration failed.'));
        }
        return;
      }

      const res = await fetch('/api/v1/auth/access-request', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name_bn: fullName,
          email,
          password,
          role,
          factory_name: factoryName,
          phone: phone.trim(),
          district: district.trim() || null,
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
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-5 sm:p-10 shadow-md space-y-6 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white font-bangla">{t('নতুন অ্যাকাউন্ট তৈরি করুন', 'Create ExportPilot Account')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-bangla">
              {selfRegister
                ? t('উৎপাদক, নতুন রপ্তানিকারক ও কারখানার অ্যাকাউন্ট সাথে সাথেই চালু হয়।', 'Producer, new exporter and factory accounts activate immediately.')
                : t('লাইসেন্সপ্রাপ্ত রপ্তানিকারক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর অ্যাকাউন্ট প্রশাসকের যাচাইয়ের পর চালু হয়।', 'Licensed exporter, verified buyer, and compliance auditor accounts activate after administrator approval.')}
            </p>
          </div>
          <VoiceGuideButton trackKey="register" className="self-start sm:self-auto shrink-0" />
        </div>
        <p className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-bangla">
          {t(
            'ব্যবহারকারী ভূমিকা ছয়টি। অ্যাডমিন এই গণনায় নেই, ভূমিকাটি ভেতর থেকে দেওয়া হয়, নিজে বেছে নেওয়া যায় না। ডেমো প্রোফাইল ডেমো হিসেবে চিহ্নিত। ব্যবসায়িক মডেল মাসে ১,০০০ টাকা ও প্রতি চালানে ১%, কোনো চার্জের আগে শর্ত লিখিতভাবে নিশ্চিত করা হবে।',
            'There are six user roles. Admin is not counted in the six, is assigned internally, and cannot be self-selected. Demo profiles are labelled demo. The business model is 1,000 BDT per month plus 1% on a successful shipment, with terms confirmed in writing before any charge.'
          )}
        </p>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {pendingNotice && (
          <div role="status" className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bangla">{pendingNotice}</p>
              <Link to="/login" className="text-xs font-semibold underline">
                {t('লগইন পেজে যান', 'Go to sign in')}
              </Link>
            </div>
          </div>
        )}

        {photoNotice && continueTo && (
          <div role="status" className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="font-bangla">{photoNotice}</p>
              <button
                type="button"
                onClick={() => navigate(continueTo, { replace: true })}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white font-bangla"
              >
                {t('ঠিক আছে, এগিয়ে যান', 'Continue')}
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span id="register-role-label" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
              {t('অ্যাকাউন্টের ধরন', 'Account type')}
            </span>
            <div role="group" aria-labelledby="register-role-label" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {([
                { id: 'producer', bn: 'উৎপাদক', en: 'Producer' },
                { id: 'new_exporter', bn: 'নতুন রপ্তানিকারক', en: 'New Exporter' },
                { id: 'factory_owner', bn: 'কারখানার মালিক', en: 'Factory Owner' },
                { id: 'licensed_exporter', bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', en: 'Licensed Exporter' },
                { id: 'verified_buyer', bn: 'যাচাইকৃত ক্রেতা', en: 'Verified Buyer' },
                { id: 'compliance_auditor', bn: 'কমপ্লায়েন্স অডিটর', en: 'Compliance Auditor' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRole(opt.id);
                    setError('');
                    setPendingNotice('');
                    setPhotoNotice('');
                    setContinueTo('');
                    if (opt.id !== 'factory_owner' && opt.id !== 'producer' && opt.id !== 'new_exporter') {
                      clearPhoto();
                    }
                  }}
                  aria-pressed={role === opt.id}
                  className={`min-h-[44px] px-3 py-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 border text-xs font-semibold transition-colors font-bangla ${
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
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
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
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
              placeholder="rahim@factory.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="register-phone" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">{t('মোবাইল নম্বর', 'Phone number')}</label>
              <input id="register-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm" placeholder="+8801XXXXXXXXX" />
              <span className="text-[11px] text-slate-500 mt-1 block font-bangla">{t('পাসওয়ার্ড ভুলে গেলে অ্যাডমিন এই নম্বরে কল করে যাচাই করবেন। নম্বর সবার সামনে দেখানো হয় না।', 'If you forget your password, an admin will call this number to verify you. It is never shown publicly.')}</span>
            </div>
            <div>
              <label htmlFor="register-district" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">{t('জেলা', 'District')}</label>
              <input id="register-district" type="text" autoComplete="address-level2" value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm" placeholder={t('যেমন: যশোর', 'e.g. Jashore')} />
            </div>
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-bangla">
              {t('পাসওয়ার্ড', 'Password')}
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              aria-describedby="register-password-help"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={12}
              maxLength={72}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
              placeholder={t('কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড', 'At least 12 characters')}
            />
            <span id="register-password-help" className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block font-bangla">
              {t('পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।', 'Password must be at least 12 characters.')}
            </span>
          </div>

          <div>
              <label htmlFor="register-factory" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
                {role === 'producer'
                  ? t('আপনার খামার / প্রতিষ্ঠানের নাম', 'Farm or Business Name')
                  : role === 'new_exporter'
                  ? t('আপনার প্রতিষ্ঠানের নাম', 'Business Name')
                  : role === 'factory_owner'
                  ? t('কারখানা / প্রতিষ্ঠানের নাম', 'Factory Name')
                  : role === 'licensed_exporter'
                  ? t('লাইসেন্সপ্রাপ্ত প্রতিষ্ঠানের নাম', 'Licensed Export Business Name')
                  : role === 'verified_buyer'
                  ? t('বায়ার প্রতিষ্ঠানের নাম', 'Buyer Company Name')
                  : t('অডিট / সার্টিফিকেশন সংস্থার নাম', 'Audit Organization')}
                {' '}<span className="font-normal text-slate-500">{t('(ঐচ্ছিক)', '(optional)')}</span>
              </label>
              <input
                id="register-factory"
                type="text"
                autoComplete="organization"
                value={factoryName}
                onChange={(e) => setFactoryName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
                placeholder={
                  role === 'producer'
                    ? t('যেমন: যশোর পাট ও আনারসের পাতার আঁশ উৎপাদক দল', 'e.g. Jashore Jute and Pineapple Leaf Fiber Producers')
                    : role === 'new_exporter'
                    ? t('যেমন: রহিম ট্রেডিং', 'e.g. Rahim Trading')
                    : role === 'factory_owner'
                    ? t('যেমন: সাভার গোল্ডেন জুট লিঃ', 'e.g. Savar Golden Jute Ltd')
                    : role === 'licensed_exporter'
                    ? t('যেমন: ঢাকা লাইসেন্সপ্রাপ্ত রপ্তানি প্রতিষ্ঠান', 'e.g. Dhaka Licensed Export Company')
                    : role === 'verified_buyer'
                    ? t('যেমন: নর্ডিক হোম সোর্সিং জিএমবিএইচ', 'e.g. Nordic Home Sourcing GmbH')
                    : t('যেমন: কমপ্লায়েন্স যাচাই প্রতিষ্ঠান', 'e.g. Compliance Verification Organization')
                }
              />
              {role === 'producer' && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block font-bangla">
                  {t('উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।', 'Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.')}
                </span>
              )}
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
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 text-slate-900 dark:text-white text-sm outline-none transition-colors"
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

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F4F0E6] dark:bg-slate-950 p-4 space-y-3">
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 font-bangla">
                {t('প্রোফাইল ছবি (ঐচ্ছিক)', 'Profile photo (optional)')}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-bangla">
                {selfRegister
                  ? t(
                      'এখনই ছবি যোগ করতে পারেন, অথবা এই ধাপটি বাদ দিয়ে পরে প্রোফাইল থেকে যোগ করতে পারেন।',
                      'Add a photo now, or skip this step and add one later from your profile.'
                    )
                  : t(
                      'এই ধরনের অ্যাকাউন্টে প্রশাসকের অনুমোদনের পর লগইন করে প্রোফাইল থেকে ছবি যোগ করা যাবে। এখন ছবি দেওয়ার দরকার নেই।',
                      'For this account type, you can add a photo from your profile after an administrator approves your account and you sign in. No photo is needed now.'
                    )}
              </p>
            </div>

            {selfRegister && !showPhotoCropper && !photo && (
              <button
                type="button"
                onClick={() => setShowPhotoCropper(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#006A4E]/50 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-[#006A4E] dark:text-emerald-300 font-bangla"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                {t('ছবি যোগ করুন', 'Add a photo')}
              </button>
            )}

            {selfRegister && showPhotoCropper && (
              <PhotoCropper
                t={t}
                confirmLabel={t('এই ছবিটি রাখুন', 'Keep this photo')}
                onConfirm={handlePhotoConfirm}
                onCancel={() => setShowPhotoCropper(false)}
              />
            )}

            {selfRegister && photo && !showPhotoCropper && (
              <div className="flex items-center gap-3">
                {photoPreviewUrl && photoNatural ? (
                  <div className="relative w-16 h-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ring-2 ring-[#006A4E]/30 shrink-0" aria-hidden="true">
                    <img
                      src={photoPreviewUrl}
                      alt=""
                      draggable={false}
                      className="absolute max-w-none"
                      style={{
                        width: photoNatural.width * (64 / photo.crop_size),
                        height: photoNatural.height * (64 / photo.crop_size),
                        left: -photo.crop_x * (64 / photo.crop_size),
                        top: -photo.crop_y * (64 / photo.crop_size),
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#006A4E]/10 flex items-center justify-center shrink-0" aria-hidden="true">
                    <Camera className="w-6 h-6 text-[#006A4E]" />
                  </div>
                )}
                <div className="min-w-0 space-y-1.5">
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-bangla">
                    {t(
                      'ছবি বেছে নেওয়া হয়েছে। অ্যাকাউন্ট খোলার পর ছবিটি আপলোড হবে।',
                      'Photo selected. It will be uploaded once your account is created.'
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPhotoCropper(true)}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 font-bangla"
                    >
                      {t('ছবি বদলান', 'Change photo')}
                    </button>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#F42A41]/50 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#B3122A] dark:text-rose-300 font-bangla"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('ছবি বাদ দিন', 'Remove photo')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary min-h-tap mt-2 justify-center shadow-md"
          >
            <span>
              {loading
                ? photo && selfRegister
                  ? t('অ্যাকাউন্ট খোলা ও ছবি আপলোড হচ্ছে', 'Creating account and uploading photo')
                  : t('প্রক্রিয়া চলছে', 'Submitting')
                : selfRegister
                ? t('অ্যাকাউন্ট খুলুন', 'Create account')
                : t('অনুমোদনের অনুরোধ পাঠান', 'Request access')}
            </span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        </form>

        <div className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
          {t('ইতিমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
          <Link to="/login" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
            {t('লগইন করুন', 'Sign In')}
          </Link>
          <nav aria-label={t('সম্পর্কিত পাতা', 'Related pages')} className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 font-bangla">
            <Link to="/ecosystem" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
            <Link to="/docs" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">{t('নির্দেশিকা', 'Docs')}</Link>
            <Link to="/pitch-deck" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">{t('পিচ ডেক', 'Pitch deck')}</Link>
          </nav>
        </div>
      </div>
    </div>
  );
};
