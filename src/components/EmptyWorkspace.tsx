import { ArrowRight, BookOpen, CheckSquare, Clock } from 'lucide-react';
import type { PlanTemplate } from '../types';
import { QUICK_TEMPLATES } from '../utils/planner';

interface EmptyWorkspaceProps {
  onOpenBuilder: () => void;
  onSelectTemplate: (tpl: PlanTemplate) => void;
}

export function EmptyWorkspace({ onOpenBuilder, onSelectTemplate }: EmptyWorkspaceProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <div className="max-w-xl">
        <h1 className="text-3xl font-semibold tracking-tight sc-ink sm:text-4xl">
          Plan your exam without the overwhelm.
        </h1>
        <p className="mt-3 text-sm leading-relaxed sc-ink-secondary sm:text-base">
          Turn any syllabus, daily hour budget, and deadline into a structured, trackable
          roadmap with spaced revision, task checklists, notes, and a built-in focus timer.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition hover:opacity-90"
          >
            <span>Create study roadmap</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs sc-ink-muted">No login required · Saved automatically</span>
        </div>
      </div>

      {/* Starter templates */}
      <div className="mt-12">
        <div className="mb-3 text-xs font-medium sc-ink-muted">Start from a template</div>
        <div className="grid gap-3 sm:grid-cols-2">
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              className="sc-card group flex flex-col justify-between rounded-xl p-4 text-left transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold sc-ink">{tpl.label}</div>
                <span className="font-mono-tech text-[11px] sc-ink-muted">{tpl.badge}</span>
              </div>
              <p className="mt-1.5 text-xs sc-ink-secondary">
                {tpl.input.subjects.slice(0, 3).join(', ')}
                {tpl.input.subjects.length > 3 ? ` +${tpl.input.subjects.length - 3}` : ''}
              </p>
              <div className="mt-3 flex items-center gap-3 font-mono-tech text-[11px] sc-ink-muted">
                <span>{tpl.input.hours}h/day</span>
                <span>·</span>
                <span className="capitalize">{tpl.input.level}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quiet feature summary */}
      <div className="mt-14 grid gap-6 border-t sc-border pt-8 sm:grid-cols-3">
        <div>
          <BookOpen className="h-4 w-4 text-emerald-500" />
          <h3 className="mt-2 text-sm font-medium sc-ink">Spaced revision built in</h3>
          <p className="mt-1 text-xs leading-relaxed sc-ink-muted">
            Automatically mixes learn, practice, checkpoint revision, and mock days.
          </p>
        </div>
        <div>
          <CheckSquare className="h-4 w-4 text-emerald-500" />
          <h3 className="mt-2 text-sm font-medium sc-ink">Editable daily checklists</h3>
          <p className="mt-1 text-xs leading-relaxed sc-ink-muted">
            Check off tasks, add your own items, and jot key formulas right on each day.
          </p>
        </div>
        <div>
          <Clock className="h-4 w-4 text-emerald-500" />
          <h3 className="mt-2 text-sm font-medium sc-ink">Focus timer &amp; exports</h3>
          <p className="mt-1 text-xs leading-relaxed sc-ink-muted">
            Log Pomodoro minutes directly to your plan and export to PDF, Markdown, or CSV.
          </p>
        </div>
      </div>
    </div>
  );
}
