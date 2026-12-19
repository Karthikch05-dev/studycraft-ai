import { Plus, Trash2, X } from 'lucide-react';
import type { StudyPlan } from '../types';
import { computePlanStats } from '../utils/planner';

interface SidebarProps {
  open: boolean;
  plans: StudyPlan[];
  activePlanId: string | null;
  onSelectPlan: (id: string) => void;
  onDeletePlan: (id: string) => void;
  onClearCompletedPlans: () => void;
  onNewPlan: () => void;
  onClose: () => void;
}

export function Sidebar({
  open,
  plans,
  activePlanId,
  onSelectPlan,
  onDeletePlan,
  onClearCompletedPlans,
  onNewPlan,
  onClose,
}: SidebarProps) {
  if (!open) return null;

  const hasCompleted = plans.some((p) => computePlanStats(p).pct === 100);

  return (
    <>
      <div
        className="no-print fixed inset-0 z-30 bg-black/45 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="no-print sc-card-solid fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-y-0 border-l-0 pt-14 shadow-2xl lg:sticky lg:top-14 lg:z-20 lg:h-[calc(100vh-3.5rem)] lg:pt-0 lg:shadow-none">
        <div className="flex items-center justify-between border-b sc-border px-4 py-3">
          <span className="text-xs font-medium sc-ink-muted">Saved plans ({plans.length})</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onNewPlan}
              title="New plan"
              className="rounded-md p-1 sc-ink-secondary transition hover:bg-[var(--surface-muted)] hover:sc-ink"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-md p-1 sc-ink-secondary transition hover:bg-[var(--surface-muted)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {plans.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs sc-ink-muted">
              No saved roadmaps yet. Pick a coding language, career track, or exam to begin.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {plans.map((plan) => {
                const stats = computePlanStats(plan);
                const active = plan.id === activePlanId;
                return (
                  <li key={plan.id} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(plan.id);
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 pr-10 text-left transition ${
                        active
                          ? 'sc-surface-muted border border-amber-400/40'
                          : 'border border-transparent hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <div className="truncate text-xs font-semibold sc-ink">{plan.exam}</div>
                      <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] sc-ink-muted">
                        <span>{plan.duration}d · {plan.dailyHours}h/d</span>
                        <span className={stats.pct === 100 ? 'font-semibold text-emerald-500' : ''}>
                          {stats.pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-rose-400 to-violet-400 transition-[width]"
                          style={{ width: `${stats.pct}%` }}
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePlan(plan.id);
                      }}
                      title={`Delete ${plan.exam}`}
                      aria-label={`Delete ${plan.exam}`}
                      className="absolute right-2 top-2.5 rounded-md p-1.5 sc-ink-muted opacity-75 transition hover:bg-rose-500/15 hover:text-rose-500 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {hasCompleted && (
          <div className="border-t sc-border p-3">
            <button
              type="button"
              onClick={onClearCompletedPlans}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-medium text-rose-500 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear completed plans</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
