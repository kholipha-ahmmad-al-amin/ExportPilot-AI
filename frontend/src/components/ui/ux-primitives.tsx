import React, { useEffect, useId, useRef, useState } from 'react';
import { breadcrumbs, emptyStateCopy, focusRingClass, microcopy, touchClass, type Lang, type Notice } from '../../lib/ux';
import { formatRelativeTime } from '../../lib/hardening';

// Round 3 accessible elements. Quiet chrome, sentence case, 44px targets,
// visible focus, meaning in text not colour alone, no card inside card.

export const Breadcrumbs: React.FC<{ pathname: string; lang?: Lang; onNavigate?: (href: string) => void }> = ({ pathname, lang = 'en', onNavigate }) => {
  const items = breadcrumbs(pathname, lang);
  if (items.length < 2) return null;
  return (
    <nav aria-label={lang === 'bn' ? 'পথ' : 'Breadcrumb'} className="text-sm">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={item.href} className="flex items-center gap-1">
            {i > 0 ? <span aria-hidden="true" className="text-slate-400">/</span> : null}
            {i === items.length - 1 ? (
              <span aria-current="page" className="font-semibold text-slate-900 dark:text-white">{item.label}</span>
            ) : (
              <a href={item.href} onClick={onNavigate ? (e) => { e.preventDefault(); onNavigate(item.href); } : undefined}
                className={`rounded px-1 py-1 text-emerald-800 underline-offset-2 hover:underline dark:text-emerald-200 ${focusRingClass}`}>{item.label}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export const Tabs: React.FC<{
  tabs: Array<{ id: string; label: string }>; activeId: string; onChange: (id: string) => void; label: string;
}> = ({ tabs, activeId, onChange, label }) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next != null) { e.preventDefault(); onChange(tabs[next].id); refs.current[next]?.focus(); }
  };
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800">
      {tabs.map((tab, i) => (
        <button key={tab.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab"
          aria-selected={tab.id === activeId} tabIndex={tab.id === activeId ? 0 : -1}
          onClick={() => onChange(tab.id)} onKeyDown={(e) => onKey(e, i)}
          className={`${touchClass} rounded-t-lg px-4 text-sm font-semibold ${focusRingClass} ${tab.id === activeId ? 'border-b-2 border-emerald-700 text-emerald-900 dark:text-emerald-100' : 'text-slate-600 dark:text-slate-300'}`}>
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export const Accordion: React.FC<{ items: Array<{ id: string; title: string; body: React.ReactNode }> }> = ({ items }) => {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();
  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <section key={item.id}>
            <h3>
              <button type="button" aria-expanded={open} aria-controls={`${base}-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className={`${touchClass} flex w-full items-center justify-between gap-3 px-2 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white ${focusRingClass}`}>
                <span>{item.title}</span><span aria-hidden="true">{open ? '-' : '+'}</span>
              </button>
            </h3>
            {open ? <div id={`${base}-${item.id}`} className="px-2 pb-4 text-sm leading-6 text-slate-700 dark:text-slate-300">{item.body}</div> : null}
          </section>
        );
      })}
    </div>
  );
};

export const SearchInput: React.FC<{
  value: string; onChange: (v: string) => void; label: string; placeholder?: string; onClear?: () => void; lang?: Lang;
}> = ({ value, onChange, label, placeholder, onClear, lang = 'en' }) => {
  const id = useId();
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input id={id} type="search" value={value} placeholder={placeholder || label} autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape' && value) { onChange(''); onClear?.(); } }}
        className={`min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 pe-12 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white ${focusRingClass}`} />
      {value ? (
        <button type="button" aria-label={microcopy('clearFilters', lang)}
          onClick={() => { onChange(''); onClear?.(); }}
          className={`${touchClass} absolute end-0 top-0 rounded-xl px-3 text-sm font-semibold text-slate-600 dark:text-slate-300 ${focusRingClass}`}>x</button>
      ) : null}
    </div>
  );
};

export const FilterBar: React.FC<{ children: React.ReactNode; activeCount: number; onClear: () => void; lang?: Lang }> =
  ({ children, activeCount, onClear, lang = 'en' }) => (
    <div className="flex flex-wrap items-end gap-3" role="group" aria-label={lang === 'bn' ? 'ফিল্টার' : 'Filters'}>
      {children}
      {activeCount > 0 ? (
        <button type="button" onClick={onClear}
          className={`${touchClass} rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200 ${focusRingClass}`}>
          {microcopy('clearFilters', lang)} ({activeCount})
        </button>
      ) : null}
    </div>
  );

export const DataTableShell: React.FC<{ caption: string; children: React.ReactNode; emptyKind?: string; isEmpty?: boolean; lang?: Lang }> =
  ({ caption, children, emptyKind = 'listings', isEmpty = false, lang = 'en' }) => {
    if (isEmpty) return <EmptyState kind={emptyKind} lang={lang} />;
    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800" tabIndex={0} aria-label={caption}>
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>{children}
        </table>
      </div>
    );
  };

export const EmptyState: React.FC<{ kind?: string; lang?: Lang; action?: React.ReactNode }> = ({ kind = 'listings', lang = 'en', action }) => {
  const copy = emptyStateCopy(kind, lang);
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-8 text-center dark:border-slate-700">
      <p className="text-base font-semibold text-slate-900 dark:text-white">{copy.title}</p>
      {copy.body ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{copy.body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
};

export const SkeletonRows: React.FC<{ rows?: number; label?: string }> = ({ rows = 3, label = 'Loading' }) => (
  <div role="status" aria-label={label} className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} aria-hidden="true" className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
    ))}
    <span className="sr-only">{label}</span>
  </div>
);

export const ProgressBar: React.FC<{ value: number; max?: number; label: string }> = ({ value, max = 100, label }) => {
  const pct = Math.min(100, Math.max(0, Math.round((value / Math.max(1, max)) * 100)));
  return (
    <div>
      <div className="flex justify-between text-sm"><span className="font-medium text-slate-700 dark:text-slate-200">{label}</span><span>{pct}%</span></div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
        className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full rounded-full bg-emerald-700 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const NotificationList: React.FC<{ items: Notice[]; lang?: Lang; onOpen?: (n: Notice) => void; onMarkAllRead?: () => void }> =
  ({ items, lang = 'en', onOpen, onMarkAllRead }) => {
    if (!items.length) return <EmptyState kind="notifications" lang={lang} />;
    return (
      <div>
        {onMarkAllRead ? (
          <div className="mb-2 flex justify-end">
            <button type="button" onClick={onMarkAllRead}
              className={`${touchClass} rounded-xl px-3 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-200 ${focusRingClass}`}>
              {lang === 'bn' ? 'সব পড়া হয়েছে' : 'Mark all read'}
            </button>
          </div>
        ) : null}
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => onOpen?.(n)}
                className={`${touchClass} w-full px-2 py-3 text-left ${focusRingClass} ${n.read ? 'opacity-70' : ''}`}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {!n.read ? <span className="sr-only">{lang === 'bn' ? 'অপঠিত। ' : 'Unread. '}</span> : null}{n.title}
                  </span>
                  <time className="shrink-0 text-xs text-slate-500" dateTime={n.createdAt}>{formatRelativeTime(n.createdAt, lang)}</time>
                </span>
                {n.body ? <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-300">{n.body}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  };

export type Toast = { id: string; text: string; tone?: 'info' | 'success' | 'error' };
export const ToastRegion: React.FC<{ toasts: Toast[]; onDismiss: (id: string) => void; lang?: Lang }> = ({ toasts, onDismiss, lang = 'en' }) => (
  <div className="pointer-events-none fixed bottom-20 end-4 z-[80] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 md:bottom-6" aria-live="polite">
    {toasts.map((toast) => (
      <div key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'}
        className="pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        <span>{toast.text}</span>
        <button type="button" aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'} onClick={() => onDismiss(toast.id)}
          className={`${touchClass} -my-2 rounded-lg px-2 font-semibold ${focusRingClass}`}>x</button>
      </div>
    ))}
  </div>
);

export function useToasts(timeoutMs = 5000): { toasts: Toast[]; push: (text: string, tone?: Toast['tone']) => void; dismiss: (id: string) => void } {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  useEffect(() => () => { timers.current.forEach((t) => clearTimeout(t)); }, []);
  const dismiss = (id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };
  const push = (text: string, tone: Toast['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    timers.current.set(id, setTimeout(() => dismiss(id), timeoutMs));
  };
  return { toasts, push, dismiss };
}

export const AvatarInitials: React.FC<{ name: string; size?: number }> = ({ name, size = 40 }) => {
  const initials = (name || '?').trim().split(/\s+/).slice(0, 2).map((p) => Array.from(p)[0] || '').join('').toUpperCase() || '?';
  return (
    <span aria-hidden="true" style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
      {initials}
    </span>
  );
};

export const ChatSuggestionChips: React.FC<{
  items: Array<{ bn: string; en: string }>; lang: Lang; disabled?: boolean; onPick: (text: string) => void;
}> = ({ items, lang, disabled = false, onPick }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'bn' ? 'প্রস্তাবিত প্রশ্ন' : 'Suggested questions'}>
    {items.map((item) => {
      const text = lang === 'bn' ? item.bn : item.en;
      return (
        <button key={item.en} type="button" disabled={disabled} onClick={() => onPick(text)}
          className={`${touchClass} rounded-xl border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-800 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${focusRingClass}`}>
          {text}
        </button>
      );
    })}
  </div>
);
