import React, { useEffect, useId, useRef } from 'react';
import { describedBy, paginationWindow } from '../../lib/hardening';

// Accessible primitives shared by every role surface. Skip link lives in
// App.tsx and points at #main-content, so it is not repeated here.
// Quiet chrome, plain words, visible focus, 44px minimum targets.

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';

export const VisuallyHidden: React.FC<{ children: React.ReactNode; as?: 'span' | 'div' }> = ({
  children,
  as: Tag = 'span',
}) => <Tag className="sr-only">{children}</Tag>;

/**
 * Screen reader announcements for async results. Keep one polite region
 * mounted per page and change its text; use assertive only for errors
 * the user must hear before continuing.
 */
export const LiveRegion: React.FC<{
  message?: string;
  politeness?: 'polite' | 'assertive';
  className?: string;
}> = ({ message = '', politeness = 'polite', className = 'sr-only' }) => (
  <div
    role={politeness === 'assertive' ? 'alert' : 'status'}
    aria-live={politeness}
    aria-atomic="true"
    className={className}
  >
    {message}
  </div>
);

export type ProgressStep = { id: string; label: string; hint?: string };

/** Ordered progress for licence, shipment and onboarding flows. */
export const ProgressSteps: React.FC<{
  steps: ProgressStep[];
  currentIndex: number;
  label?: string;
  lang?: 'bn' | 'en';
}> = ({ steps, currentIndex, label, lang = 'en' }) => {
  const current = Math.min(Math.max(currentIndex, 0), Math.max(steps.length - 1, 0));
  return (
    <nav aria-label={label || (lang === 'bn' ? 'অগ্রগতি' : 'Progress')}>
      <ol className="flex flex-wrap gap-2">
        {steps.map((step, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'upcoming';
          return (
            <li
              key={step.id}
              aria-current={state === 'current' ? 'step' : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                state === 'current'
                  ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                  : state === 'done'
                    ? 'border-emerald-200 text-emerald-800 dark:border-emerald-900 dark:text-emerald-200'
                    : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  state === 'upcoming' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800' : 'bg-emerald-700 text-white'
                }`}
              >
                {state === 'done' ? '✓' : index + 1}
              </span>
              <span>
                {step.label}
                {step.hint ? <span className="block text-xs font-normal opacity-80">{step.hint}</span> : null}
                <VisuallyHidden>
                  {state === 'done'
                    ? lang === 'bn' ? ' (সম্পন্ন)' : ' (completed)'
                    : state === 'current'
                      ? lang === 'bn' ? ' (বর্তমান ধাপ)' : ' (current step)'
                      : lang === 'bn' ? ' (বাকি আছে)' : ' (not started)'}
                </VisuallyHidden>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

/** Page navigation with ellipses. Renders nothing for a single page. */
export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  lang?: 'bn' | 'en';
  siblings?: number;
}> = ({ page, totalPages, onPageChange, label, lang = 'en', siblings = 1 }) => {
  if (totalPages <= 1) return null;
  const items = paginationWindow(page, totalPages, siblings);
  const buttonClass = `min-h-11 min-w-11 rounded-xl border px-3 text-sm font-semibold ${FOCUS}`;
  return (
    <nav aria-label={label || (lang === 'bn' ? 'পৃষ্ঠা' : 'Pagination')}>
      <ul className="flex flex-wrap items-center gap-2">
        <li>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label={lang === 'bn' ? 'আগের পৃষ্ঠা' : 'Previous page'}
            className={`${buttonClass} border-slate-300 text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200`}
          >
            {lang === 'bn' ? 'আগে' : 'Previous'}
          </button>
        </li>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-slate-400">...</li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={lang === 'bn' ? `পৃষ্ঠা ${item}` : `Page ${item}`}
                className={`${buttonClass} ${
                  item === page
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label={lang === 'bn' ? 'পরের পৃষ্ঠা' : 'Next page'}
            className={`${buttonClass} border-slate-300 text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200`}
          >
            {lang === 'bn' ? 'পরে' : 'Next'}
          </button>
        </li>
      </ul>
    </nav>
  );
};

/**
 * Confirmation for destructive or hard-to-undo actions. Focus moves to
 * the cancel button first, Escape cancels, Tab stays inside, and focus
 * returns to the opener on close.
 */
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, body, confirmLabel, cancelLabel, destructive = false, busy = false, onConfirm, onCancel }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<Element | null>(null);
  const cancelHandlerRef = useRef(onCancel);
  cancelHandlerRef.current = onCancel;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    if (!open) return undefined;
    openerRef.current = document.activeElement;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyRef.current) {
        event.preventDefault();
        cancelHandlerRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/50 p-4 sm:items-center" role="presentation">
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={body ? bodyId : undefined}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
      >
        <h2 id={titleId} className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
        {body ? <p id={bodyId} className="mt-2 text-sm text-slate-600 dark:text-slate-300">{body}</p> : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={`min-h-11 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 ${FOCUS}`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            aria-busy={busy || undefined}
            onClick={onConfirm}
            className={`min-h-11 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-40 ${FOCUS} ${
              destructive ? 'bg-red-700 focus-visible:outline-red-700' : 'bg-emerald-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Label, hint and error shell for one field. The child control receives
 * aria-describedby and aria-invalid automatically when it is a single
 * element, so callers cannot forget the wiring.
 */
export const FieldShell: React.FC<{
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  requiredLabel?: string;
  children: React.ReactNode;
}> = ({ label, htmlFor, hint, error, required = false, requiredLabel = 'required', children }) => {
  const autoId = useId();
  const fieldId = htmlFor || autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const child = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        id: (children.props as { id?: string }).id || fieldId,
        'aria-describedby': describedBy(
          (children.props as { 'aria-describedby'?: string })['aria-describedby'],
          hintId,
          errorId,
        ),
        'aria-invalid': error ? true : (children.props as { 'aria-invalid'?: boolean })['aria-invalid'],
        required: required || (children.props as { required?: boolean }).required,
      })
    : children;
  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm font-semibold text-slate-900 dark:text-white">
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="text-red-700 dark:text-red-300"> *</span>
            <VisuallyHidden> ({requiredLabel})</VisuallyHidden>
          </>
        ) : null}
      </label>
      {hint ? <p id={hintId} className="mt-1 text-sm text-slate-500 dark:text-slate-400">{hint}</p> : null}
      <div className="mt-2">{child}</div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</p>
      ) : null}
    </div>
  );
};

/** One labelled number. Callers pass pre-formatted values and label estimates in the hint. */
export const StatBlock: React.FC<{
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: 'default' | 'positive' | 'warning' | 'danger';
}> = ({ label, value, hint, tone = 'default' }) => {
  const valueTone = {
    default: 'text-slate-900 dark:text-white',
    positive: 'text-emerald-800 dark:text-emerald-200',
    warning: 'text-amber-800 dark:text-amber-200',
    danger: 'text-red-800 dark:text-red-200',
  }[tone];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
      <dl>
        <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className={`mt-1 text-2xl font-bold ${valueTone}`}>{value}</dd>
        {hint ? <dd className="mt-1 text-sm text-slate-500 dark:text-slate-400">{hint}</dd> : null}
      </dl>
    </div>
  );
};

export type BadgeTone = 'neutral' | 'positive' | 'warning' | 'danger' | 'info';

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  positive: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
  warning: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
  danger: 'bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-200',
  info: 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200',
};

/** Status label. Meaning is in the text, never in colour alone. */
export const Badge: React.FC<{ tone?: BadgeTone; children: React.ReactNode }> = ({ tone = 'neutral', children }) => (
  <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE_TONES[tone]}`}>
    {children}
  </span>
);

/** External link that opens safely and says so to screen readers. */
export const ExternalLink: React.FC<{
  href: string;
  children: React.ReactNode;
  newTab?: boolean;
  newTabLabel?: string;
  className?: string;
}> = ({ href, children, newTab = true, newTabLabel = 'opens in a new tab', className = '' }) => (
  <a
    href={href}
    {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : { rel: 'noopener' })}
    className={`font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:decoration-emerald-700 dark:text-emerald-200 ${FOCUS} ${className}`}
  >
    {children}
    {newTab ? <VisuallyHidden> ({newTabLabel})</VisuallyHidden> : null}
  </a>
);
