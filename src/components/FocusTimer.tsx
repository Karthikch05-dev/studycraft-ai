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
    <div className="no-print sc-sheet fixed bottom-5 right-5 z-50 w-72 p-5 shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
          Focus Timer
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide timer"
          className="rounded-sm p-1 sc-ink-muted transition hover:sc-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {activeLabel && (
        <p className="mt-1.5 truncate text-xs sc-ink-secondary" title={activeLabel}>
          {activeLabel}
        </p>
      )}

      <div className="my-4 text-center font-mono-tech text-4xl font-medium tracking-tight sc-ink">
        {formatTimer(secondsLeft)}
      </div>

      <div className="mb-4 h-[2px] w-full bg-[var(--rule)]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mb-4 grid grid-cols-3 border sc-rule text-[11px]">
        {(
          [
            { id: '25', label: '25m' },
            { id: '50', label: '50m' },
            { id: '5', label: 'Break' },
          ] as const
        ).map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            className={`py-1.5 font-mono-tech transition ${i > 0 ? 'border-l sc-rule' : ''} ${
              mode === m.id
                ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                : 'sc-ink-secondary hover:bg-[var(--bg-subtle)]'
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
          className="sc-accent-btn flex flex-1 items-center justify-center gap-1.5 rounded-sm py-2 text-xs font-medium"
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{running ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="flex h-8 w-8 items-center justify-center rounded-sm border sc-rule sc-ink-secondary transition hover:border-[var(--ink)] hover:sc-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
