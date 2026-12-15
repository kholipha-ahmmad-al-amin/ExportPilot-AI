import React, { useState, useEffect } from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {Shield, Cpu, Database, CheckCircle2, Lock, LogOut, AlertCircle, ArrowRight, Search, RefreshCw, Activity, Server, FileText} from 'lucide-react';
import { ListPager } from '../components/ui/ListPager';

const ROLE_LABEL: Record<string, [string, string]> = {
  producer: ['উৎপাদক', 'Producer'],
  new_exporter: ['নতুন রপ্তানিকারক', 'New exporter'],
  licensed_exporter: ['লাইসেন্সপ্রাপ্ত রপ্তানিকারক', 'Licensed exporter'],
  factory_owner: ['কারখানার মালিক', 'Factory owner'],
  exporter: ['কারখানার মালিক', 'Factory owner'],
  verified_buyer: ['ক্রেতা', 'Buyer'],
  buyer: ['ক্রেতা', 'Buyer'],
  compliance_auditor: ['অডিটর', 'Auditor'],
  auditor: ['অডিটর', 'Auditor'],
  admin: ['অ্যাডমিন', 'Admin'],
};

interface SystemUser {
  id: string;
  email: string;
  full_name_bn: string;
  role: string;
  factory_name: string;
  is_active: boolean;
  is_verified: boolean;
  is_demo?: boolean;
  created_at?: string;
}

interface SystemStats {
  status: string;
  timestamp: string;
  users: {
    total: number;
    active: number;
    suspended: number;
  };
  trade_metrics: {
    products_scanned: number;
    global_buyers_indexed: number;
    analysis_runs: number;
    illustrative_records_excluded: number;
  };
  cloud_telemetry: {
    plan: string;
    region: string;
    ram_allocated: string;
    cpu_cores: string;
    student_credit_total: number | null;
    estimated_burn_rate_usd: number | null;
    projected_runway_months: string;
    custom_domain_ssl: string;
    websockets: string;
  };
  engine_status: {
    trade_pipeline: string;
    mcp_protocol: string;
    voice_transcription: string;
    carbon_parser: string;
    trade_advisor: string;
  };
}

interface ResetRequest { id:string; user_id:string; name:string; email:string; phone:string|null; role:string; district:string|null; status:string; requested_at:string|null; resolved_at:string|null; resolution_note:string|null; }
interface SecurityEvent {
  id: string;
  name: string;
  category: string;
  status: string;
  details: string;
  timestamp: string | null;
}

interface OversightAgreement {
  id: string;
  product_title: string;
  hs_code: string;
  quantity_units: number;
  agreed_unit_price_usd: number;
  destination_country: string;
  stage: string;
  latest_lc_check?: { status?: string; discrepancy_count?: number } | null;
}

type TradeProvider = 'local_deterministic' | 'azure_openai' | 'gemini_flash';

export const AdminPanel: React.FC = () => {
  const { user, logout, t } = useAuth();
  const isAdmin = user && user.role === 'admin';

  const [activeTab, setActiveTab] = useState<'telemetry' | 'users' | 'security' | 'router'>('users');
  const [modelRouter, setModelRouter] = useState<TradeProvider>('local_deterministic');
  const [providerAvailability, setProviderAvailability] = useState<Record<TradeProvider, boolean>>({
    local_deterministic: true,
    azure_openai: false,
    gemini_flash: false,
  });
  const [savingProvider, setSavingProvider] = useState(false);
  const [usersList, setUsersList] = useState<SystemUser[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [resetQueue, setResetQueue] = useState<ResetRequest[]>([]);
  const [tempPasswords, setTempPasswords] = useState<Record<string,string>>({});
  const [oversightAgreements, setOversightAgreements] = useState<OversightAgreement[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [auditScore, setAuditScore] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [telemetryError, setTelemetryError] = useState('');
  const [eventsError, setEventsError] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [userPage, setUserPage] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Fetch users & telemetry
  const fetchTelemetry = async () => {
    setTelemetryError('');
    try {
      const res = await fetch('/api/v1/auth/system-stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        throw new Error('Failed to load telemetry');
      }
    } catch {
      setStats(null);
      setTelemetryError(t('সিস্টেম পরিসংখ্যান লোড করা যায়নি।', 'Could not load system statistics.'));
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    setUsersError('');
    try {
      const res = await fetch('/api/v1/auth/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      } else {
        throw new Error('Failed to load users');
      }
    } catch {
      setUsersList([]);
      setUsersError(t('ব্যবহারকারীর তালিকা লোড করা যায়নি।', 'Could not load the user directory.'));
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchSecurityEvents = async () => {
    setEventsError('');
    try {
      const res = await fetch('/api/v1/audit/events');
      if (res.ok) setSecurityEvents(await res.json());
      else throw new Error('Failed to load events');
    } catch {
      setSecurityEvents([]);
      setEventsError(t('নিরাপত্তা ইভেন্ট লোড করা যায়নি।', 'Could not load security events.'));
    }
  };

  const fetchResetQueue = async () => {
    try { const res = await fetch('/api/v1/auth/admin/password-reset-queue', { credentials: 'include' }); if (res.ok) setResetQueue(await res.json()); } catch {}
  };
  const setTemporaryPassword = async (id: string) => {
    const temporary_password = tempPasswords[id] || '';
    if (temporary_password.length < 12) { showToast(t('অস্থায়ী পাসওয়ার্ড কমপক্ষে ১২ অক্ষর, অক্ষর আর সংখ্যা মিলিয়ে দিন।','Temporary password needs 12+ characters with letters and numbers.')); return; }
    const res = await fetch(`/api/v1/auth/admin/password-reset-queue/${id}/set-temporary-password`, { method:'POST', credentials:'include', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ temporary_password }) });
    if (res.ok) { setTempPasswords((prev)=>({...prev,[id]:''})); showToast(t('অস্থায়ী পাসওয়ার্ড বসানো হয়েছে। ব্যবহারকারীকে কল করে জানান, লগইনের পর তিনি বদলাতে বাধ্য হবেন।','Temporary password set. Call the user to share it. They must change it on next login.')); fetchResetQueue(); fetchSecurityEvents(); }
    else { const e=await res.json().catch(()=>({})); showToast(e.detail||t('পাসওয়ার্ড বসানো যায়নি।','Could not set password.')); }
  };
  const resolveReset = async (id: string) => {
    const res = await fetch(`/api/v1/auth/admin/password-reset-queue/${id}/resolve`, { method:'POST', credentials:'include' });
    if (res.ok) { showToast(t('অনুরোধ শেষ করা হয়েছে।','Request resolved.')); fetchResetQueue(); }
  };
  const bdWhatsApp = (phone: string | null) => { if(!phone) return null; const d=phone.replace(/\D/g,''); const intl=d.startsWith('880')?d:d.startsWith('01')&&d.length===11?'88'+d:null; return intl?`https://wa.me/${intl}`:null; };

  const fetchAuditScore = async () => {
    try {
      const res = await fetch('/api/v1/audit/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!res.ok) throw new Error('Audit is unavailable');
      const data = await res.json();
      setAuditScore(typeof data.total_score === 'number' ? data.total_score : null);
    } catch {
      setAuditScore(null);
    }
  };

  const fetchModelProvider = async () => {
    try {
      const res = await fetch('/api/v1/auth/admin/model-provider');
      if (!res.ok) throw new Error('Provider settings are unavailable');
      const data = await res.json();
      setModelRouter(data.provider as TradeProvider);
      setProviderAvailability(data.available);
    } catch {
      showToast(t('সেবার অবস্থা পাওয়া যায়নি।', 'Could not load provider settings.'));
    }
  };

  const updateModelProvider = async (provider: TradeProvider) => {
    if (!providerAvailability[provider] || savingProvider) return;
    setSavingProvider(true);
    try {
      const res = await fetch('/api/v1/auth/admin/model-provider', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Could not update provider');
      setModelRouter(data.provider as TradeProvider);
      setProviderAvailability(data.available);
      showToast(t('বাণিজ্য পরামর্শের সেবা পরিবর্তন করা হয়েছে।', 'Trade advice provider updated.'));
    } catch (error) {
      showToast(error instanceof Error ? error.message : t('সেবা পরিবর্তন করা যায়নি।', 'Could not update provider.'));
    } finally {
      setSavingProvider(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchTelemetry();
      fetchUsers();
      fetchSecurityEvents();
      fetchResetQueue();
      fetchAuditScore();
      fetchModelProvider();
      fetch('/api/v1/rfq/agreements?include_all=true', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : []))
        .then((rows) => setOversightAgreements(Array.isArray(rows) ? rows : []))
        .catch(() => setOversightAgreements([]));
    }
  }, [isAdmin]);

  const handleVerifyUser = async (userId: string, verify: boolean) => {
    try {
      const res = await fetch(`/api/v1/auth/users/${userId}/verify`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_verified: verify }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, is_verified: updated.is_verified } : u))
        );
        showToast(
          updated.is_verified
            ? t('অ্যাকাউন্ট অনুমোদন করা হয়েছে।', 'Account approved and verified.')
            : t('অ্যাকাউন্ট পুনরায় অপেক্ষমাণ অবস্থায় রাখা হয়েছে।', 'Account marked as pending approval.')
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.detail || t('যাচাই হালনাগাদ করা যায়নি।', 'Failed to update verification.'));
      }
    } catch {
      showToast(t('যাচাই হালনাগাদ করা যায়নি।', 'Could not reach the account service.'));
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/v1/auth/users/${userId}/toggle-status`, {
        method: 'POST',
      });
      if (res.ok) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, is_active: !currentStatus } : u))
        );
        showToast(
          currentStatus
            ? t('অ্যাকাউন্ট সফলভাবে নিষ্ক্রিয় করা হয়েছে।', 'Account suspended successfully.')
            : t('অ্যাকাউন্ট সফলভাবে সক্রিয় করা হয়েছে।', 'Account activated successfully.')
        );
      } else {
        const err = await res.json();
        showToast(err.detail || t('অ্যাকশন সম্পন্ন করা যায়নি।', 'Failed to update account status.'));
      }
    } catch {
      showToast(t('অ্যাকশন সম্পন্ন করা যায়নি।', 'Could not reach the account service.'));
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/v1/auth/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: updated.role, is_verified: updated.is_verified } : u))
        );
        showToast(t('অ্যাকাউন্টের ভূমিকা সফলভাবে পরিবর্তন করা হয়েছে।', 'Account role updated successfully.'));
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.detail || t('ভূমিকা পরিবর্তন করা যায়নি।', 'Failed to update account role.'));
      }
    } catch {
      showToast(t('ভূমিকা পরিবর্তন করা যায়নি।', 'Could not reach the account service.'));
    }
  };

  const isDemoUser = (u: SystemUser) => Boolean(u.is_demo) || u.email.toLowerCase().endsWith('@exportpilot.com');
  const currentRoleLabel = user ? (ROLE_LABEL[user.role] ? t(ROLE_LABEL[user.role][0], ROLE_LABEL[user.role][1]) : user.role.split('_').join(' ')) : '';

  // If NOT authenticated as an administrator, show access restricted gate.
  // Admin queue stays admin only. Other roles keep their own workspaces.
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 animate-fade-in">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-xl text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
              Privileged access only
            </span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-3 font-bangla">
              {t('অ্যাডমিন প্রিভিলেজ প্রয়োজন', 'Administrator Privileges Required')}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed font-bangla">
              {user ? (
                t(
                  `আপনি বর্তমানে ${currentRoleLabel} অ্যাকাউন্টে লগইন আছেন। এই কনসোল শুধু অ্যাডমিনের জন্য। আপনার কাজের জায়গা থেকে এগোন।`,
                  `You are signed in as ${currentRoleLabel}. This console is for administrators only. Continue from your own workspace.`
                )
              ) : (
                t(
                  'এই কনসোলে প্রবেশের জন্য অনুমোদিত অ্যাডমিন একাউন্টে সাইন ইন করুন।',
                  'Please sign in with a verified administrator account to access this console.'
                )
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/ecosystem"
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <span>{t('ইকোসিস্টেমে যান', 'Go to ecosystem')}</span>
            </Link>
            <Link
              to="/profile"
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <span>{t('আমার প্রোফাইল', 'My profile')}</span>
            </Link>
            <Link
              to="/docs"
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <span>{t('গাইড দেখুন', 'Read the guide')}</span>
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
            >
              <span>{t('অ্যাডমিন লগইন', 'Admin Login')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filtered users
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.full_name_bn.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.factory_name.toLowerCase().includes(userSearch.toLowerCase());

    if (roleFilter === 'all') return matchesSearch;
    if (roleFilter === 'pending') return matchesSearch && !u.is_verified;
    if (roleFilter === 'demo') return matchesSearch && isDemoUser(u);
    // Legacy aliases stay readable, canonical roles are the 6 current user roles plus admin (admin not counted).
    if (roleFilter === 'factory_owner') return matchesSearch && (u.role === 'factory_owner' || u.role === 'exporter');
    if (roleFilter === 'verified_buyer') return matchesSearch && (u.role === 'verified_buyer' || u.role === 'buyer');
    if (roleFilter === 'compliance_auditor') return matchesSearch && (u.role === 'compliance_auditor' || u.role === 'auditor');
    return matchesSearch && u.role === roleFilter;
  });
  const userPageCount = Math.max(1, Math.ceil(filteredUsers.length / 12));
  const safeUserPage = Math.min(userPage, userPageCount - 1);
  const visibleUsers = filteredUsers.slice(safeUserPage * 12, safeUserPage * 12 + 12);
  const roleText = (role: string) => {
    const hit = ROLE_LABEL[role];
    return hit ? t(hit[0], hit[1]) : role.split('_').join(' ');
  };

  const pendingApprovalsCount = usersList.filter((u) => !u.is_verified).length;

  return (
    <div className="shell-page py-8 space-y-8 animate-fade-in">

      {/* Toast Notification */}
      {toastMessage && (
        <div className="shell-toast fixed end-4 md:end-6 z-[90] max-w-sm px-4 py-3 rounded-xl bg-slate-900 text-white border border-emerald-500 shadow-2xl text-xs flex items-center gap-2 motion-safe:animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
              {t('অ্যাকাউন্ট পরিচালনা', 'Account management')}
            </span>
            <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border ${stats?.status === 'healthy' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800' : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border-amber-300 dark:border-amber-800'}`}>
              {stats?.status === 'healthy' ? t('API সাড়া দিচ্ছে', 'API responding') : t('অবস্থা পাওয়া যায়নি', 'Status unavailable')}
            </span>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {t('অ্যাডমিন:', 'Administrator:')} {user.email}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            {t('অ্যাকাউন্ট ও বাণিজ্য কার্যক্রম', 'Accounts and trade activity')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl font-bangla">
            {t(
              'ব্যবহারকারীর অ্যাকাউন্ট, বাণিজ্য কার্যক্রম এবং তথ্য সুরক্ষার অবস্থা দেখুন।',
              'Review user accounts, trade activity, and information privacy.'
            )}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-3xl font-bangla">
            {t(
              'ছয়টি ব্যবহারকারী ভূমিকা: উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, ক্রেতা ও অডিটর। অ্যাডমিন এই গণনায় নেই। ক্যাটালগে ৮৬টি খাত ও নিশ আছে, তাজা সবজিসহ। উদাহরণ হিসেবে পাট ও আনারসের পাতার আঁশ আছে। ডেমো অ্যাকাউন্টে ডেমো লেবেল থাকে। প্রস্তাবিত মডেল মাসে ১,০০০ টাকা, সফল চালানে ১ শতাংশ।',
              'Six user roles: producer, new exporter, licensed exporter, factory owner, buyer, and auditor. Admin is not counted. The catalog covers 86 sectors and niches, including fresh vegetables. Examples include jute and pineapple leaf fiber. Demo accounts carry a demo label. Proposed model: 1,000 BDT per month plus 1 percent on a successful shipment.'
            )}
          </p>
          <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs font-semibold">
            <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
            <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
            <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
            <Link to="/pitch-deck" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('পিচ ডেক', 'Pitch deck')}</Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/audit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {t('সিস্টেম অডিট', 'Compliance & Audit')}
              {auditScore !== null ? ` (${auditScore}/100)` : ''}
            </span>
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span>{t('সাইন আউট', 'Sign Out')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div role="tablist" aria-label={t('অ্যাডমিন প্যানেল বিভাগ', 'Admin panel sections')} className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-1 sm:gap-4">
        {[
          { id: 'users', labelBn: 'ব্যবহারকারী ও প্রবেশাধিকার', labelEn: 'Users & access', icon: Database },
          { id: 'telemetry', labelBn: 'সিস্টেমের অবস্থা', labelEn: 'System status', icon: Server },
          { id: 'security', labelBn: 'নিরাপত্তা ও পিআইআই অডিট ট্রেইল', labelEn: 'Security & PII Logs', icon: Shield },
          { id: 'router', labelBn: 'বণিজ্য পরামর্শের সেটিংস', labelEn: 'Trade advice settings', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-3.5 sm:px-4 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t(tab.labelBn, tab.labelEn)}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: TELEMETRY & CLOUD OVERVIEW */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
      {telemetryError && (
        <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
          <span className="font-bangla">{telemetryError}</span>
          <button type="button" onClick={fetchTelemetry} className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 font-semibold font-bangla">{t('আবার চেষ্টা করুন', 'Try again')}</button>
        </div>
      )}

          {/* 4 High-Level Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bangla">
                <span>{t('নিবন্ধিত এক্সপোর্টার একাউন্ট', 'Registered Accounts')}</span>
                <Database className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {stats?.users.total ?? t('তথ্য নেই', 'Not available')}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3 h-3" />
                <span>{stats?.users.active ?? t('তথ্য নেই', 'Not available')} {t('টি সক্রিয় অ্যাকাউন্ট', 'active accounts')}</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bangla">
                <span>{t('নমুনা বায়ার প্রোফাইল', 'Illustrative Buyer Profiles')}</span>
                <GlobeIcon className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {stats?.trade_metrics.global_buyers_indexed ?? t('তথ্য নেই', 'Not available')}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {t('যাচাইকৃত বায়ার যোগাযোগ নয়', 'Not verified buyer contacts')}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bangla">
                <span>{t('বিশ্লেষণ রেকর্ড', 'Analysis Runs')}</span>
                <FileText className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {stats?.trade_metrics.analysis_runs ?? t('তথ্য নেই', 'Not available')}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">
                {t('বিশ্লেষণ শেষ হয়েছে, লেনদেন নয়', 'Analysis completed, not a closed trade')}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bangla">
                <span>{t('সিস্টেম স্বাস্থ্য পরীক্ষা', 'System Health')}</span>
                <Activity className="w-4 h-4 text-emerald-500" />
              </div>
              <div className={`text-2xl font-bold font-mono ${auditScore === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                {auditScore === null ? t('তথ্য নেই', 'Not available') : `${auditScore} / 100`}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {t('সর্বশেষ নিরীক্ষার ফল', 'Latest audit result')}
              </div>
            </div>
          </div>

          {/* Runtime details */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t('পরিষেবা ও পরিবেশ', 'Service and environment')}</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-bangla">
                  {t(
                    'অ্যাপ থেকে জানা runtime তথ্য দেখানো হচ্ছে। বিলিং ও বরাদ্দ সংক্রান্ত মেট্রিক সংযুক্ত নেই।',
                    'Showing runtime values reported by the app. Billing and capacity telemetry are not connected.'
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${stats?.status === 'healthy' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800' : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border-amber-300 dark:border-amber-800'}`}>
                  {stats?.status === 'healthy' ? t('API সাড়া দিচ্ছে', 'API responding') : t('অবস্থা পাওয়া যায়নি', 'Status unavailable')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t('API পরীক্ষা:', 'API check:')}</span>
                <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">{stats?.status === 'healthy' ? t('সাড়া দিচ্ছে', 'Responding') : t('অজানা', 'Unknown')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{stats?.timestamp ? new Date(stats.timestamp).toLocaleTimeString() : t('তথ্য নেই', 'No check recorded')}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t('সাইটের ঠিকানা:', 'Site address:')}</span>
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400 font-mono">{window.location.protocol.replace(':', '').toUpperCase()}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{window.location.host || t('স্থানীয় পরিবেশ', 'Local environment')}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t('পরিষেবা পরিকল্পনা:', 'Service plan:')}</span>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-mono truncate">{stats?.cloud_telemetry.plan ?? t('তথ্য নেই', 'Not reported')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('পরিবেশ থেকে পাওয়া', 'Reported by the environment')}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t('সেবা অঞ্চল:', 'Service region:')}</span>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-mono truncate">{stats?.cloud_telemetry.region ?? t('তথ্য নেই', 'Not reported')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('পরিবেশ থেকে পাওয়া', 'Reported by the environment')}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-600 dark:text-slate-400">
              <div>{t('মেমোরি:', 'Memory:')} <span className="font-mono text-slate-900 dark:text-slate-100">{stats?.cloud_telemetry.ram_allocated ?? t('তথ্য নেই', 'Not reported')}</span></div>
              <div>{t('CPU:', 'CPU:')} <span className="font-mono text-slate-900 dark:text-slate-100">{stats?.cloud_telemetry.cpu_cores ?? t('তথ্য নেই', 'Not reported')}</span></div>
              <div>{t('ক্লাউড ক্রেডিট:', 'Cloud credit:')} <span className="font-mono text-slate-900 dark:text-slate-100">{stats?.cloud_telemetry.student_credit_total == null ? t('সংযুক্ত নয়', 'Not connected') : `$${stats.cloud_telemetry.student_credit_total.toFixed(2)}`}</span></div>
              <div>{t('ব্যবহারের হিসাব:', 'Usage estimate:')} <span className="font-mono text-slate-900 dark:text-slate-100">{stats?.cloud_telemetry.projected_runway_months ?? t('তথ্য নেই', 'Not reported')}</span></div>
            </div>
          </div>

          {/* Trade support status */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('বাণিজ্য সহায়তার অবস্থা', 'Trade support status')}</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{t('রপ্তানি কর্মপ্রবাহ', 'Export workflow')}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">{stats?.engine_status.trade_pipeline.toUpperCase() ?? 'UNKNOWN'}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                  {t('পণ্যের শ্রেণিবিন্যাস, বায়ার খোঁজা, কার্বন তথ্য ও নথি তৈরির সুবিধা সচল।', 'Product classification, buyer search, carbon information, and document preparation are available.')}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{t('বাংলা ভয়েস সুবিধা', 'Bangla voice')}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${stats?.engine_status.voice_transcription === 'configured' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>{stats?.engine_status.voice_transcription.replace(/_/g, ' ').toUpperCase() ?? 'UNKNOWN'}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                  {t('বাংলায় বলা কারখানার তথ্য গ্রহণ করা যাচ্ছে।', 'Spoken factory details can be submitted in Bangla.')}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{t('কার্বন তথ্য পর্যালোচনা', 'Carbon information review')}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">{stats?.engine_status.carbon_parser.toUpperCase() ?? 'UNKNOWN'}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                  {t('বিদ্যুৎ বিলের তথ্য থেকে কার্বন হিসাব পাওয়া যাচ্ছে।', 'Carbon estimates can be prepared from utility bill details.')}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{t('বাণিজ্য পরামর্শ', 'Trade advice')}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400">{stats?.engine_status.trade_advisor.replace(/_/g, ' ').toUpperCase() ?? 'UNKNOWN'}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                  {t('বায়ারের দর ও শর্ত পর্যালোচনায় সহায়তা করে।', 'Available to help review buyer prices and terms.')}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 font-bangla">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t('চলমান ডিল এগ্রিমেন্ট পর্যবেক্ষণ', 'Platform Deal Agreements Oversight')}</span>
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <Link to="/audit" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline font-bangla">
                  {t('কমপ্লায়েন্স কিউ দেখুন', 'Open Compliance Queue')}
                </Link>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <Link to="/buyers" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline font-bangla">
                  {t('আরএফকিউ বোর্ড', 'RFQ Board')}
                </Link>
              </div>
            </div>
            {oversightAgreements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                {t('এখনো কোনো গৃহীত ডিল এগ্রিমেন্ট তৈরি হয়নি।', 'No deal agreements have been created yet.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {oversightAgreements.slice(0, 6).map((ag) => (
                  <div key={ag.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{ag.product_title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {ag.stage}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                      HS {ag.hs_code} / {ag.destination_country} / {ag.quantity_units} @ ${ag.agreed_unit_price_usd}
                    </div>
                    {ag.latest_lc_check?.status && (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        UCP 600: {ag.latest_lc_check.status} ({ag.latest_lc_check.discrepancy_count ?? 0})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: USERS & RBAC MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-6">

          {/* Search, Filter & Refresh Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <label htmlFor="admin-user-search" className="sr-only">
                {t('নাম, ইমেইল বা কারখানা দিয়ে খুঁজুন', 'Search by name, email, or factory')}
              </label>
              <input
                id="admin-user-search"
                type="text"
                placeholder={t('নাম, ইমেইল বা কারখানা দিয়ে খুঁজুন...', 'Search by name, email, or factory...')}
                value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(0); }}
                className="w-full ps-10 pe-4 py-2 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs flex-wrap">
                {[
                  { id: 'all', label: t('সকল', 'All') },
                  { id: 'pending', label: `${t('অপেক্ষমাণ', 'Pending')} (${pendingApprovalsCount})` },
                  { id: 'demo', label: `${t('ডেমো', 'Demo')} (${usersList.filter(isDemoUser).length})` },
                  { id: 'producer', label: t('উৎপাদক', 'Producer') },
                  { id: 'new_exporter', label: t('নতুন রপ্তানিকারক', 'New exporter') },
                  { id: 'licensed_exporter', label: t('লাইসেন্সপ্রাপ্ত রপ্তানিকারক', 'Licensed exporter') },
                  { id: 'factory_owner', label: t('কারখানার মালিক', 'Factory owner') },
                  { id: 'verified_buyer', label: t('ক্রেতা', 'Buyer') },
                  { id: 'compliance_auditor', label: t('অডিটর', 'Auditor') },
                  { id: 'admin', label: t('অ্যাডমিন', 'Admin') },
                ].map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    aria-pressed={roleFilter === f.id}
                    onClick={() => { setRoleFilter(f.id); setUserPage(0); }}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      roleFilter === f.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                onClick={fetchUsers}
                disabled={loadingUsers}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                title={t('তালিকা রিফ্রেশ করুন', 'Refresh list')}
                aria-label={t('ব্যবহারকারীর তালিকা রিফ্রেশ করুন', 'Refresh user list')}
              >
                <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* User Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <caption className="sr-only">{t('সব অ্যাকাউন্টের তালিকা। ডেমো অ্যাকাউন্টে ডেমো লেবেল আছে।', 'All accounts. Demo accounts carry a demo label.')}</caption>
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-semibold text-[10px] border-b border-slate-200 dark:border-slate-800 font-mono">
                  <tr>
                    <th className="p-3 md:p-4">{t('ব্যবহারকারী / ইমেইল', 'User / Email')}</th>
                    <th className="hidden md:table-cell p-3 md:p-4">{t('কারখানা / প্রতিষ্ঠান', 'Factory / Organization')}</th>
                    <th className="hidden lg:table-cell p-3 md:p-4">{t('অ্যাকাউন্টের ধরন', 'Account type')}</th>
                    <th className="hidden 2xl:table-cell p-3 md:p-4">{t('ভেরিফিকেশন', 'Verification')}</th>
                    <th className="p-3 md:p-4">{t('অ্যাকাউন্ট স্ট্যাটাস', 'Account Status')}</th>
                    <th scope="col" className="p-3 md:p-4 text-end">{t('অ্যাকশন', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300 text-xs">
                  {usersError ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center">
                        <div role="alert" className="inline-flex flex-col items-center gap-3">
                          <span className="text-rose-700 dark:text-rose-300 font-bangla">{usersError}</span>
                          <button
                            type="button"
                            onClick={fetchUsers}
                            className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold font-bangla"
                          >
                            {t('আবার চেষ্টা করুন', 'Try again')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : loadingUsers && usersList.length === 0 ? (
                    [0, 1, 2].map((row) => (
                      <tr key={`skeleton-${row}`} aria-hidden="true">
                        <td className="p-3 md:p-4"><div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-2/3" /></td>
                        <td className="hidden md:table-cell p-3 md:p-4"><div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/2" /></td>
                        <td className="hidden lg:table-cell p-3 md:p-4"><div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/4" /></td>
                        <td className="hidden 2xl:table-cell p-3 md:p-4"><div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/4" /></td>
                        <td className="p-3 md:p-4"><div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/5" /></td>
                        <td className="p-3 md:p-4"><div className="h-3.5 ms-auto bg-slate-200 dark:bg-slate-800 rounded w-1/4" /></td>
                      </tr>
                    ))
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 font-bangla">
                        {t('কোনো ব্যবহারকারী পাওয়া যায়নি।', 'No matching users found.')}
                      </td>
                    </tr>
                  ) : (
                    visibleUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/50 transition-colors">
                        <td className="p-3 md:p-4">
                          <div className="font-semibold text-slate-900 dark:text-white font-bangla">
                            {u.full_name_bn}
                            {isDemoUser(u) && (
                              <span className="ms-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{t('ডেমো', 'Demo')}</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{u.email}</div>
                        </td>
                        <td className="hidden md:table-cell p-3 md:p-4 font-bangla text-slate-600 dark:text-slate-300">
                          {u.factory_name}
                        </td>
                        <td className="hidden lg:table-cell p-3 md:p-4">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold ${
                              u.role === 'admin'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-300 dark:border-amber-800'
                                : u.role === 'verified_buyer'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400 border border-blue-300 dark:border-blue-800'
                                : u.role === 'compliance_auditor'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-400 border border-purple-300 dark:border-purple-800'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                            }`}
                          >
                            {roleText(u.role)}
                          </span>
                        </td>
                        <td className="hidden 2xl:table-cell p-3 md:p-4">
                          {u.is_verified ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t('যাচাইকৃত', 'Verified')}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t('অপেক্ষমাণ', 'Pending')}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3 md:p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              u.is_active
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            {u.is_active ? t('সক্রিয়', 'ACTIVE') : t('নিষ্ক্রিয়', 'SUSPENDED')}
                          </span>
                        </td>
                        <td className="p-3 md:p-4 text-end">
                          {u.role !== 'admin' ? (
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <select
                                value={u.role}
                                onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                                aria-label={t(`${u.full_name_bn} এর ভূমিকা পরিবর্তন করুন`, `Change role for ${u.full_name_bn}`)}
                                className="px-2 py-1 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                                title={t('ভূমিকা পরিবর্তন করুন', 'Change role')}
                              >
                                <option value="producer">{t('উৎপাদক', 'Producer')}</option>
                                <option value="new_exporter">{t('নতুন রপ্তানিকারক', 'New exporter')}</option>
                                <option value="licensed_exporter">{t('লাইসেন্সপ্রাপ্ত রপ্তানিকারক', 'Licensed exporter')}</option>
                                <option value="factory_owner">{t('কারখানার মালিক', 'Factory owner')}</option>
                                <option value="verified_buyer">{t('ক্রেতা', 'Buyer')}</option>
                                <option value="compliance_auditor">{t('অডিটর', 'Auditor')}</option>
                              </select>
                              <button
                                onClick={() => handleVerifyUser(u.id, !u.is_verified)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                  u.is_verified
                                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700'
                                }`}
                              >
                                {u.is_verified ? t('অপেক্ষমাণ করুন', 'Mark pending') : t('অনুমোদন দিন', 'Approve')}
                              </button>
                              <button
                                onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                  u.is_active
                                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:hover:bg-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                }`}
                              >
                                {u.is_active ? t('সাসপেন্ড', 'Suspend') : t('সক্রিয়', 'Activate')}
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <ListPager
              page={safeUserPage}
              pageCount={userPageCount}
              total={filteredUsers.length}
              onPage={setUserPage}
              label={t('অ্যাকাউন্ট, বারোটি করে', 'Accounts, twelve at a time')}
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 font-bangla">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t('চলমান ডিল এগ্রিমেন্ট পর্যবেক্ষণ', 'Platform Deal Agreements Oversight')}</span>
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <Link to="/audit" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline font-bangla">
                  {t('কমপ্লায়েন্স কিউ দেখুন', 'Open Compliance Queue')}
                </Link>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <Link to="/buyers" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline font-bangla">
                  {t('আরএফকিউ বোর্ড', 'RFQ Board')}
                </Link>
              </div>
            </div>
            {oversightAgreements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                {t('এখনো কোনো গৃহীত ডিল এগ্রিমেন্ট তৈরি হয়নি।', 'No deal agreements have been created yet.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {oversightAgreements.slice(0, 6).map((ag) => (
                  <div key={ag.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{ag.product_title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {ag.stage}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                      HS {ag.hs_code} / {ag.destination_country} / {ag.quantity_units} @ ${ag.agreed_unit_price_usd}
                    </div>
                    {ag.latest_lc_check?.status && (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        UCP 600: {ag.latest_lc_check.status} ({ag.latest_lc_check.discrepancy_count ?? 0})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: SECURITY & PII AUDIT TRAIL */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold font-bangla">{t('পাসওয়ার্ড রিসেট অনুরোধ','Password reset requests')} ({resetQueue.filter((r)=>r.status==='pending').length})</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-bangla">{t('ব্যবহারকারীকে তার নম্বরে কল করে যাচাই করুন, তারপর অস্থায়ী পাসওয়ার্ড বসিয়ে কলেই জানান। লগইনের পর তিনি পাসওয়ার্ড বদলাতে বাধ্য হবেন। পাসওয়ার্ড কোথাও লেখা থাকে না।','Call the user on their number to verify them, set a temporary password, and share it on that call. They must change it on next login. The password is never recorded.')}</p>
            {resetQueue.length===0 ? <p className="text-sm font-bangla">{t('কোনো রিসেট অনুরোধ নেই।','No reset requests.')}</p> : resetQueue.map((r)=>(
              <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
                <div className="flex flex-wrap gap-x-3 gap-y-1"><strong>{r.name}</strong><span>{r.email}</span><span>{roleText(r.role)}</span><span>{r.district||''}</span><span>{r.status}</span><span>{r.requested_at?new Date(r.requested_at).toLocaleString():''}</span></div>
                {r.phone ? <div className="flex flex-wrap gap-3"><a className="font-semibold text-emerald-700 underline" href={`tel:${r.phone.replace(/[^+0-9]/g,'')}`}>{t('কল করুন','Call')} {r.phone}</a>{bdWhatsApp(r.phone) && <a className="font-semibold text-emerald-700 underline" target="_blank" rel="noreferrer" href={bdWhatsApp(r.phone) as string}>WhatsApp</a>}</div> : <p className="text-rose-600 font-bangla">{t('ফোন নম্বর দেওয়া নেই।','No phone number on file.')}</p>}
                {r.status==='pending' && <div className="flex flex-col sm:flex-row gap-2"><input type="password" autoComplete="new-password" value={tempPasswords[r.id]||''} onChange={(e)=>setTempPasswords((prev)=>({...prev,[r.id]:e.target.value}))} placeholder={t('অস্থায়ী পাসওয়ার্ড, কমপক্ষে ১২ অক্ষর','Temporary password, 12+ characters')} className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950" /><button type="button" onClick={()=>setTemporaryPassword(r.id)} className="min-h-[44px] px-4 rounded-xl bg-emerald-700 text-white font-semibold font-bangla">{t('অস্থায়ী পাসওয়ার্ড বসান','Set temporary password')}</button><button type="button" onClick={()=>resolveReset(r.id)} className="min-h-[44px] px-4 rounded-xl border border-slate-300 font-semibold font-bangla">{t('শেষ করুন','Mark resolved')}</button></div>}
                {r.resolution_note && <p className="text-xs text-slate-500">{r.resolution_note}</p>}
              </div>))}
          </div>


      {eventsError && (
        <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
          <span className="font-bangla">{eventsError}</span>
          <button type="button" onClick={fetchSecurityEvents} className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 font-semibold font-bangla">{t('আবার চেষ্টা করুন', 'Try again')}</button>
        </div>
      )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('পিআইআই ফিল্টার যাচাই', 'PII Filters Verified')}</span>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                {securityEvents.filter((event) => event.category === 'security').length}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                {t('নথিভুক্ত তথ্য গোপন রাখার যাচাই।', 'Recorded privacy screening events.')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('সিবিএএম স্কোপ ২ অডিট', 'CBAM Scope 2 Audited')}</span>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono">
                {securityEvents.filter((event) => event.category === 'compliance').length}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                {t('নথিভুক্ত বিদ্যুৎ বিল ও কার্বন পর্যালোচনা।', 'Recorded utility bill and carbon reviews.')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bangla">{t('জিরো-কস্ট গার্ডরেল', 'Zero-Cost Guardrails')}</span>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">
                {securityEvents.length}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bangla">
                {t('সর্বশেষ ৫০টি গোপনীয়তা ও নথি পর্যালোচনা।', 'Privacy and document review events, up to 50 records.')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('নিরাপত্তা ও নথি পর্যালোচনার সাম্প্রতিক ঘটনা', 'Recent privacy and document review events')}</span>
            </h2>

            <div className="space-y-3 font-mono text-xs">
              {securityEvents.length === 0 ? (
                <p className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                  {t('এখনও কোনো নিরাপত্তা বা নথি পর্যালোচনার ঘটনা নেই।', 'No privacy or document review events have been recorded yet.')}
                </p>
              ) : securityEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{evt.category}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                      {evt.status}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 text-xs font-sans font-medium">{evt.name}: {evt.details}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {evt.timestamp ? new Date(evt.timestamp).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 font-bangla">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t('চলমান ডিল এগ্রিমেন্ট পর্যবেক্ষণ', 'Platform Deal Agreements Oversight')}</span>
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <Link to="/audit" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline font-bangla">
                  {t('কমপ্লায়েন্স কিউ দেখুন', 'Open Compliance Queue')}
                </Link>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <Link to="/buyers" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline font-bangla">
                  {t('আরএফকিউ বোর্ড', 'RFQ Board')}
                </Link>
              </div>
            </div>
            {oversightAgreements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
                {t('এখনো কোনো গৃহীত ডিল এগ্রিমেন্ট তৈরি হয়নি।', 'No deal agreements have been created yet.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {oversightAgreements.slice(0, 6).map((ag) => (
                  <div key={ag.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{ag.product_title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {ag.stage}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                      HS {ag.hs_code} / {ag.destination_country} / {ag.quantity_units} @ ${ag.agreed_unit_price_usd}
                    </div>
                    {ag.latest_lc_check?.status && (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        UCP 600: {ag.latest_lc_check.status} ({ag.latest_lc_check.discrepancy_count ?? 0})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 4: MODEL ROUTER & ENGINE SETTINGS */}
      {activeTab === 'router' && (
        <div className="space-y-6">

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('বাণিজ্য পরামর্শের উৎস', 'Trade advice provider')}</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-bangla">
                {t('বাণিজ্য পরামর্শের জন্য উপলভ্য সেবা বেছে নিন:', 'Select the service used for trade advice:')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'local_deterministic',
                  name: 'Local trade rules',
                  desc: 'Runs trade advice on this service without an external model provider.',
                },
                {
                  id: 'azure_openai',
                  name: 'Azure OpenAI',
                  desc: 'Uses the configured Azure model for trade advice.',
                },
                {
                  id: 'gemini_flash',
                  name: 'Gemini Flash',
                  desc: 'Uses Gemini Flash when an API key is configured.',
                },
              ].map((m) => {
                const provider = m.id as TradeProvider;
                const available = providerAvailability[provider];
                return <button
                  key={m.id}
                  type="button"
                  disabled={!available || savingProvider}
                  onClick={() => updateModelProvider(provider)}
                  className={`text-start p-5 rounded-2xl border transition-colors space-y-3 flex flex-col justify-between disabled:cursor-not-allowed disabled:opacity-60 ${
                    modelRouter === m.id
                      ? 'bg-slate-50 dark:bg-slate-950 border-2 border-emerald-500 shadow-md'
                      : 'bg-white dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 enabled:hover:border-slate-300 dark:enabled:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                      <span>{available ? t('প্রস্তুত', 'Available') : t('সেটআপ বাকি', 'Not configured')}</span>
                      {modelRouter === provider && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-bangla leading-relaxed">{m.desc}</p>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono pt-3 border-t border-slate-200 dark:border-slate-800">
                    {modelRouter === provider ? t('বর্তমানে ব্যবহৃত', 'Currently selected') : available ? t('চালু করতে বেছে নিন', 'Select to use') : t('প্রয়োজনীয় API key নেই', 'Required API key is missing')}
                  </div>
                </button>;
              })}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
              {t('এই নির্বাচন পরবর্তী বাণিজ্য পরামর্শে কার্যকর হবে। বহিরাগত সেবায় পাঠানোর আগে ব্যক্তিগত পরিচয়সংক্রান্ত তথ্য গোপন করা হয়।', 'This setting applies to the next trade advice request. Personal identifiers are screened before any external provider receives the request.')}
            </p>
          </div>

        </div>
      )}

    </div>
  );
};

// Simple inline GlobeIcon helper
const GlobeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
    />
  </svg>
);
