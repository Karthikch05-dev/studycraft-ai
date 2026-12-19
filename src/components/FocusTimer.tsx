import { Pause, Play, RotateCcw, X } from 'lucide-react';

interface FocusTimerProps {
  open: boolean;
  running: boolean;
  secondsLeft: number;
  mode: '25' | '50' | '5';
  activeLabel: string | null;
  onSelectMode: (mode: '25' | '50' | '5') => void;
  onToggleRun: () => void;
  onReset: () => void;
  onClose: () => void;
}

export function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusTimer({
  open,
  running,
  secondsLeft,
  mode,
  activeLabel,
  onSelectMode,
  onToggleRun,
  onReset,
  onClose,
}: FocusTimerProps) {
  if (!open) return null;

  const totalForMode = Number(mode) * 60;
  const pct = Math.min(100, Math.max(0, ((totalForMode - secondsLeft) / totalForMode) * 100));

  return (
    <div className="no-print sc-card fixed bottom-5 right-5 z-50 w-72 rounded-2xl p-4 shadow-2xl">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium sc-ink">Focus timer</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide timer"
          className="rounded-md p-1 sc-ink-muted transition hover:sc-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {activeLabel && (
        <p className="mt-1.5 truncate text-[11px] sc-ink-muted" title={activeLabel}>
          {activeLabel}
        </p>
      )}

      <div className="my-4 text-center font-mono-tech text-4xl font-semibold tracking-tight sc-ink">
        {formatTimer(secondsLeft)}
      </div>

      <div className="sc-surface-muted mb-4 h-1 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mb-3 grid grid-cols-3 gap-1.5 text-[11px]">
        {(
          [
            { id: '25', label: '25m' },
            { id: '50', label: '50m' },
            { id: '5', label: '5m break' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            className={`rounded-md border py-1 font-medium transition ${
              mode === m.id
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : 'sc-border sc-ink-secondary hover:sc-ink'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleRun}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--ink)] py-2 text-xs font-medium text-[var(--bg)] transition hover:opacity-90"
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{running ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="flex h-8 w-8 items-center justify-center rounded-lg border sc-border sc-ink-secondary transition hover:sc-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
