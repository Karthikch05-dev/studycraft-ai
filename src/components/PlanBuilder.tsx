import { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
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
      setError('Enter a language, career role, or exam (e.g. AI Engineer, Python, GATE CSE).');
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
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => !generating && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="New study roadmap"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="sc-sheet max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b sc-rule pb-4">
          <div>
            <h2 className="font-serif-display text-3xl leading-none sc-ink">
              New roadmap
            </h2>
            <p className="mt-1.5 text-xs sc-ink-muted">
              Enter any role, language, or exam — curated links included automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={generating}
            aria-label="Close"
            className="rounded-sm border sc-rule p-1.5 sc-ink-muted transition hover:border-[var(--ink)] hover:sc-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
            Presets:
          </span>
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.id)}
              className="border-b border-transparent pb-0.5 sc-ink-secondary transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
              Role, language, or exam
            </label>
            <input
              type="text"
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              placeholder="e.g., AI Engineer, Rust, DBMS Midterms"
              className="sc-linen w-full rounded-sm border sc-rule px-3.5 py-2.5 text-sm sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
              Subjects <span className="normal-case">(optional — Enter or comma)</span>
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
                placeholder="e.g., Linear Algebra, PyTorch, RAG"
                className="sc-linen flex-1 rounded-sm border sc-rule px-3.5 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addSubject(subjectDraft)}
                className="inline-flex items-center gap-1 rounded-sm border sc-rule px-3 text-xs font-medium sc-ink transition hover:border-[var(--ink)]"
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
                    className="inline-flex items-center gap-1.5 border sc-rule sc-linen px-2 py-0.5 text-xs sc-ink"
                  >
                    {sub}
                    <button
                      type="button"
                      onClick={() => setSubjects((prev) => prev.filter((s) => s !== sub))}
                      aria-label={`Remove ${sub}`}
                      className="sc-ink-muted hover:text-[var(--danger)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                  Daily hours
                </label>
                <span className="font-mono-tech font-medium text-[var(--accent)]">{hours}h</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                  Duration
                </label>
                <span className="font-mono-tech font-medium text-[var(--accent)]">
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
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div>
              <span className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                Level
              </span>
              <div className="flex border sc-rule">
                {(['beginner', 'intermediate', 'advanced'] as const).map((lv, i) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevel(lv)}
                    className={`px-3 py-1.5 text-xs capitalize transition ${
                      i > 0 ? 'border-l sc-rule' : ''
                    } ${
                      level === lv
                        ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                        : 'sc-ink-secondary hover:bg-[var(--bg-subtle)]'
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
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Revision &amp; mock days</span>
            </label>
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
              Focus note <span className="normal-case">(optional)</span>
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Extra practice on SQL joins and system design"
              className="sc-linen w-full rounded-sm border sc-rule px-3.5 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t sc-rule pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={generating}
            className="rounded-sm border sc-rule px-4 py-2 text-xs font-medium sc-ink-secondary transition hover:border-[var(--ink)] hover:sc-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={generating}
            className="sc-accent-btn inline-flex items-center gap-2 rounded-sm px-5 py-2 text-xs font-medium disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Generating…</span>
              </>
            ) : (
              <span>Create roadmap</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
