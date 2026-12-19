import { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Plus,
  Timer,
  Trash2,
  Youtube,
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
}

const KIND_STYLE: Record<DayKind, { label: string; cls: string }> = {
  learn: {
    label: 'Learn',
    cls: 'border-sky-500/30 bg-sky-500/12 text-sky-600 dark:text-sky-300',
  },
  practice: {
    label: 'Practice',
    cls: 'border-indigo-500/30 bg-indigo-500/12 text-indigo-600 dark:text-indigo-300',
  },
  revision: {
    label: 'Revision',
    cls: 'border-amber-500/30 bg-amber-500/12 text-amber-600 dark:text-amber-300',
  },
  mock: {
    label: 'Capstone / Mock',
    cls: 'border-teal-500/35 bg-teal-500/12 text-teal-600 dark:text-teal-300',
  },
};

function resourceBadge(res: ResourceLink) {
  if (res.type === 'youtube') {
    return {
      icon: Youtube,
      cls: 'border-rose-500/25 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300',
    };
  }
  if (res.type === 'hackerrank') {
    return {
      icon: Code2,
      cls: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300',
    };
  }
  return {
    icon: BookOpen,
    cls: 'border-sky-500/25 bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:text-sky-300',
  };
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
      className={`sc-card rounded-2xl transition ${
        done
          ? 'border-teal-500/40'
          : 'hover:border-[var(--border-strong)]'
      }`}
    >
      <div className={compact ? 'p-4' : 'p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono-tech font-semibold text-sky-600 dark:text-sky-300">
                Day {day.day}
              </span>
              <span className="sc-ink-muted">·</span>
              <span className="sc-ink-muted">{formatDayDate(startDate, day.day - 1)}</span>
              <span className={`rounded-full border px-2.5 py-0.5 font-medium ${kindInfo.cls}`}>
                {kindInfo.label}
              </span>
              <span className="rounded-md border sc-border px-1.5 py-0.5 font-mono-tech sc-ink-secondary">
                {day.hours}h
              </span>
            </div>

            <h3
              className={`mt-2.5 text-sm font-semibold sm:text-[15px] ${
                done ? 'line-through opacity-75 sc-ink' : 'sc-ink'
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
              className="flex h-7 w-7 items-center justify-center rounded-lg border sc-border sc-ink-muted transition hover:border-amber-400/60 hover:text-amber-500"
            >
              <Timer className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onDeleteDay(day.id)}
              title={`Delete Day ${day.day}`}
              aria-label={`Delete Day ${day.day}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg border sc-border sc-ink-muted transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Collapse notes' : 'Open notes & add tasks'}
              className="flex h-7 items-center gap-1 rounded-lg border sc-border px-2 font-mono-tech text-[11px] sc-ink-muted transition hover:sc-ink"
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
                    ? 'border-teal-500 bg-teal-500 text-white'
                    : 'border-slate-400/60 hover:border-sky-400'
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
                title="Delete task"
                aria-label="Delete task"
                className="no-print rounded p-0.5 sc-ink-muted opacity-65 transition hover:bg-rose-500/10 hover:text-rose-500 hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        {/* YouTube, HackerRank & Docs Resource Links */}
        {Array.isArray(day.resources) && day.resources.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t sc-border pt-3.5">
            {day.resources.map((res, rIdx) => {
              const style = resourceBadge(res);
              const Icon = style.icon;
              return (
                <a
                  key={`${res.url}_${rIdx}`}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${style.cls}`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">{res.label}</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                </a>
              );
            })}
          </div>
        )}

        {/* Expandable quick-add & study notes */}
        {expanded && (
          <div className="no-print mt-4 space-y-3 border-t sc-border pt-3.5">
            <form onSubmit={handleAdd} className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a custom task for this day…"
                className="sc-surface-muted flex-1 rounded-lg border sc-border px-3 py-1.5 text-xs sc-ink placeholder:sc-ink-muted focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border sc-border px-2.5 py-1.5 text-xs font-medium sc-ink transition hover:border-sky-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div>
              <label className="mb-1 block text-[11px] font-medium sc-ink-muted">
                Day notes &amp; key takeaways
              </label>
              <textarea
                rows={2}
                value={day.notes}
                onChange={(e) => onUpdateNotes(day.id, e.target.value)}
                placeholder="Jot down video timestamps, tricky problems, or formulas…"
                className="sc-surface-muted w-full resize-y rounded-lg border sc-border px-3 py-2 text-xs sc-ink placeholder:sc-ink-muted focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
