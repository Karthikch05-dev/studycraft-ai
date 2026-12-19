import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Plus,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import type { DayKind, ResourceLink, StudyDay } from '../types';
import { formatDayDate, isDayDone } from '../utils/planner';

interface DayCardProps {
  day: StudyDay;
  startDate: string;
  compact?: boolean;
  onToggleTask: (dayId: string, taskId: string) => void;
  onAddTask: (dayId: string, text: string) => void;
  onDeleteTask: (dayId: string, taskId: string) => void;
  onDeleteDay: (dayId: string) => void;
  onUpdateNotes: (dayId: string, notes: string) => void;
  onFocusDay: (label: string) => void;
  onAskAiDay?: (day: StudyDay) => void;
}

const KIND_LABELS: Record<DayKind, string> = {
  learn: 'Learn',
  practice: 'Practice',
  revision: 'Revision',
  mock: 'Capstone',
};

function resourceColor(type: ResourceLink['type']): string {
  if (type === 'youtube') return 'text-[var(--yt-red)]';
  if (type === 'hackerrank') return 'text-[var(--hr-green)]';
  return 'text-[var(--doc-slate)]';
}

export function DayCard({
  day,
  startDate,
  compact = false,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onDeleteDay,
  onUpdateNotes,
  onFocusDay,
  onAskAiDay,
}: DayCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [newTask, setNewTask] = useState('');

  const done = isDayDone(day);
  const doneCount = day.tasks.filter((t) => t.done).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTask.trim();
    if (!text) return;
    onAddTask(day.id, text);
    setNewTask('');
  };

  return (
    <article
      className={`sc-sheet transition ${
        done ? 'border-[var(--accent)]/50 bg-[var(--surface-hover)]' : ''
      }`}
    >
      <div className={compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tech text-[11px] uppercase tracking-[0.08em] sc-ink-muted">
              <span className="font-medium text-[var(--accent)]">
                Day {String(day.day).padStart(2, '0')}
              </span>
              <span>·</span>
              <span className="normal-case tracking-normal">
                {formatDayDate(startDate, day.day - 1)}
              </span>
              <span>·</span>
              <span>{KIND_LABELS[day.kind]}</span>
              <span>·</span>
              <span>{day.hours}h</span>
            </div>

            <h3
              className={`font-serif-display mt-2 text-[1.5rem] leading-tight sm:text-[1.7rem] ${
                done ? 'line-through opacity-65 sc-ink' : 'sc-ink'
              }`}
            >
              {day.topic}
            </h3>
            <p className="mt-1 text-xs sc-ink-muted">{day.subject}</p>
          </div>

          <div className="no-print flex shrink-0 items-center gap-1">
            {onAskAiDay && (
              <button
                type="button"
                onClick={() => onAskAiDay(day)}
                title={`Ask AI tutor about Day ${day.day}`}
                aria-label={`Ask AI tutor about Day ${day.day}`}
                className="flex h-7 w-7 items-center justify-center rounded-sm border sc-rule sc-ink-muted transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onFocusDay(`Day ${day.day}: ${day.topic}`)}
              title="Start focus timer"
              aria-label={`Start focus timer for Day ${day.day}`}
              className="flex h-7 w-7 items-center justify-center rounded-sm border sc-rule sc-ink-muted transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Timer className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onDeleteDay(day.id)}
              title={`Delete Day ${day.day}`}
              aria-label={`Delete Day ${day.day}`}
              className="flex h-7 w-7 items-center justify-center rounded-sm border sc-rule sc-ink-muted transition hover:border-[var(--danger)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Hide notes & add task' : 'Notes & add task'}
              className="flex h-7 items-center gap-1 rounded-sm border sc-rule px-2 font-mono-tech text-[11px] sc-ink-muted transition hover:border-[var(--ink)] hover:sc-ink"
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

        {/* Clean task checklist */}
        <ul className="mt-5 divide-y sc-rule border-t sc-rule">
          {day.tasks.map((task) => (
            <li key={task.id} className="flex items-start gap-3 py-2.5">
              <button
                type="button"
                onClick={() => onToggleTask(day.id, task.id)}
                aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition ${
                  task.done
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--rule-strong)] hover:border-[var(--accent)]'
                }`}
              >
                {task.done && <Check className="h-3 w-3 stroke-[2.5]" />}
              </button>
              <span
                onClick={() => onToggleTask(day.id, task.id)}
                className={`flex-1 cursor-pointer text-[13px] leading-relaxed sm:text-sm ${
                  task.done ? 'line-through opacity-60 sc-ink-muted' : 'sc-ink-secondary'
                }`}
              >
                {task.text}
              </span>
              <button
                type="button"
                onClick={() => onDeleteTask(day.id, task.id)}
                title="Delete task"
                aria-label="Delete task"
                className="no-print rounded-sm p-1 sc-ink-muted opacity-70 transition hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        {/* Editorial inline reference links (no pill clutter!) */}
        {Array.isArray(day.resources) && day.resources.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t sc-rule pt-3.5 text-xs">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
              Refs:
            </span>
            {day.resources.map((res, rIdx) => (
              <a
                key={`${res.url}_${rIdx}`}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 border-b border-transparent pb-0.5 font-medium transition hover:border-current ${resourceColor(res.type)}`}
              >
                <span>{res.label}</span>
                <ArrowUpRight className="h-3 w-3 opacity-80" />
              </a>
            ))}
          </div>
        )}

        {/* Expandable notes & custom task */}
        {expanded && (
          <div className="no-print mt-4 space-y-3 border-t sc-rule pt-4">
            <form onSubmit={handleAdd} className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a custom task…"
                className="sc-linen flex-1 rounded-sm border sc-rule px-3 py-1.5 text-xs sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-sm border sc-rule px-3 py-1.5 text-xs font-medium sc-ink transition hover:border-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            <div>
              <label className="mb-1 block font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                Study notes
              </label>
              <textarea
                rows={2}
                value={day.notes}
                onChange={(e) => onUpdateNotes(day.id, e.target.value)}
                placeholder="Timestamps, key formulas, or mistakes to review…"
                className="sc-linen w-full resize-y rounded-sm border sc-rule px-3 py-2 text-xs sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
