import { ArrowRight, Timer } from 'lucide-react';
import type { StudyDay, StudyPlan } from '../types';
import { computePlanStats, isDayDone } from '../utils/planner';

interface StatsStripProps {
  plan: StudyPlan;
  onJumpToDay?: (day: StudyDay) => void;
  onFocusDay?: (label: string) => void;
}

export function StatsStrip({ plan, onJumpToDay, onFocusDay }: StatsStripProps) {
  const s = computePlanStats(plan);
  const nextDay = plan.days.find((d) => !isDayDone(d)) ?? null;

  // Subject-level progress breakdown (for plans with multiple subjects)
  const subjectStats = (() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const d of plan.days) {
      const entry = map.get(d.subject) ?? { total: 0, done: 0 };
      entry.total += d.tasks.length;
      entry.done += d.tasks.filter((t) => t.done).length;
      map.set(d.subject, entry);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({
        name,
        pct: v.total > 0 ? Math.round((v.done / v.total) * 100) : 0,
        done: v.done,
        total: v.total,
      }))
      .slice(0, 6);
  })();

  return (
    <div className="sc-sheet p-5 sm:p-6">
      <div className="grid gap-6 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
            Completion
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-serif-display text-5xl leading-none sc-ink">{s.pct}%</span>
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

      {/* Single-color architectural progress rail */}
      <div className="mt-5 h-[3px] w-full bg-[var(--bg-subtle)]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-300"
          style={{ width: `${s.pct}%` }}
        />
      </div>

      {/* Recommended Next Milestone Bar */}
      {nextDay && (
        <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 border-t sc-rule pt-4">
          <div className="min-w-0 flex-1">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--brass)]">
              Up Next · Day {String(nextDay.day).padStart(2, '0')} · {nextDay.subject}
            </div>
            <div className="mt-0.5 truncate text-sm font-medium sc-ink">{nextDay.topic}</div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onFocusDay && (
              <button
                type="button"
                onClick={() => onFocusDay(`Day ${nextDay.day}: ${nextDay.topic}`)}
                className="inline-flex items-center gap-1.5 rounded-sm border sc-rule px-3 py-1.5 text-xs font-medium sc-ink-secondary transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>Focus</span>
              </button>
            )}
            {onJumpToDay && (
              <button
                type="button"
                onClick={() => onJumpToDay(nextDay)}
                className="sc-accent-btn inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium"
              >
                <span>Open Day {nextDay.day}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Subject mastery breakdown (shown for multi-subject plans) */}
      {subjectStats.length >= 2 && (
        <div className="mt-4 grid gap-x-6 gap-y-2.5 border-t sc-rule pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjectStats.map((sub) => (
            <div key={sub.name} className="min-w-0">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate sc-ink-secondary">{sub.name}</span>
                <span className="shrink-0 font-mono-tech text-[10px] sc-ink-muted">
                  {sub.pct}%
                </span>
              </div>
              <div className="mt-1 h-[2px] w-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full bg-[var(--accent)]/80 transition-[width] duration-300"
                  style={{ width: `${sub.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
