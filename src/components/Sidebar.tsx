import { Plus, Trash2, X } from 'lucide-react';
import type { StudyPlan } from '../types';
import { computePlanStats } from '../utils/planner';

interface SidebarProps {
  open: boolean;
  plans: StudyPlan[];
  activePlanId: string | null;
  onSelectPlan: (id: string) => void;
  onDeletePlan: (id: string) => void;
  onNewPlan: () => void;
  onClose: () => void;
}

export function Sidebar({
  open,
  plans,
  activePlanId,
  onSelectPlan,
  onDeletePlan,
  onNewPlan,
  onClose,
}: SidebarProps) {
  if (!open) return null;

  return (
    <>
      <div
        className="no-print fixed inset-0 z-30 bg-black/40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="no-print sc-card fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-y-0 border-l-0 pt-14 lg:sticky lg:top-14 lg:z-20 lg:h-[calc(100vh-3.5rem)] lg:pt-0">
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
              No saved roadmaps yet. Create your first plan to track progress automatically.
            </p>
          ) : (
            <ul className="space-y-1">
              {plans.map((plan) => {
                const stats = computePlanStats(plan);
                const active = plan.id === activePlanId;
                return (
                  <li key={plan.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(plan.id);
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={`w-full rounded-lg px-3 py-2.5 pr-9 text-left transition ${
                        active
                          ? 'sc-surface-muted border sc-border'
                          : 'border border-transparent hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <div className="truncate text-xs font-medium sc-ink">{plan.exam}</div>
                      <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] sc-ink-muted">
                        <span>{plan.duration}d · {plan.dailyHours}h/d</span>
                        <span className={stats.pct === 100 ? 'text-emerald-500' : ''}>
                          {stats.pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-[width]"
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
                      aria-label={`Delete ${plan.exam}`}
                      className="absolute right-2 top-2.5 rounded p-1 sc-ink-muted opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
