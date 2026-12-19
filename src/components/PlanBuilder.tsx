import { useEffect, useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import type { DifficultyLevel, PlanInput } from '../types';
import { QUICK_TEMPLATES } from '../utils/planner';

interface PlanBuilderProps {
  open: boolean;
  generating: boolean;
  onClose: () => void;
  onGenerate: (input: PlanInput) => Promise<void>;
}

export function PlanBuilder({ open, generating, onClose, onGenerate }: PlanBuilderProps) {
  const [exam, setExam] = useState('');
  const [subjectDraft, setSubjectDraft] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [hours, setHours] = useState(4);
  const [duration, setDuration] = useState(14);
  const [level, setLevel] = useState<DifficultyLevel>('intermediate');
  const [includeRevision, setIncludeRevision] = useState(true);
  const [goal, setGoal] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !generating) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [generating, onClose, open]);

  if (!open) return null;

  const addSubject = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSubjects((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
          next.push(p);
        }
      }
      return next;
    });
    setSubjectDraft('');
  };

  const applyTemplate = (tplId: string) => {
    const tpl = QUICK_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setExam(tpl.input.exam);
    setSubjects(tpl.input.subjects);
    setHours(tpl.input.hours);
    setDuration(tpl.input.duration);
    setLevel(tpl.input.level);
    setIncludeRevision(tpl.input.includeRevision);
    setGoal(tpl.input.goal || '');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingSubjects = subjectDraft.trim()
      ? [...subjects, ...subjectDraft.split(',').map((s) => s.trim()).filter(Boolean)]
      : subjects;

    if (!exam.trim()) {
      setError('Enter an exam or goal name (e.g. GATE CSE, DBMS Finals).');
      return;
    }
    if (pendingSubjects.length === 0) {
      setError('Add at least one subject to build your schedule.');
      return;
    }
    setError(null);
    await onGenerate({
      exam: exam.trim(),
      subjects: Array.from(new Set(pendingSubjects)),
      hours,
      duration,
      level,
      includeRevision,
      goal: goal.trim(),
    });
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => !generating && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Create study roadmap"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="sc-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold sc-ink">New study roadmap</h2>
            <p className="mt-0.5 text-xs sc-ink-muted">
              Uses AI when configured, with an instant smart spaced-repetition fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={generating}
            aria-label="Close"
            className="rounded-lg border sc-border p-1.5 sc-ink-muted transition hover:sc-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick presets */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] sc-ink-muted">Presets:</span>
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.id)}
              className="rounded-full border sc-border px-2.5 py-1 text-[11px] sc-ink-secondary transition hover:border-emerald-500/50 hover:sc-ink"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium sc-ink">
              Exam or target
            </label>
            <input
              type="text"
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              placeholder="e.g., GATE CSE, DBMS Midterms, JEE Mains"
              className="sc-surface-muted w-full rounded-lg border sc-border px-3.5 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium sc-ink">
              Subjects <span className="font-normal sc-ink-muted">(press Enter or comma)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={subjectDraft}
                onChange={(e) => setSubjectDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addSubject(subjectDraft);
                  }
                }}
                placeholder="e.g., Algorithms, Operating Systems"
                className="sc-surface-muted flex-1 rounded-lg border sc-border px-3.5 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addSubject(subjectDraft)}
                className="inline-flex items-center gap-1 rounded-lg border sc-border px-3 text-xs font-medium sc-ink transition hover:border-emerald-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            {subjects.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {subjects.map((sub) => (
                  <span
                    key={sub}
                    className="inline-flex items-center gap-1.5 rounded-md border sc-border sc-surface-muted px-2.5 py-1 text-xs sc-ink"
                  >
                    {sub}
                    <button
                      type="button"
                      onClick={() => setSubjects((prev) => prev.filter((s) => s !== sub))}
                      aria-label={`Remove ${sub}`}
                      className="sc-ink-muted hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium sc-ink">Daily hours</label>
                <span className="font-mono-tech font-medium text-emerald-500">{hours}h</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium sc-ink">Duration</label>
                <span className="font-mono-tech font-medium text-emerald-500">
                  {duration} days
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={45}
                step={1}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="mb-1.5 block text-xs font-medium sc-ink">Difficulty</span>
              <div className="flex gap-1.5">
                {(['beginner', 'intermediate', 'advanced'] as const).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevel(lv)}
                    className={`rounded-lg border px-3 py-1.5 text-xs capitalize transition ${
                      level === lv
                        ? 'border-emerald-500/40 bg-emerald-500/10 font-medium text-emerald-500'
                        : 'sc-border sc-ink-secondary hover:sc-ink'
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs sc-ink-secondary">
              <input
                type="checkbox"
                checked={includeRevision}
                onChange={(e) => setIncludeRevision(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span>Include revision &amp; mock days</span>
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium sc-ink">
              Personal focus note <span className="font-normal sc-ink-muted">(optional)</span>
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Extra practice on Dynamic Programming and SQL joins"
              className="sc-surface-muted w-full rounded-lg border sc-border px-3.5 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t sc-border pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={generating}
            className="rounded-lg border sc-border px-4 py-2 text-xs font-medium sc-ink-secondary transition hover:sc-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--bg)] transition hover:opacity-90 disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Building roadmap…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate roadmap</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
