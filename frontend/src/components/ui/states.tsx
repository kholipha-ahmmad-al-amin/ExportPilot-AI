import React from 'react';

// Shared empty, error and loading states. Quiet chrome, plain words,
// one clear next action. Used across every role dashboard.
type Action = { label: string; onClick: () => void };

export const EmptyState: React.FC<{
  title: string;
  body?: string;
  action?: Action;
}> = ({ title, body, action }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700" role="status">
    <p className="text-base font-semibold text-slate-900 dark:text-white">{title}</p>
    {body ? <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">{body}</p> : null}
    {action ? (
      <button type="button" onClick={action.onClick} className="mt-5 min-h-11 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
        {action.label}
      </button>
    ) : null}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}> = ({ title = 'Something did not load', message, onRetry, retryLabel = 'Try again' }) => (
  <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center dark:border-red-900 dark:bg-red-950/40" role="alert">
    <p className="text-base font-semibold text-red-900 dark:text-red-100">{title}</p>
    <p className="mx-auto mt-2 max-w-md text-sm text-red-800 dark:text-red-200">{message}</p>
    {onRetry ? (
      <button type="button" onClick={onRetry} className="mt-5 min-h-11 rounded-xl bg-red-700 px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700">
        {retryLabel}
      </button>
    ) : null}
  </div>
);

export const LoadingState: React.FC<{ label?: string; rows?: number }> = ({ label = 'Loading', rows = 3 }) => (
  <div aria-busy="true" aria-live="polite" className="space-y-3">
    <span className="sr-only">{label}</span>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none dark:bg-slate-800" />
    ))}
  </div>
);

export const FieldError: React.FC<{ id: string; message: string | null }> = ({ id, message }) =>
  message ? (
    <p id={id} role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p>
  ) : null;
