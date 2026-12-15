import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Globe, Award, Shield, FileText, ClipboardList, Users, UserRound, Presentation } from 'lucide-react';
import { cn } from '../lib/cn';

/**
 * Sticky bottom navigation for the mobile tier (0-767px). Thumb-friendly
 * 56px targets, role-filtered cleanly by active persona.
 */
export const MobileTabBar: React.FC = () => {
  const { user, t } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const rawRole = (user.role || '').toLowerCase();
  const role = rawRole === 'exporter' ? 'factory_owner' : rawRole === 'buyer' || rawRole === 'importer' ? 'verified_buyer' : rawRole;
  const isAdmin = role === 'admin';
  const isExporter = role === 'factory_owner';
  const isAuditor = role === 'compliance_auditor';
  const isBuyer = role === 'verified_buyer';

  const isEcosystemRole = role === 'producer' || role === 'new_exporter' || role === 'licensed_exporter';
  const tabs: { to: string; labelBn: string; labelEn: string; Icon: typeof Globe }[] = [];
  if (isAdmin) {
    tabs.push(
      { to: '/admin', labelBn: 'অ্যাডমিন', labelEn: 'Admin', Icon: Shield },
      { to: '/ecosystem', labelBn: 'ইকোসিস্টেম', labelEn: 'Ecosystem', Icon: Users },
      { to: '/audit', labelBn: 'পর্যালোচনা', labelEn: 'Review', Icon: Award },
      { to: '/profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', Icon: UserRound },
      { to: '/docs', labelBn: 'নির্দেশিকা', labelEn: 'Guide', Icon: FileText },
    );
  } else if (isExporter) {
    tabs.push(
      { to: '/app', labelBn: 'প্রস্তুতি', labelEn: 'Prepare', Icon: LayoutDashboard },
      { to: '/ecosystem', labelBn: 'ইকোসিস্টেম', labelEn: 'Ecosystem', Icon: Users },
      { to: '/buyers', labelBn: 'ক্রেতা', labelEn: 'Buyers', Icon: Globe },
      { to: '/floor', labelBn: 'অর্ডার', labelEn: 'Orders', Icon: ClipboardList },
      { to: '/profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', Icon: UserRound },
    );
  } else if (isEcosystemRole) {
    tabs.push(
      { to: '/ecosystem', labelBn: 'ইকোসিস্টেম', labelEn: 'Ecosystem', Icon: Users },
      { to: '/profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', Icon: UserRound },
      { to: '/docs', labelBn: 'নির্দেশিকা', labelEn: 'Guide', Icon: FileText },
      { to: '/buyers', labelBn: 'পিচ ডেক', labelEn: 'Pitch Deck', Icon: Presentation },
    );
  } else if (isBuyer) {
    tabs.push(
      { to: '/buyers', labelBn: 'চাহিদা', labelEn: 'Requests', Icon: Globe },
      { to: '/ecosystem', labelBn: 'ইকোসিস্টেম', labelEn: 'Ecosystem', Icon: Users },
      { to: '/profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', Icon: UserRound },
      { to: '/docs', labelBn: 'নির্দেশিকা', labelEn: 'Guide', Icon: FileText },
    );
  } else if (isAuditor) {
    tabs.push(
      { to: '/audit', labelBn: 'পর্যালোচনা', labelEn: 'Review', Icon: Award },
      { to: '/ecosystem', labelBn: 'ইকোসিস্টেম', labelEn: 'Ecosystem', Icon: Users },
      { to: '/data', labelBn: 'নথি', labelEn: 'Documents', Icon: FileText },
      { to: '/security', labelBn: 'গোপনীয়তা', labelEn: 'Privacy', Icon: Shield },
      { to: '/profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', Icon: UserRound },
    );
  }

  if (tabs.length === 0) return null;

  return (
    <nav
      aria-label={t('মোবাইল নেভিগেশন', 'Mobile navigation')}
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch justify-around">
        {tabs.map(({ to, labelBn, labelEn, Icon }) => {
          const active = location.pathname === to || location.pathname.startsWith(to + '/');
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] flex-1 px-2 py-1.5 text-[10px] font-semibold font-bangla transition-colors',
                active
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400',
              )}
            >
              <Icon className={cn('w-5 h-5', active && 'drop-none')} aria-hidden="true" />
              <span className="max-w-full truncate">{t(labelBn, labelEn)}</span>
              {active && <span className="absolute top-0 h-0.5 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
