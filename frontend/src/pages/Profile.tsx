import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Loader2,
  Phone,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  PhotoCropper,
  uploadProfilePhoto,
  type PhotoCropResult,
} from '../components/PhotoCropper';

export interface ProfileData {
  id: string;
  email: string;
  full_name_bn: string | null;
  role: string;
  factory_name: string | null;
  preferred_language: string | null;
  district: string | null;
  division: string | null;
  sector: string | null;
  license_status: string | null;
  phone: string | null;
  phone_masked: string | null;
  location_text: string | null;
  country: string | null;
  city: string | null;
  bio_en: string | null;
  bio_bn: string | null;
  business_info: string | null;
  photo_url: string | null;
  photo_thumb_url: string | null;
  avatar_svg: string | null;
  is_demo: boolean;
  contact_ready: boolean;
}

const SECTORS: Array<{ key: string; bn: string; en: string }> = [
  { key: 'rmg', bn: 'তৈরি পোশাক (RMG)', en: 'Ready-made garments (RMG)' },
  { key: 'jute', bn: 'পাট ও পাটজাত পণ্য', en: 'Jute and jute goods' },
  { key: 'pineapple_fiber', bn: 'আনারসের পাতার আঁশ', en: 'Pineapple leaf fiber' },
  { key: 'handicrafts', bn: 'হস্তশিল্প', en: 'Handicrafts' },
  { key: 'leather', bn: 'চামড়া ও চামড়াজাত পণ্য', en: 'Leather and leather goods' },
  { key: 'frozen_fish', bn: 'হিমায়িত মাছ ও চিংড়ি', en: 'Frozen fish and shrimp' },
  { key: 'ceramics', bn: 'সিরামিক', en: 'Ceramics' },
  { key: 'agro', bn: 'কৃষিপণ্য', en: 'Agro products' },
  { key: 'processed_food', bn: 'প্রক্রিয়াজাত খাবার', en: 'Processed food' },
  { key: 'pharma', bn: 'ওষুধ শিল্প', en: 'Pharmaceuticals' },
  { key: 'plastics', bn: 'প্লাস্টিক পণ্য', en: 'Plastics' },
  { key: 'home_textiles', bn: 'হোম টেক্সটাইল', en: 'Home textiles' },
  { key: 'jute_charcoal', bn: 'পাটকাঠির চারকোল', en: 'Jute stick charcoal' },
  { key: 'furniture', bn: 'আসবাবপত্র', en: 'Furniture' },
  { key: 'bicycles', bn: 'বাইসাইকেল', en: 'Bicycles' },
];

const DIVISIONS: Array<{ value: string; bn: string; en: string }> = [
  { value: 'Dhaka', bn: 'ঢাকা', en: 'Dhaka' },
  { value: 'Chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { value: 'Khulna', bn: 'খুলনা', en: 'Khulna' },
  { value: 'Rajshahi', bn: 'রাজশাহী', en: 'Rajshahi' },
  { value: 'Barishal', bn: 'বরিশাল', en: 'Barishal' },
  { value: 'Sylhet', bn: 'সিলেট', en: 'Sylhet' },
  { value: 'Rangpur', bn: 'রংপুর', en: 'Rangpur' },
  { value: 'Mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh' },
];

const ROLE_LABELS: Record<string, { bn: string; en: string }> = {
  producer: { bn: 'উৎপাদক', en: 'Producer' },
  new_exporter: { bn: 'নতুন রপ্তানিকারক', en: 'New exporter' },
  factory_owner: { bn: 'কারখানার মালিক', en: 'Factory owner' },
  licensed_exporter: { bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', en: 'Licensed exporter' },
  verified_buyer: { bn: 'আন্তর্জাতিক ক্রেতা', en: 'International buyer' },
  compliance_auditor: { bn: 'কমপ্লায়েন্স অডিটর', en: 'Compliance auditor' },
  admin: { bn: 'প্রশাসক', en: 'Administrator' },
};

interface FormState {
  full_name_bn: string;
  factory_name: string;
  preferred_language: string;
  district: string;
  division: string;
  sector: string;
  phone: string;
  location_text: string;
  country: string;
  city: string;
  bio_en: string;
  bio_bn: string;
  business_info: string;
}

const emptyForm: FormState = {
  full_name_bn: '',
  factory_name: '',
  preferred_language: 'bn',
  district: '',
  division: '',
  sector: '',
  phone: '',
  location_text: '',
  country: '',
  city: '',
  bio_en: '',
  bio_bn: '',
  business_info: '',
};

function formFromProfile(profile: ProfileData): FormState {
  return {
    full_name_bn: profile.full_name_bn || '',
    factory_name: profile.factory_name || '',
    preferred_language: profile.preferred_language || 'bn',
    district: profile.district || '',
    division: profile.division || '',
    sector: profile.sector || '',
    phone: profile.phone || '',
    location_text: profile.location_text || '',
    country: profile.country || '',
    city: profile.city || '',
    bio_en: profile.bio_en || '',
    bio_bn: profile.bio_bn || '',
    business_info: profile.business_info || '',
  };
}

function detailMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'detail' in data) {
    const detail = (data as { detail?: unknown }).detail;
    if (typeof detail === 'string' && detail.trim()) return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) =>
          item && typeof item === 'object' && 'msg' in item
            ? String((item as { msg?: unknown }).msg || '')
            : ''
        )
        .filter(Boolean);
      if (messages.length) return messages.join(' ');
    }
  }
  return fallback;
}

function initialsOf(name: string | null | undefined, email: string | null | undefined): string {
  const source = (name || '').trim() || (email || '').split('@')[0] || '?';
  const words = source.split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map((word) => Array.from(word)[0] || '');
  return (letters.join('') || '?').toUpperCase();
}

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-[#006A4E] focus:ring-2 focus:ring-[#006A4E]/20 text-slate-900 dark:text-white text-sm outline-none transition-colors';
const labelClass =
  'block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla';
const hintClass = 'text-[11px] text-slate-500 dark:text-slate-400 mt-1 block font-bangla';

export const Profile: React.FC = () => {
  const { t, isRtl, setUiLang, refreshSession, user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [savedForm, setSavedForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [success, setSuccess] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [showCropper, setShowCropper] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const applyProfile = useCallback((next: ProfileData) => {
    setProfile(next);
    const nextForm = formFromProfile(next);
    setForm(nextForm);
    setSavedForm(nextForm);
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setNeedsLogin(false);
    try {
      const res = await fetch('/api/v1/profile/me', {
        credentials: 'include',
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401 || res.status === 403) {
        setNeedsLogin(true);
        return;
      }
      if (!res.ok) {
        setLoadError(
          detailMessage(
            data,
            t('প্রোফাইল লোড করা যায়নি। আবার চেষ্টা করুন।', 'Your profile could not be loaded. Please try again.')
          )
        );
        return;
      }
      applyProfile(data as ProfileData);
    } catch {
      setLoadError(t('সার্ভারে যোগাযোগ করা সম্ভব হয়নি।', 'Could not connect to the server.'));
    } finally {
      setLoading(false);
    }
  }, [applyProfile, t]);

  useEffect(() => {
    void loadProfile();
    // A photo that failed to upload during registration leaves a note here.
    try {
      const note = sessionStorage.getItem('exportpilot_photo_upload_note');
      if (note) {
        sessionStorage.removeItem('exportpilot_photo_upload_note');
        setPhotoError(note);
      }
    } catch {
      // Session storage can be unavailable in some browser modes.
    }
    // Load once on mount. t changes identity with language, and reloading the
    // profile on a language switch would discard unsaved edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const role = profile?.role || '';
  const isBuyer = role === 'verified_buyer';
  const isAuditor = role === 'compliance_auditor';
  const isProducerSide =
    role === 'producer' ||
    role === 'new_exporter' ||
    role === 'factory_owner' ||
    role === 'licensed_exporter';
  const showBdLocation = isProducerSide || isAuditor || role === 'admin';
  const showSector = isProducerSide || isBuyer || role === 'admin';
  const showCountryCity = isBuyer || role === 'admin';

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedForm),
    [form, savedForm]
  );

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setSuccess('');
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (form.full_name_bn.trim().length < 2) {
      errors.full_name_bn = t('আপনার নাম লিখুন।', 'Please enter your name.');
    }
    const phone = form.phone.trim();
    if (!phone) {
      errors.phone = t('মোবাইল নম্বর দিন। পাসওয়ার্ড ভুলে গেলে অ্যাডমিন এই নম্বরে কল করবেন।', 'Enter your phone number. An admin will call it if you forget your password.');
    } else {
      const digits = phone.replace(/\D/g, '');
      if (!/^[+()\-.\s\d]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
        errors.phone = t(
          'সঠিক ফোন নম্বর লিখুন। দেশের কোডসহ লিখলে ভালো হয়, যেমন +8801XXXXXXXXX।',
          'Enter a valid phone number, ideally with country code, for example +8801XXXXXXXXX.'
        );
      }
    }
    if (form.bio_bn.length > 1000) {
      errors.bio_bn = t('বাংলা পরিচিতি ১০০০ অক্ষরের মধ্যে রাখুন।', 'Keep the Bangla bio within 1000 characters.');
    }
    if (form.bio_en.length > 1000) {
      errors.bio_en = t('ইংরেজি পরিচিতি ১০০০ অক্ষরের মধ্যে রাখুন।', 'Keep the English bio within 1000 characters.');
    }
    if (form.business_info.length > 2000) {
      errors.business_info = t('ব্যবসার তথ্য ২০০০ অক্ষরের মধ্যে রাখুন।', 'Keep business information within 2000 characters.');
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile || saving) return;
    setSaveError('');
    setSuccess('');
    if (!validate()) {
      setSaveError(t('কয়েকটি জায়গা ঠিক করে আবার চেষ্টা করুন।', 'Please fix the highlighted fields and try again.'));
      return;
    }

    // Only send fields that are shown for this role, so a hidden empty field
    // can never wipe a value stored earlier.
    const payload: Record<string, string> = {
      full_name_bn: form.full_name_bn.trim(),
      factory_name: form.factory_name.trim(),
      preferred_language: form.preferred_language,
      phone: form.phone.trim(),
      location_text: form.location_text.trim(),
      bio_en: form.bio_en.trim(),
      bio_bn: form.bio_bn.trim(),
      business_info: form.business_info.trim(),
    };
    if (showBdLocation) {
      payload.district = form.district.trim();
      payload.division = form.division.trim();
    }
    if (showSector) payload.sector = form.sector;
    if (showCountryCity) {
      payload.country = form.country.trim();
      payload.city = form.city.trim();
    }

    setSaving(true);
    try {
      const res = await fetch('/api/v1/profile/me', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveError(
          detailMessage(data, t('প্রোফাইল সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', 'Your profile could not be saved. Please try again.'))
        );
        return;
      }
      applyProfile(data as ProfileData);
      if (form.preferred_language === 'bn' || form.preferred_language === 'en') {
        setUiLang(form.preferred_language);
      }
      void refreshSession();
      setSuccess(t('প্রোফাইল সংরক্ষণ হয়েছে।', 'Your profile has been saved.'));
    } catch {
      setSaveError(t('সার্ভারে যোগাযোগ করা সম্ভব হয়নি।', 'Could not connect to the server.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoConfirm = async (result: PhotoCropResult) => {
    setPhotoBusy(true);
    setPhotoError('');
    setSuccess('');
    try {
      const updated = await uploadProfilePhoto<ProfileData>(result);
      // Only the photo changed. Keep any unsaved form edits as they are.
      setProfile(updated);
      setShowCropper(false);
      setSuccess(t('প্রোফাইল ছবি আপডেট হয়েছে।', 'Your profile photo has been updated.'));
    } catch (err) {
      setPhotoError(
        err instanceof Error && err.message
          ? err.message
          : t('ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।', 'The photo could not be uploaded. Please try again.')
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePhotoDelete = async () => {
    setPhotoBusy(true);
    setPhotoError('');
    setSuccess('');
    try {
      const res = await fetch('/api/v1/profile/me/photo', {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPhotoError(
          detailMessage(data, t('ছবি মুছে ফেলা যায়নি। আবার চেষ্টা করুন।', 'The photo could not be removed. Please try again.'))
        );
        return;
      }
      setProfile(data as ProfileData);
      setConfirmingDelete(false);
      setSuccess(t('প্রোফাইল ছবি মুছে ফেলা হয়েছে। এখন নামের প্রথম অক্ষর দেখাবে।', 'Your profile photo has been removed. Your initials will be shown instead.'));
    } catch {
      setPhotoError(t('সার্ভারে যোগাযোগ করা সম্ভব হয়নি।', 'Could not connect to the server.'));
    } finally {
      setPhotoBusy(false);
    }
  };

  const avatarUrl = profile?.photo_url || profile?.photo_thumb_url || '';
  // avatar_svg may be a URL or inline markup. Only a URL is rendered as an
  // image; inline markup from the server is never injected into the page,
  // and the initials circle below covers that case.
  const avatarSvgUrl =
    profile?.avatar_svg && /^(https?:\/\/|\/|data:image\/)/.test(profile.avatar_svg.trim())
      ? profile.avatar_svg.trim()
      : '';
  const roleLabel = ROLE_LABELS[role]
    ? t(ROLE_LABELS[role].bn, ROLE_LABELS[role].en)
    : role;
  const organizationLabel = isAuditor
    ? t('অডিট / সার্টিফিকেশন সংস্থার নাম', 'Audit organization')
    : isBuyer
      ? t('বায়ার প্রতিষ্ঠানের নাম', 'Buyer company name')
      : role === 'producer'
        ? t('আপনার খামার / প্রতিষ্ঠানের নাম', 'Farm or business name')
        : role === 'new_exporter'
          ? t('আপনার প্রতিষ্ঠানের নাম', 'Business name')
          : t('কারখানা / প্রতিষ্ঠানের নাম', 'Factory or business name');
  const businessInfoLabel = isAuditor
    ? t('সংস্থার তথ্য', 'Organization information')
    : isBuyer
      ? t('প্রতিষ্ঠানের তথ্য ও কী কিনতে চান', 'Company information and what you buy')
      : t('ব্যবসার তথ্য', 'Business information');

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center gap-3" role="status" aria-busy="true">
        <Loader2 className="w-8 h-8 animate-spin text-[#006A4E]" aria-hidden="true" />
        <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla">
          {t('প্রোফাইল লোড হচ্ছে', 'Loading your profile')}
        </p>
      </div>
    );
  }

  if (needsLogin) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white font-bangla">
          {t('আগে লগইন করুন', 'Please sign in first')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 font-bangla">
          {t('প্রোফাইল দেখতে ও বদলাতে আপনার অ্যাকাউন্টে লগইন করতে হবে।', 'Sign in to your account to view and edit your profile.')}
        </p>
        <Link
          to="/login"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#006A4E] px-5 py-2.5 text-sm font-semibold text-white font-bangla"
        >
          {t('লগইন করুন', 'Sign in')}
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 mx-auto text-[#F42A41]" aria-hidden="true" />
        <p role="alert" className="text-sm text-slate-700 dark:text-slate-300 font-bangla">
          {loadError || t('প্রোফাইল লোড করা যায়নি।', 'Your profile could not be loaded.')}
        </p>
        <button
          type="button"
          onClick={() => void loadProfile()}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#006A4E] px-5 py-2.5 text-sm font-semibold text-white font-bangla"
        >
          {t('আবার চেষ্টা করুন', 'Try again')}
        </button>
      </div>
    );
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="max-w-3xl mx-auto px-4 py-10 motion-safe:animate-fade-in">
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F4F0E6] dark:bg-slate-900 p-5 sm:p-8 shadow-md space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white font-bangla">
            {t('আমার প্রোফাইল', 'My profile')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-bangla">
            {t(
              'এই তথ্য দিয়ে অন্যরা আপনাকে চিনতে ও যোগাযোগ করতে পারবে। ফোন নম্বর কখনোই সবার সামনে দেখানো হয় না।',
              'This information helps others recognise and contact you. Your phone number is never shown publicly.'
            )}
          </p>
        </div>

        {success && (
          <div role="status" className="p-3.5 rounded-xl border border-[#006A4E]/40 bg-white dark:bg-slate-950 text-[#006A4E] dark:text-emerald-300 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-bangla">{success}</span>
          </div>
        )}
        {saveError && (
          <div role="alert" className="p-3.5 rounded-xl border border-[#F42A41]/40 bg-white dark:bg-slate-950 text-[#B3122A] dark:text-rose-300 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-bangla">{saveError}</span>
          </div>
        )}

        <section aria-labelledby="change-password-heading" className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 id="change-password-heading" className="text-base font-semibold font-bangla">{t('পাসওয়ার্ড বদলান', 'Change password')}</h2>
          {user?.must_change_password && <p role="alert" className="text-sm text-[#B3122A] font-bangla">{t('অ্যাডমিন অস্থায়ী পাসওয়ার্ড দিয়েছেন। এখনই নিজের নতুন পাসওয়ার্ড বসান।', 'An admin set a temporary password. Set your own new password now.')}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} placeholder={t('বর্তমান বা অস্থায়ী পাসওয়ার্ড','Current or temporary password')} className={inputClass} />
            <input type="password" autoComplete="new-password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} placeholder={t('নতুন পাসওয়ার্ড, কমপক্ষে ১২ অক্ষর','New password, at least 12 characters')} className={inputClass} />
          </div>
          <button type="button" className="min-h-[44px] px-4 py-2 rounded-xl bg-[#006A4E] text-white text-sm font-semibold font-bangla" onClick={async()=>{
            const res=await fetch('/api/v1/auth/me/change-password',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({current_password:currentPassword,new_password:newPassword})});
            const data=await res.json().catch(()=>({}));
            if(res.ok){setCurrentPassword('');setNewPassword('');setPasswordMsg(t('পাসওয়ার্ড বদলানো হয়েছে।','Password changed.'));await refreshSession();}
            else setPasswordMsg(data.detail||t('পাসওয়ার্ড বদলানো যায়নি।','Could not change password.'));
          }}>{t('পাসওয়ার্ড বদলান','Change password')}</button>
          {passwordMsg && <p role="status" className="text-sm font-bangla">{passwordMsg}</p>}
        </section>

        {/* Photo */}
        <section aria-labelledby="profile-photo-heading" className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h2 id="profile-photo-heading" className="sr-only">
            {t('প্রোফাইল ছবি', 'Profile photo')}
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {avatarUrl || avatarSvgUrl ? (
              <img
                src={avatarUrl || avatarSvgUrl}
                alt={t('আপনার প্রোফাইল ছবি', 'Your profile photo')}
                className="w-24 h-24 rounded-full object-cover ring-2 ring-[#006A4E]/30 shrink-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-24 h-24 rounded-full bg-[#006A4E] text-white flex items-center justify-center text-3xl font-semibold shrink-0 select-none"
              >
                {initialsOf(profile.full_name_bn, profile.email)}
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <p className="text-lg font-semibold text-slate-900 dark:text-white font-bangla truncate">
                {profile.full_name_bn || profile.email}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400" dir="ltr">
                {profile.email}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {roleLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#006A4E]/10 text-[#006A4E] dark:text-emerald-300 px-2.5 py-1 text-xs font-semibold font-bangla">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {roleLabel}
                  </span>
                )}
                {profile.license_status && (
                  <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 text-xs font-semibold font-bangla">
                    {t('লাইসেন্সের অবস্থা', 'License status')}: {profile.license_status}
                  </span>
                )}
                {profile.is_demo && (
                  <span className="inline-flex items-center rounded-full bg-[#F42A41]/10 text-[#B3122A] dark:text-rose-300 px-2.5 py-1 text-xs font-semibold font-bangla">
                    {t('ডেমো অ্যাকাউন্ট', 'Demo account')}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 text-xs font-semibold font-bangla">
                  {profile.contact_ready
                    ? t('যোগাযোগের জন্য প্রস্তুত', 'Ready for contact')
                    : t('যোগাযোগের তথ্য এখনো অসম্পূর্ণ', 'Contact details still incomplete')}
                </span>
              </div>
            </div>
          </div>

          {photoError && (
            <p role="alert" className="rounded-xl border border-[#F42A41]/40 bg-[#F4F0E6] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#B3122A] dark:text-rose-300 font-bangla">
              {photoError}
            </p>
          )}

          {!showCropper && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => {
                  setShowCropper(true);
                  setConfirmingDelete(false);
                  setPhotoError('');
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 font-bangla"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                {avatarUrl
                  ? t('ছবি বদলান', 'Change photo')
                  : t('ছবি যোগ করুন', 'Add a photo')}
              </button>
              {avatarUrl && !confirmingDelete && (
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F42A41]/50 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-[#B3122A] dark:text-rose-300 disabled:opacity-60 font-bangla"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  {t('ছবি মুছে ফেলুন', 'Remove photo')}
                </button>
              )}
            </div>
          )}

          {confirmingDelete && (
            <div className="rounded-xl border border-[#F42A41]/40 bg-[#F4F0E6] dark:bg-slate-900 p-4 space-y-3">
              <p className="text-sm text-slate-800 dark:text-slate-200 font-bangla">
                {t(
                  'প্রোফাইল ছবিটি মুছে ফেলবেন? এরপর আপনার নামের প্রথম অক্ষর দিয়ে তৈরি ছবি দেখাবে।',
                  'Remove your profile photo? Your initials will be shown instead.'
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => void handlePhotoDelete()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#F42A41] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 font-bangla"
                >
                  {photoBusy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  {t('হ্যাঁ, মুছে ফেলুন', 'Yes, remove it')}
                </button>
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => setConfirmingDelete(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-60 font-bangla"
                >
                  {t('না, থাকুক', 'No, keep it')}
                </button>
              </div>
            </div>
          )}

          {showCropper && (
            <div className="space-y-3">
              <PhotoCropper
                t={t}
                confirmLabel={
                  photoBusy
                    ? t('আপলোড হচ্ছে', 'Uploading')
                    : t('ছবিটি আপলোড করুন', 'Upload this photo')
                }
                onConfirm={(result) => {
                  if (!photoBusy) void handlePhotoConfirm(result);
                }}
                onCancel={() => setShowCropper(false)}
              />
              {photoBusy && (
                <p role="status" className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-bangla">
                  <Loader2 className="w-4 h-4 animate-spin text-[#006A4E]" aria-hidden="true" />
                  {t('ছবি আপলোড হচ্ছে, একটু অপেক্ষা করুন।', 'Uploading your photo, please wait.')}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Details form */}
        <form onSubmit={handleSave} className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={labelClass}>
                {t('আপনার নাম (বাংলা বা ইংরেজি)', 'Full name')}
              </label>
              <input
                id="profile-name"
                type="text"
                value={form.full_name_bn}
                onChange={(event) => setField('full_name_bn', event.target.value)}
                required
                maxLength={120}
                aria-invalid={Boolean(fieldErrors.full_name_bn)}
                className={inputClass}
                placeholder={t('যেমন: রহিম উদ্দিন', 'e.g. Rahim Uddin')}
              />
              {fieldErrors.full_name_bn && (
                <span role="alert" className="text-xs text-[#B3122A] dark:text-rose-300 mt-1 block font-bangla">
                  {fieldErrors.full_name_bn}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="profile-organization" className={labelClass}>
                {organizationLabel}
              </label>
              <input
                id="profile-organization"
                type="text"
                value={form.factory_name}
                onChange={(event) => setField('factory_name', event.target.value)}
                maxLength={160}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profile-phone" className={`${labelClass} flex items-center gap-1.5`}>
                <Phone className="w-4 h-4 text-[#006A4E] dark:text-emerald-400" aria-hidden="true" />
                {t('ফোন নম্বর', 'Phone number')}
              </label>
              <input
                id="profile-phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => setField('phone', event.target.value)}
                maxLength={24}
                aria-invalid={Boolean(fieldErrors.phone)}
                className={`${inputClass} text-start`}
                placeholder="+8801XXXXXXXXX"
              />
              {fieldErrors.phone ? (
                <span role="alert" className="text-xs text-[#B3122A] dark:text-rose-300 mt-1 block font-bangla">
                  {fieldErrors.phone}
                </span>
              ) : (
                <span className={hintClass}>
                  {profile.phone_masked
                    ? t(
                        `অন্যরা শুধু আড়াল করা নম্বর দেখবে: ${profile.phone_masked}। পুরো নম্বর কখনোই সবার সামনে দেখানো হয় না।`,
                        `Others only see a masked number: ${profile.phone_masked}. Your full number is never shown publicly.`
                      )
                    : t(
                        'ফোন নম্বর কখনোই সবার সামনে দেখানো হয় না। খোঁজার তালিকায় শুধু আড়াল করা নম্বর দেখাবে।',
                        'Your phone number is never shown publicly. In discovery lists only a masked number is shown.'
                      )}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="profile-language" className={labelClass}>
                {t('পছন্দের ভাষা', 'Preferred language')}
              </label>
              <select
                id="profile-language"
                value={form.preferred_language}
                onChange={(event) => setField('preferred_language', event.target.value)}
                className={inputClass}
              >
                <option value="bn">বাংলা - Bangla (BN)</option>
                <option value="en">English - English (EN)</option>
                {form.preferred_language !== 'bn' && form.preferred_language !== 'en' && (
                  <option value={form.preferred_language}>
                    {form.preferred_language.toUpperCase()}
                  </option>
                )}
              </select>
              <span className={hintClass}>
                {t(
                  'এখানে বাংলা বা ইংরেজি বেছে নিলে পুরো অ্যাপের ভাষাও বদলে যাবে। অন্য ভাষা উপরের ভাষা মেনু থেকে বেছে নেওয়া যায়।',
                  'Choosing Bangla or English here also changes the app language. Other languages can be picked from the language menu above.'
                )}
              </span>
            </div>

            {showSector && (
              <div>
                <label htmlFor="profile-sector" className={labelClass}>
                  {isBuyer
                    ? t('যে খাতের পণ্য খুঁজছেন', 'Sector you are sourcing from')
                    : t('আপনার খাত', 'Your sector')}
                </label>
                <select
                  id="profile-sector"
                  value={form.sector}
                  onChange={(event) => setField('sector', event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t('খাত বেছে নিন', 'Select a sector')}</option>
                  {SECTORS.map((sector) => (
                    <option key={sector.key} value={sector.key}>
                      {t(sector.bn, sector.en)}
                    </option>
                  ))}
                  {form.sector && !SECTORS.some((sector) => sector.key === form.sector) && (
                    <option value={form.sector}>{form.sector}</option>
                  )}
                </select>
              </div>
            )}

            {showBdLocation && (
              <>
                <div>
                  <label htmlFor="profile-district" className={labelClass}>
                    {t('জেলা', 'District')}
                  </label>
                  <input
                    id="profile-district"
                    type="text"
                    value={form.district}
                    onChange={(event) => setField('district', event.target.value)}
                    maxLength={80}
                    className={inputClass}
                    placeholder={t('যেমন: যশোর', 'e.g. Jashore')}
                  />
                </div>
                <div>
                  <label htmlFor="profile-division" className={labelClass}>
                    {t('বিভাগ', 'Division')}
                  </label>
                  <select
                    id="profile-division"
                    value={form.division}
                    onChange={(event) => setField('division', event.target.value)}
                    className={inputClass}
                  >
                    <option value="">{t('বিভাগ বেছে নিন', 'Select a division')}</option>
                    {DIVISIONS.map((division) => (
                      <option key={division.value} value={division.value}>
                        {t(division.bn, division.en)}
                      </option>
                    ))}
                    {form.division && !DIVISIONS.some((division) => division.value === form.division) && (
                      <option value={form.division}>{form.division}</option>
                    )}
                  </select>
                </div>
              </>
            )}

            {showCountryCity && (
              <>
                <div>
                  <label htmlFor="profile-country" className={labelClass}>
                    {t('দেশ', 'Country')}
                  </label>
                  <input
                    id="profile-country"
                    type="text"
                    autoComplete="country-name"
                    value={form.country}
                    onChange={(event) => setField('country', event.target.value)}
                    maxLength={80}
                    className={inputClass}
                    placeholder={t('যেমন: জার্মানি', 'e.g. Germany')}
                  />
                </div>
                <div>
                  <label htmlFor="profile-city" className={labelClass}>
                    {t('শহর', 'City')}
                  </label>
                  <input
                    id="profile-city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(event) => setField('city', event.target.value)}
                    maxLength={80}
                    className={inputClass}
                    placeholder={t('যেমন: হামবুর্গ', 'e.g. Hamburg')}
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="profile-location" className={labelClass}>
                {t('ঠিকানা / এলাকা', 'Location')}
              </label>
              <input
                id="profile-location"
                type="text"
                value={form.location_text}
                onChange={(event) => setField('location_text', event.target.value)}
                maxLength={200}
                className={inputClass}
                placeholder={
                  isBuyer
                    ? t('যেমন: হামবুর্গ, জার্মানি', 'e.g. Hamburg, Germany')
                    : t('যেমন: সাভার, ঢাকা', 'e.g. Savar, Dhaka')
                }
              />
              <span className={hintClass}>
                {t('শুধু এলাকা বা শহরের নাম লিখুন। বাসার পুরো ঠিকানা দেওয়ার দরকার নেই।', 'Write only your area or city. There is no need to share a full home address.')}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio-bn" className={labelClass}>
              {t('নিজের পরিচিতি (বাংলায়)', 'About you (in Bangla)')}
            </label>
            <textarea
              id="profile-bio-bn"
              value={form.bio_bn}
              onChange={(event) => setField('bio_bn', event.target.value)}
              rows={3}
              maxLength={1000}
              aria-invalid={Boolean(fieldErrors.bio_bn)}
              className={`${inputClass} resize-y`}
              placeholder={t('আপনি কী করেন, কোথা থেকে কাজ করেন, সংক্ষেপে লিখুন।', 'Write briefly what you do and where you work from.')}
            />
            <span className={hintClass}>{form.bio_bn.length} / 1000</span>
            {fieldErrors.bio_bn && (
              <span role="alert" className="text-xs text-[#B3122A] dark:text-rose-300 mt-1 block font-bangla">
                {fieldErrors.bio_bn}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="profile-bio-en" className={labelClass}>
              {t('নিজের পরিচিতি (ইংরেজিতে)', 'About you (in English)')}
            </label>
            <textarea
              id="profile-bio-en"
              value={form.bio_en}
              onChange={(event) => setField('bio_en', event.target.value)}
              rows={3}
              maxLength={1000}
              aria-invalid={Boolean(fieldErrors.bio_en)}
              className={`${inputClass} resize-y`}
              placeholder="Write briefly what you do and where you work from."
            />
            <span className={hintClass}>{form.bio_en.length} / 1000</span>
            {fieldErrors.bio_en && (
              <span role="alert" className="text-xs text-[#B3122A] dark:text-rose-300 mt-1 block font-bangla">
                {fieldErrors.bio_en}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="profile-business-info" className={labelClass}>
              {businessInfoLabel}
            </label>
            <textarea
              id="profile-business-info"
              value={form.business_info}
              onChange={(event) => setField('business_info', event.target.value)}
              rows={4}
              maxLength={2000}
              aria-invalid={Boolean(fieldErrors.business_info)}
              className={`${inputClass} resize-y`}
              placeholder={
                isAuditor
                  ? t('আপনার সংস্থা কোন কোন যাচাই ও সার্টিফিকেশনের কাজ করে, লিখুন।', 'Describe the audits and certifications your organization performs.')
                  : isBuyer
                    ? t('আপনার প্রতিষ্ঠান কী কেনে, কোন বাজারের জন্য কেনে, লিখুন।', 'Describe what your company buys and for which market.')
                    : t('আপনার পণ্য, উৎপাদন ক্ষমতা ও রপ্তানির অভিজ্ঞতা সম্পর্কে লিখুন।', 'Describe your products, production capacity and export experience.')
              }
            />
            <span className={hintClass}>{form.business_info.length} / 2000</span>
            {fieldErrors.business_info && (
              <span role="alert" className="text-xs text-[#B3122A] dark:text-rose-300 mt-1 block font-bangla">
                {fieldErrors.business_info}
              </span>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla" role="status">
              {dirty
                ? t('সংরক্ষণ না করা পরিবর্তন আছে।', 'You have unsaved changes.')
                : t('সব পরিবর্তন সংরক্ষিত আছে।', 'All changes are saved.')}
            </p>
            <button
              type="submit"
              disabled={saving || !dirty}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00573F] disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006A4E] focus-visible:ring-offset-2 font-bangla"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              {saving ? t('সংরক্ষণ হচ্ছে', 'Saving') : t('পরিবর্তন সংরক্ষণ করুন', 'Save changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
