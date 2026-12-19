import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  Timer,
  Trash2,
} from 'lucide-react';
import type { DayKind, StudyDay } from '../types';
import { formatDayDate, isDayDone } from '../utils/planner';

interface DayCardProps {
  day: StudyDay;
  startDate: string;
  compact?: boolean;
  onToggleTask: (dayId: string, taskId: string) => void;
  onAddTask: (dayId: string, text: string) => void;
  onDeleteTask: (dayId: string, taskId: string) => void;
  onUpdateNotes: (dayId: string, notes: string) => void;
  onFocusDay: (label: string) => void;
}

const KIND_STYLE: Record<DayKind, { label: string; cls: string }> = {
  learn: {
    label: 'Learn',
    cls: 'border-zinc-500/25 bg-zinc-500/10 sc-ink-secondary',
  },
  practice: {
    label: 'Practice',
    cls: 'border-blue-500/25 bg-blue-500/10 text-blue-500',
  },
  revision: {
    label: 'Revision',
    cls: 'border-amber-500/25 bg-amber-500/10 text-amber-500',
  },
  mock: {
    label: 'Mock test',
    cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500',
  },
};

export function DayCard({
  day,
  startDate,
  compact = false,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onUpdateNotes,
  onFocusDay,
}: DayCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [newTask, setNewTask] = useState('');

  const done = isDayDone(day);
  const doneCount = day.tasks.filter((t) => t.done).length;
  const kindInfo = KIND_STYLE[day.kind];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTask.trim();
    if (!text) return;
    onAddTask(day.id, text);
    setNewTask('');
  };

  return (
    <article
      className={`sc-card rounded-xl transition ${
        done ? 'border-emerald-500/30' : 'hover:border-[var(--border-strong)]'
      }`}
    >
      {/* Header row */}
      <div className={compact ? 'p-3.5' : 'p-4 sm:p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono-tech font-medium sc-ink-muted">
                Day {day.day}
              </span>
              <span className="sc-ink-muted">·</span>
              <span className="sc-ink-muted">{formatDayDate(startDate, day.day - 1)}</span>
              <span className={`rounded-full border px-2 py-0.5 font-medium ${kindInfo.cls}`}>
                {kindInfo.label}
              </span>
              <span className="rounded-md border sc-border px-1.5 py-0.5 font-mono-tech sc-ink-secondary">
                {day.hours}h
              </span>
            </div>

            <h3
              className={`mt-2 text-sm font-semibold sm:text-[15px] ${
                done ? 'line-through opacity-70 sc-ink' : 'sc-ink'
              }`}
            >
              {day.topic}
            </h3>
            <p className="mt-0.5 text-xs sc-ink-muted">{day.subject}</p>
          </div>

          <div className="no-print flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFocusDay(`Day ${day.day}: ${day.topic}`)}
              title="Start focus timer for this day"
              className="flex h-7 w-7 items-center justify-center rounded-md border sc-border sc-ink-muted transition hover:border-emerald-500/40 hover:text-emerald-500"
            >
              <Timer className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Collapse notes' : 'Open notes & add tasks'}
              className="flex h-7 items-center gap-1 rounded-md border sc-border px-2 font-mono-tech text-[11px] sc-ink-muted transition hover:sc-ink"
            >
              <span>
                {doneCount}/{day.tasks.length}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Checklist */}
        <ul className="mt-3.5 space-y-2">
          {day.tasks.map((task) => (
            <li key={task.id} className="group flex items-start gap-2.5">
              <button
                type="button"
                onClick={() => onToggleTask(day.id, task.id)}
                aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                  task.done
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-[var(--border-strong)] hover:border-emerald-500'
                }`}
              >
                {task.done && <Check className="h-3 w-3 stroke-[2.5]" />}
              </button>
              <span
                onClick={() => onToggleTask(day.id, task.id)}
                className={`flex-1 cursor-pointer text-xs leading-relaxed sm:text-[13px] ${
                  task.done ? 'line-through opacity-70 sc-ink-muted' : 'sc-ink-secondary'
                }`}
              >
                {task.text}
              </span>
              <button
                type="button"
                onClick={() => onDeleteTask(day.id, task.id)}
                aria-label="Delete task"
                className="no-print opacity-0 transition group-hover:opacity-100 sc-ink-muted hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        {/* Expandable quick-add & study notes */}
        {expanded && (
          <div className="no-print mt-4 space-y-3 border-t sc-border pt-3.5">
            <form onSubmit={handleAdd} className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a custom task for this day…"
                className="sc-surface-muted flex-1 rounded-lg border sc-border px-3 py-1.5 text-xs sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border sc-border px-2.5 py-1.5 text-xs font-medium sc-ink transition hover:border-emerald-500"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div>
              <label className="mb-1 block text-[11px] font-medium sc-ink-muted">
                Day notes &amp; key formulas
              </label>
              <textarea
                rows={2}
                value={day.notes}
                onChange={(e) => onUpdateNotes(day.id, e.target.value)}
                placeholder="Jot down links, weak spots, or formulas to revisit…"
                className="sc-surface-muted w-full resize-y rounded-lg border sc-border px-3 py-2 text-xs sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
