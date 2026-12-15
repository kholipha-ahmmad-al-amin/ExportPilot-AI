import React, { useId, useState } from 'react';
import { ChevronDown, Info, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export type HumanTone = 'live' | 'estimate' | 'sample' | 'plan';

export function toneFromEvidenceCode(code?: string): HumanTone {
  if (!code) return 'sample';
  const low = code.toLowerCase();
  if (low.includes('live_verified') || low.includes('live_db') || low === 'docs_context' || low.includes('world_bank')) {
    return 'live';
  }
  if (low.includes('plan') || low.includes('assumption') || low.includes('placeholder') || low.includes('pilot')) {
    return 'plan';
  }
  if (low.includes('seeded') || low.includes('reference')) {
    return 'sample';
  }
  return 'estimate';
}

export const HumanBadge: React.FC<{
  tone?: HumanTone;
  evidenceCode?: string;
  labelBn?: string;
  labelEn?: string;
}> = ({ tone, evidenceCode, labelBn, labelEn }) => {
  const { lang } = useAuth();
  const isBn = lang === 'bn';

  const defaults: Record<HumanTone, { bn: string; en: string; cls: string }> = {
    live: {
      bn: 'ডেটাবেজ থেকে গোনা',
      en: 'Counted from the database',
      cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
    },
    estimate: {
      bn: 'আনুমানিক পূর্বাভাস',
      en: 'Estimated forecast',
      cls: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
    },
    sample: {
      bn: 'নমুনা উদাহরণ',
      en: 'Sample reference',
      cls: 'border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    },
    plan: {
      bn: 'পরিকল্পিত হিসাব',
      en: 'Planning estimate',
      cls: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200',
    },
  };

  const resolvedTone = tone ?? toneFromEvidenceCode(evidenceCode);
  const d = defaults[resolvedTone];
  const text = isBn ? labelBn || d.bn : labelEn || d.en;

  return (
    <span className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${d.cls}`}>
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className={isBn ? 'font-bangla' : ''}>{text}</span>
    </span>
  );
};

export interface SourceDetailItem {
  label?: string;
  labelBn?: string;
  labelEn?: string;
  value: string;
}

export interface SourceDisclosureProps {
  titleBn?: string;
  titleEn?: string;
  summaryBn: string;
  summaryEn: string;
  details?: SourceDetailItem[];
  evidenceCode?: string;
  endpoint?: string;
  className?: string;
}

/**
 * Adapted from 21st Dev Single Open Accordion (37545) onto ExportPilot tokens.
 * Keeps technical/judge proof tidy inside a toggle so main UI reads naturally for humans.
 */
export const SourceDisclosure: React.FC<SourceDisclosureProps> = ({
  titleBn = 'তথ্যের উৎস ও কারিগরি ভিত্তি',
  titleEn = 'Data source and methodology',
  summaryBn,
  summaryEn,
  details = [],
  evidenceCode,
  endpoint,
  className = '',
}) => {
  const { lang } = useAuth();
  const isBn = lang === 'bn';
  const [isOpen, setIsOpen] = useState(false);
  const uid = useId();

  return (
    <div className={`rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 ${className}`}>
      <button
        type="button"
        id={`${uid}-btn`}
        aria-expanded={isOpen}
        aria-controls={`${uid}-panel`}
        onClick={() => setIsOpen((v) => !v)}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-[var(--color-neutral)] transition-colors hover:text-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] active:translate-y-px disabled:opacity-50"
      >
        <span className="inline-flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
          <span className={isBn ? 'font-bangla' : ''}>{isBn ? titleBn : titleEn}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--color-muted)] motion-safe:transition-transform motion-reduce:transition-none duration-200 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${uid}-panel`}
          role="region"
          aria-labelledby={`${uid}-btn`}
        >
          <div className="space-y-2 border-t border-[var(--color-rule)] px-3.5 py-3 text-xs text-[var(--color-neutral)]">
            <p className={`leading-relaxed ${isBn ? 'font-bangla' : ''}`}>{isBn ? summaryBn : summaryEn}</p>
            {(evidenceCode || endpoint || details.length > 0) && (
              <dl className="grid gap-1.5 pt-1 sm:grid-cols-2">
                {details.map((d, idx) => (
                  <div key={d.labelEn || d.label || String(idx)} className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-card)] px-2.5 py-1.5">
                    <dt className="text-[11px] text-[var(--color-muted)]">{isBn ? (d.labelBn || d.label || d.labelEn) : (d.labelEn || d.label || d.labelBn)}</dt>
                    <dd className="mt-0.5 break-all font-mono text-[11px] font-medium text-[var(--color-ink)]">{d.value}</dd>
                  </div>
                ))}
                {evidenceCode && (
                  <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-card)] px-2.5 py-1.5">
                    <dt className="text-[11px] text-[var(--color-muted)]">{isBn ? 'তথ্যের শ্রেণি' : 'Verification status'}</dt>
                    <dd className="mt-0.5 break-all font-mono text-[11px] font-medium text-[var(--color-ink)]">{evidenceCode}</dd>
                  </div>
                )}
                {endpoint && (
                  <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-card)] px-2.5 py-1.5">
                    <dt className="text-[11px] text-[var(--color-muted)]">{isBn ? 'সিস্টেম পথ' : 'API endpoint'}</dt>
                    <dd className="mt-0.5 break-all font-mono text-[11px] font-medium text-[var(--color-accent-strong)]">{endpoint}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
