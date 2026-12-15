import React, { useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import { cleanChatReply, safeChatHref } from '../../lib/chatReply';

// Structured chatbot reply renderer, modern chat style.
// Tables render as real tables, steps as numbered lists, documents as
// checklists. Sanitized by construction: text goes through React text
// nodes only, no dangerouslySetInnerHTML, links pass safeChatHref,
// images render as their alt text, raw HTML was stripped upstream.

const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-[10px] text-slate-400">
        <span className="font-semibold text-emerald-400">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex min-h-8 items-center gap-1 rounded px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
          <span>{copied ? 'কপি হয়েছে | Copied' : 'কপি | Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
};

type InlineProps = { text: string; onNavigate: (path: string) => void; keyPrefix: string };

const renderInline = ({ text, onNavigate, keyPrefix }: InlineProps): React.ReactNode[] => {
  const parts: React.ReactNode[] = [];
  // image, link, code, bold, italic, strikethrough, in that order
  const regex = /!\[([^\]]*)\]\([^)]*\)|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\n]+)\*|_([^_\n]+)_|~~([^~]+)~~/g;
  let lastIdx = 0;
  let idx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(<span key={`${keyPrefix}-t-${idx++}`}>{text.slice(lastIdx, match.index)}</span>);
    }
    if (match[1] !== undefined) {
      // Image: alt text only, never a remote src from a model reply.
      if (match[1]) parts.push(<span key={`${keyPrefix}-img-${idx++}`}>{match[1]}</span>);
    } else if (match[2] !== undefined) {
      const label = match[2];
      const href = safeChatHref(match[3]);
      if (!href) {
        parts.push(<span key={`${keyPrefix}-l-${idx++}`}>{label}</span>);
      } else if (href.startsWith('/')) {
        parts.push(
          <button
            key={`${keyPrefix}-l-${idx++}`}
            type="button"
            onClick={() => onNavigate(href)}
            className="mx-0.5 inline-flex items-center gap-1 font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800 dark:text-emerald-400"
          >
            <span>{label}</span>
            <ArrowRight className="h-3 w-3 opacity-70 rtl:rotate-180" aria-hidden="true" />
          </button>,
        );
      } else {
        parts.push(
          <a
            key={`${keyPrefix}-l-${idx++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-0.5 inline-flex items-center gap-1 font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800 dark:text-emerald-400"
          >
            <span>{label}</span>
            <ExternalLink className="h-2.5 w-2.5 opacity-70" aria-hidden="true" />
          </a>,
        );
      }
    } else if (match[4] !== undefined) {
      parts.push(
        <code key={`${keyPrefix}-c-${idx++}`} className="mx-0.5 rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:bg-slate-700/80 dark:text-emerald-300">
          {match[4]}
        </code>,
      );
    } else if (match[5] !== undefined || match[6] !== undefined) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-slate-900 dark:text-slate-100">
          {match[5] ?? match[6]}
        </strong>,
      );
    } else if (match[7] !== undefined || match[8] !== undefined) {
      parts.push(<em key={`${keyPrefix}-i-${idx++}`}>{match[7] ?? match[8]}</em>);
    } else if (match[9] !== undefined) {
      parts.push(<s key={`${keyPrefix}-s-${idx++}`}>{match[9]}</s>);
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(<span key={`${keyPrefix}-end-${idx++}`}>{text.slice(lastIdx)}</span>);
  }
  return parts.length > 0 ? parts : [text];
};

const splitTableRow = (line: string): string[] =>
  line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());

const isTableSeparator = (line: string): boolean =>
  line.includes('-') && /^\s*\|?[\s:|-]+\|?\s*$/.test(line);

const columnAlign = (cell: string): 'left' | 'center' | 'right' => {
  const value = cell.trim();
  if (value.startsWith(':') && value.endsWith(':')) return 'center';
  if (value.endsWith(':')) return 'right';
  return 'left';
};

export interface ChatMarkdownProps {
  content: string;
  onNavigate: (path: string) => void;
}

export const ChatMarkdown: React.FC<ChatMarkdownProps> = ({ content, onNavigate }) => {
  const cleaned = cleanChatReply(content);
  const lines = cleaned.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = (kind: string) => `${kind}-${key++}`;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) { i += 1; continue; }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.replace(/^```/, '').trim() || 'text';
      const buffer: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buffer.push(lines[i]);
        i += 1;
      }
      i += 1;
      elements.push(<CodeBlock key={nextKey('code')} code={buffer.join('\n')} language={lang} />);
      continue;
    }

    // Table: header row, separator row, body rows
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const header = splitTableRow(trimmed);
      const aligns = splitTableRow(lines[i + 1]).map(columnAlign);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const tableKey = nextKey('table');
      elements.push(
        <div key={tableKey} className="my-2.5 overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
          <table className="w-full min-w-[16rem] border-collapse text-start text-xs">
            <thead>
              <tr className="bg-emerald-800 text-white dark:bg-emerald-900">
                {header.map((cell, c) => (
                  <th
                    key={c}
                    scope="col"
                    style={{ textAlign: aligns[c] || 'left' }}
                    className="border-b border-emerald-900/40 px-3 py-2 font-semibold"
                  >
                    {renderInline({ text: cell, onNavigate, keyPrefix: `${tableKey}-h-${c}` })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className={r % 2 === 1 ? 'bg-slate-50 dark:bg-slate-800/60' : 'bg-white dark:bg-slate-900/40'}>
                  {header.map((_, c) => (
                    <td
                      key={c}
                      style={{ textAlign: aligns[c] || 'left' }}
                      className="border-b border-slate-200 px-3 py-2 align-top text-slate-800 last:border-b-0 dark:border-slate-700/70 dark:text-slate-200"
                    >
                      {renderInline({ text: row[c] || '', onNavigate, keyPrefix: `${tableKey}-${r}-${c}` })}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Headings
    const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const headingKey = nextKey('h');
      const className = level <= 2
        ? 'mt-3 mb-1 text-sm font-semibold text-emerald-800 dark:text-emerald-300'
        : 'mt-2.5 mb-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 sm:text-sm';
      const Tag = (level <= 2 ? 'h3' : 'h4') as 'h3' | 'h4';
      elements.push(
        <Tag key={headingKey} className={className}>
          {renderInline({ text: heading[2], onNavigate, keyPrefix: headingKey })}
        </Tag>,
      );
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      elements.push(<hr key={nextKey('hr')} className="my-2.5 border-slate-300 dark:border-slate-700" />);
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const buffer: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        buffer.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const quoteKey = nextKey('quote');
      elements.push(
        <blockquote key={quoteKey} className="my-2 border-s-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-slate-800 dark:bg-emerald-950/40 dark:text-slate-200">
          {buffer.map((text, q) => (
            <p key={q}>{renderInline({ text, onNavigate, keyPrefix: `${quoteKey}-${q}` })}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Checklist
    if (/^[-*]\s+\[[ xX]\]\s+/.test(trimmed)) {
      const items: Array<{ done: boolean; text: string }> = [];
      while (i < lines.length && /^[-*]\s+\[[ xX]\]\s+/.test(lines[i].trim())) {
        const item = lines[i].trim().match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
        if (item) items.push({ done: item[1].toLowerCase() === 'x', text: item[2] });
        i += 1;
      }
      const listKey = nextKey('check');
      elements.push(
        <ul key={listKey} className="my-1.5 space-y-1.5">
          {items.map((item, c) => (
            <li key={c} className="flex items-start gap-2 text-slate-800 dark:text-slate-200">
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                  item.done
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-400 bg-white text-transparent dark:bg-slate-800'
                }`}
              >
                {item.done ? '✓' : ''}
              </span>
              <span className="flex-1">
                <span className="sr-only">{item.done ? 'Done: ' : 'To do: '}</span>
                {renderInline({ text: item.text, onNavigate, keyPrefix: `${listKey}-${c}` })}
              </span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Numbered steps, Latin and Bangla digits
    if (/^([0-9]+|[০-৯]+)[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([0-9]+|[০-৯]+)[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([0-9]+|[০-৯]+)[.)]\s+/, ''));
        i += 1;
      }
      const listKey = nextKey('steps');
      elements.push(
        <ol key={listKey} className="my-1.5 list-decimal space-y-1 ps-5 text-slate-800 marker:font-semibold marker:text-emerald-700 dark:text-slate-200 dark:marker:text-emerald-400">
          {items.map((item, s) => (
            <li key={s}>{renderInline({ text: item, onNavigate, keyPrefix: `${listKey}-${s}` })}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim()) && !/^[-*]\s+\[[ xX]\]/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      const listKey = nextKey('list');
      elements.push(
        <ul key={listKey} className="my-1.5 space-y-1 border-s-2 border-emerald-500/40 ps-3">
          {items.map((item, b) => (
            <li key={b} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
              <span className="flex-1">{renderInline({ text: item, onNavigate, keyPrefix: `${listKey}-${b}` })}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Paragraph, join wrapped lines
    const buffer = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|[-*]\s|([0-9]+|[০-৯]+)[.)]\s|>\s|```)/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      buffer.push(lines[i].trim());
      i += 1;
    }
    const paraKey = nextKey('p');
    elements.push(
      <p key={paraKey} className="text-slate-800 dark:text-slate-200">
        {renderInline({ text: buffer.join(' '), onNavigate, keyPrefix: paraKey })}
      </p>,
    );
  }

  return <div className="space-y-2 text-xs leading-relaxed">{elements}</div>;
};
