import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, TrendingUp, Globe, Award, Zap, Shield, FileText, Network } from 'lucide-react';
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

  const tabs: { to: string; labelBn: string; labelEn: string; Icon: typeof Globe }[] = [];
  if (isAdmin) {
    tabs.push(
      { to: '/admin', labelBn: 'অ্যাডমিন', labelEn: 'Admin', Icon: Shield },
      { to: '/audit', labelBn: 'অডিট', labelEn: 'Audit', Icon: Award },
      { to: '/buyers', labelBn: 'বায়ার', labelEn: 'Buyers', Icon: Globe },
      { to: '/app', labelBn: 'ওয়ার্কস্পেস', labelEn: 'Workspace', Icon: LayoutDashboard },
    );
  } else if (isExporter) {
    tabs.push(
      { to: '/app', labelBn: 'ওয়ার্কস্পেস', labelEn: 'Workspace', Icon: LayoutDashboard },
      { to: '/dealroom', labelBn: 'ডিল রুম', labelEn: 'Deals', Icon: TrendingUp },
      { to: '/buyers', labelBn: 'বায়ার', labelEn: 'Buyers', Icon: Globe },
      { to: '/intelligence', labelBn: 'বাণিজ্য সহায়তা', labelEn: 'Trade tools', Icon: Zap },
    );
  } else if (isBuyer) {
    tabs.push(
      { to: '/buyers', labelBn: 'আরএফকিউ বোর্ড', labelEn: 'RFQs', Icon: Globe },
      { to: '/architecture', labelBn: 'আর্কিটেকচার', labelEn: 'Architecture', Icon: Network },
      { to: '/docs', labelBn: 'নির্দেশিকা', labelEn: 'Docs', Icon: FileText },
    );
  } else if (isAuditor) {
    tabs.push(
      { to: '/audit', labelBn: 'অডিট', labelEn: 'Audit', Icon: Award },
      { to: '/data', labelBn: 'নথি স্ক্যান', labelEn: 'Documents', Icon: FileText },
      { to: '/security', labelBn: 'নিরাপত্তা', labelEn: 'Security', Icon: Shield },
      { to: '/architecture', labelBn: 'সিস্টেম', labelEn: 'System', Icon: Network },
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
                'flex flex-col items-center justify-center gap-0.5 min-h-[56px] flex-1 px-2 py-1.5 text-[10px] font-semibold font-bangla transition-colors',
                active
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400',
              )}
            >
              <Icon className={cn('w-5 h-5', active && 'drop-none')} aria-hidden="true" />
              <span>{t(labelBn, labelEn)}</span>
              {active && <span className="absolute top-0 h-0.5 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
