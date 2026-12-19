import type { StudyPlan } from '../types';
import { computePlanStats } from '../utils/planner';

interface StatsStripProps {
  plan: StudyPlan;
}

export function StatsStrip({ plan }: StatsStripProps) {
  const s = computePlanStats(plan);

  return (
    <div className="sc-sheet p-5 sm:p-6">
      <div className="grid gap-6 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
            Completion
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-serif-display text-5xl leading-none sc-ink">
              {s.pct}%
            </span>
            <span className="text-xs sc-ink-secondary">
              {s.doneTasks} of {s.totalTasks} tasks complete
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t sc-rule pt-4 sm:col-span-7 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div>
            <div className="font-mono-tech text-lg font-medium sc-ink">
              {s.completedDays}/{s.totalDays}
            </div>
            <div className="mt-0.5 text-[11px] sc-ink-muted">Days finished</div>
          </div>
          <div>
            <div className="font-mono-tech text-lg font-medium sc-ink">
              {s.completedHours}/{s.totalHours}h
            </div>
            <div className="mt-0.5 text-[11px] sc-ink-muted">Study time</div>
          </div>
          <div>
            <div className="font-mono-tech text-lg font-medium sc-ink">
              {plan.focusMinutesLogged > 0 ? `${plan.focusMinutesLogged}m` : `${s.streak}d`}
            </div>
            <div className="mt-0.5 text-[11px] sc-ink-muted">
              {plan.focusMinutesLogged > 0 ? 'Focused' : 'Streak'}
            </div>
          </div>
        </div>
      </div>

      {/* Crisp single-color architectural progress rail */}
      <div className="mt-5 h-[3px] w-full bg-[var(--bg-subtle)]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-300"
          style={{ width: `${s.pct}%` }}
        />
      </div>
    </div>
  );
}
