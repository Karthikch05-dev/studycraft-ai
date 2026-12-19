import type { StudyPlan } from '../types';
import { computePlanStats } from '../utils/planner';

interface StatsStripProps {
  plan: StudyPlan;
}

export function StatsStrip({ plan }: StatsStripProps) {
  const s = computePlanStats(plan);

  return (
    <div className="sc-card rounded-2xl p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs sc-ink-muted">Overall progress</div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="sc-gradient-text font-mono-tech text-3xl font-bold tracking-tight">
              {s.pct}%
            </span>
            <span className="text-xs sc-ink-secondary">
              {s.doneTasks} of {s.totalTasks} tasks complete
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 sm:gap-8">
          <div>
            <div className="font-mono-tech text-base font-semibold sc-ink">
              {s.completedDays}/{s.totalDays}
            </div>
            <div className="text-[11px] sc-ink-muted">Days done</div>
          </div>
          <div>
            <div className="font-mono-tech text-base font-semibold sc-ink">
              {s.completedHours}h / {s.totalHours}h
            </div>
            <div className="text-[11px] sc-ink-muted">Hours</div>
          </div>
          <div>
            <div className="font-mono-tech text-base font-semibold sc-ink">
              {plan.focusMinutesLogged > 0 ? `${plan.focusMinutesLogged}m` : `${s.streak}d`}
            </div>
            <div className="text-[11px] sc-ink-muted">
              {plan.focusMinutesLogged > 0 ? 'Focused' : 'Streak'}
            </div>
          </div>
        </div>
      </div>

      <div className="sc-surface-muted mt-4 h-2 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-rose-400 to-violet-400 transition-[width] duration-300"
          style={{ width: `${s.pct}%` }}
        />
      </div>
    </div>
  );
}
