import React from 'react';

export const ListPager: React.FC<{
  page: number;
  pageCount: number;
  total: number;
  onPage: (page: number) => void;
  label: string;
}> = ({ page, pageCount, total, onPage, label }) => {
  if (total <= 0 || pageCount <= 1) return null;
  const current = Math.min(page, pageCount - 1);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600 dark:text-slate-300">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="min-h-9 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-slate-700"
          disabled={current <= 0}
          onClick={() => onPage(current - 1)}
        >
          Previous
        </button>
        <span className="font-mono">
          {current + 1} / {pageCount}
        </span>
        <button
          type="button"
          className="min-h-9 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-slate-700"
          disabled={current >= pageCount - 1}
          onClick={() => onPage(current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};
