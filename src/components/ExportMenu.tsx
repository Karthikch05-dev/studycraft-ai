import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson, FileSpreadsheet, Printer } from 'lucide-react';
import type { StudyPlan } from '../types';
import { downloadTextFile, planToCSV, planToMarkdown } from '../utils/planner';

interface ExportMenuProps {
  plan: StudyPlan;
}

export function ExportMenu({ plan }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const slug =
    plan.exam.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'study-plan';

  const copyMarkdown = async () => {
    const md = planToMarkdown(plan);
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = md;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 1100);
  };

  return (
    <div ref={ref} className="no-print relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-sm border sc-rule px-3 py-1.5 text-xs font-medium sc-ink-secondary transition hover:border-[var(--ink)] hover:sc-ink"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Export</span>
      </button>

      {open && (
        <div className="sc-sheet absolute right-0 top-10 z-30 w-56 divide-y sc-rule shadow-xl">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              window.print();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs sc-ink transition hover:bg-[var(--bg-subtle)]"
          >
            <Printer className="h-3.5 w-3.5 sc-ink-muted" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={copyMarkdown}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs sc-ink transition hover:bg-[var(--bg-subtle)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="h-3.5 w-3.5 sc-ink-muted" />
            )}
            <span>{copied ? 'Copied Markdown' : 'Copy Markdown'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(`${slug}-roadmap.csv`, planToCSV(plan), 'text/csv;charset=utf-8');
              setOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs sc-ink transition hover:bg-[var(--bg-subtle)]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 sc-ink-muted" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                `${slug}-roadmap.json`,
                JSON.stringify(plan, null, 2),
                'application/json'
              );
              setOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs sc-ink transition hover:bg-[var(--bg-subtle)]"
          >
            <FileJson className="h-3.5 w-3.5 sc-ink-muted" />
            <span>Download JSON</span>
          </button>
        </div>
      )}
    </div>
  );
}
