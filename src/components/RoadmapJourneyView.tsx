import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Flag, Sparkles } from 'lucide-react';
import type { DayKind, StudyDay } from '../types';
import { isDayDone } from '../utils/planner';
import { DayCard } from './DayCard';

interface RoadmapJourneyViewProps {
  days: StudyDay[];
  startDate: string;
  selectedDayId: string | null;
  onSelectDay: (id: string) => void;
  onToggleTask: (dayId: string, taskId: string) => void;
  onAddTask: (dayId: string, text: string) => void;
  onDeleteTask: (dayId: string, taskId: string) => void;
  onDeleteDay: (dayId: string) => void;
  onUpdateNotes: (dayId: string, notes: string) => void;
  onFocusDay: (label: string) => void;
  onAskAiDay: (day: StudyDay) => void;
}

const KIND_LABELS: Record<DayKind, string> = {
  learn: 'Learn',
  practice: 'Practice',
  revision: 'Revision',
  mock: 'Capstone',
};

export function RoadmapJourneyView({
  days,
  startDate,
  selectedDayId,
  onSelectDay,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onDeleteDay,
  onUpdateNotes,
  onFocusDay,
  onAskAiDay,
}: RoadmapJourneyViewProps) {
  const nextUpDayId = useMemo(() => {
    const firstPending = days.find((d) => !isDayDone(d));
    return firstPending?.id ?? days[0]?.id ?? null;
  }, [days]);

  const [localSelectedId, setLocalSelectedId] = useState<string | null>(
    selectedDayId ?? nextUpDayId
  );

  useEffect(() => {
    if (selectedDayId && days.some((d) => d.id === selectedDayId)) {
      setLocalSelectedId(selectedDayId);
    }
  }, [days, selectedDayId]);

  const activeDay = useMemo(() => {
    const match = days.find((d) => d.id === localSelectedId);
    if (match) return match;
    const pending = days.find((d) => !isDayDone(d));
    return pending ?? days[0] ?? null;
  }, [days, localSelectedId]);

  const handleSelect = (id: string) => {
    setLocalSelectedId(id);
    onSelectDay(id);
  };

  if (days.length === 0 || !activeDay) {
    return (
      <div className="sc-sheet py-12 text-center text-sm sc-ink-muted">
        No days match the current filters.
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: Connected Spatial Milestone Spine */}
      <div className="sc-sheet p-4 sm:p-5 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between border-b sc-rule pb-3">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
            Milestone Path
          </span>
          <span className="font-mono-tech text-[10px] sc-ink-muted">
            {days.filter(isDayDone).length}/{days.length} cleared
          </span>
        </div>

        <ol className="relative space-y-1.5" aria-label="Learning roadmap milestones">
          {/* Vertical connecting axis */}
          <div
            className="pointer-events-none absolute bottom-4 left-[1.15rem] top-4 w-[1px] bg-[var(--rule-strong)]"
            aria-hidden="true"
          />

          {days.map((day) => {
            const done = isDayDone(day);
            const selected = day.id === activeDay.id;
            const isNext = day.id === nextUpDayId && !done;
            const doneTasks = day.tasks.filter((t) => t.done).length;
            const isMilestone = day.kind === 'revision' || day.kind === 'mock';

            return (
              <li key={day.id} className="relative">
                <button
                  type="button"
                  onClick={() => handleSelect(day.id)}
                  className={`group flex w-full items-start gap-3.5 rounded-sm border px-2.5 py-2.5 text-left transition ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-transparent hover:border-[var(--rule)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  {/* Node marker */}
                  <span
                    className={`relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center transition ${
                      isMilestone ? 'rotate-45' : 'rounded-full'
                    } border ${
                      done
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : selected || isNext
                          ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)]'
                          : 'border-[var(--rule-strong)] bg-[var(--surface)] sc-ink-muted group-hover:border-[var(--ink)]'
                    }`}
                  >
                    <span className={isMilestone ? '-rotate-45' : ''}>
                      {done ? (
                        <Check className="h-3 w-3 stroke-[2.8]" />
                      ) : day.kind === 'mock' ? (
                        <Flag className="h-2.5 w-2.5" />
                      ) : (
                        <span className="font-mono-tech text-[9px] font-medium">{day.day}</span>
                      )}
                    </span>
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                      <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] sc-ink-muted">
                        <span className={selected ? 'font-medium text-[var(--accent)]' : ''}>
                          Day {String(day.day).padStart(2, '0')} · {KIND_LABELS[day.kind]}
                        </span>
                        {isNext && (
                          <span className="bg-[var(--brass-soft)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--brass)]">
                            Up Next
                          </span>
                        )}
                      </div>
                      <span className="font-mono-tech text-[10px] sc-ink-muted">
                        {doneTasks}/{day.tasks.length}
                      </span>
                    </div>

                    <div
                      className={`mt-1 truncate text-xs sm:text-[13px] ${
                        done
                          ? 'line-through opacity-65 sc-ink-muted'
                          : selected
                            ? 'font-medium sc-ink'
                            : 'sc-ink-secondary group-hover:sc-ink'
                      }`}
                    >
                      {day.topic}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Right: Sticky Inspector for Selected Milestone */}
      <div className="lg:sticky lg:top-20 lg:col-span-7">
        <motion.div
          key={activeDay.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-2.5 flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
            <span>Selected Milestone · {activeDay.subject}</span>
            <button
              type="button"
              onClick={() => onAskAiDay(activeDay)}
              className="inline-flex items-center gap-1 text-[var(--accent)] transition hover:underline"
            >
              <Sparkles className="h-3 w-3" />
              <span>Explain with AI</span>
            </button>
          </div>
          <DayCard
            day={activeDay}
            startDate={startDate}
            onToggleTask={onToggleTask}
            onAddTask={onAddTask}
            onDeleteTask={onDeleteTask}
            onDeleteDay={onDeleteDay}
            onUpdateNotes={onUpdateNotes}
            onFocusDay={onFocusDay}
            onAskAiDay={onAskAiDay}
          />
        </motion.div>
      </div>
    </div>
  );
}
