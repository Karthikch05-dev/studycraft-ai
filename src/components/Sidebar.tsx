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
        className="no-print fixed inset-0 z-30 bg-black/35 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="no-print fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r sc-rule bg-[var(--surface)] pt-16 lg:sticky lg:top-16 lg:z-20 lg:h-[calc(100vh-4rem)] lg:pt-0">
        <div className="flex items-center justify-between border-b sc-rule px-5 py-3.5">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] sc-ink-muted">
            Saved ({plans.length})
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onNewPlan}
              title="New roadmap"
              aria-label="New roadmap"
              className="rounded-sm p-1 sc-ink-secondary transition hover:bg-[var(--bg-subtle)] hover:sc-ink"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-sm p-1 sc-ink-secondary transition hover:bg-[var(--bg-subtle)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {plans.length === 0 ? (
            <p className="px-5 py-10 text-xs leading-relaxed sc-ink-muted">
              No saved roadmaps yet. Select a language, career role, or exam to save it here automatically.
            </p>
          ) : (
            <ul className="divide-y sc-rule">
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
                      className={`w-full px-5 py-4 pr-11 text-left transition ${
                        active
                          ? 'bg-[var(--bg-subtle)]'
                          : 'hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        )}
                        <span className="truncate text-sm font-medium sc-ink">
                          {plan.exam}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[10px] sc-ink-muted">
                        <span>{plan.duration}d · {plan.dailyHours}h/day</span>
                        <span className={stats.pct === 100 ? 'font-medium text-[var(--accent)]' : ''}>
                          {stats.pct}%
                        </span>
                      </div>
                      <div className="mt-2 h-[2px] w-full bg-[var(--rule)]">
                        <div
                          className="h-full bg-[var(--accent)] transition-[width]"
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
                      className="absolute right-3 top-3.5 rounded-sm p-1.5 sc-ink-muted transition hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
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
          <div className="border-t sc-rule p-4">
            <button
              type="button"
              onClick={onClearCompletedPlans}
              className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-[var(--danger)]/40 bg-[var(--danger-soft)] py-2 text-xs font-medium text-[var(--danger)] transition hover:opacity-90"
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
