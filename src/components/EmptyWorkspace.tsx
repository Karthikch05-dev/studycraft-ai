import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Youtube,
} from 'lucide-react';
import type { PlanTemplate, RoadmapTrack } from '../types';
import {
  CAREER_TRACKS,
  LANGUAGE_TRACKS,
  ROADMAP_TRACKS,
  findMatchingTrack,
} from '../data/roadmaps';
import { QUICK_TEMPLATES } from '../utils/planner';

interface EmptyWorkspaceProps {
  onOpenBuilder: () => void;
  onSelectTemplate: (tpl: PlanTemplate) => void;
  onSelectTrack: (track: RoadmapTrack) => void;
  onQuickSearchGenerate: (query: string) => void;
}

type HubTab = 'careers' | 'languages' | 'exams';

const QUICK_CHIPS = [
  'AI Engineer',
  'Python',
  'JavaScript',
  'C++',
  'Java',
  'Rust',
  'Go',
  'DSA & Coding Interviews',
  'Full-Stack Developer',
  'SQL',
];

export function EmptyWorkspace({
  onOpenBuilder,
  onSelectTemplate,
  onSelectTrack,
  onQuickSearchGenerate,
}: EmptyWorkspaceProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<HubTab>('careers');

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const fuzzy = findMatchingTrack(q);
    const list = ROADMAP_TRACKS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.aliases.some((a) => a.includes(q))
    );
    if (fuzzy && !list.some((item) => item.id === fuzzy.id)) {
      list.unshift(fuzzy);
    }
    return list.slice(0, 6);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) {
      onOpenBuilder();
      return;
    }
    const matched = findMatchingTrack(text);
    if (matched) {
      onSelectTrack(matched);
    } else {
      onQuickSearchGenerate(text);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero section */}
      <div className="max-w-3xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-600/35 bg-amber-500/15 px-3.5 py-1 text-xs font-medium text-amber-900 dark:border-amber-400/35 dark:text-amber-200">
          <Sparkles className="h-3.5 w-3.5" />
          <span>17 Coding Languages · 11 Career Roadmaps · YouTube &amp; HackerRank Links</span>
        </div>

        <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sc-ink sm:text-5xl lg:text-6xl">
          Learn any skill with a{' '}
          <span className="sc-gradient-text">3D interactive roadmap.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed sc-ink-secondary sm:text-base">
          Type a role like <strong className="sc-ink">AI Engineer</strong>, any coding language like{' '}
          <strong className="sc-ink">Python</strong> or <strong className="sc-ink">Rust</strong>, or
          your next exam — get a structured day-by-day plan packed with curated{' '}
          <strong className="sc-ink">YouTube</strong> tutorials,{' '}
          <strong className="sc-ink">HackerRank</strong> practice tracks, checklists, notes, and a
          focus timer.
        </p>

        {/* Instant smart search bar */}
        <form onSubmit={handleSubmit} className="relative mt-8 max-w-2xl">
          <div className="sc-card flex items-center gap-2 rounded-2xl p-2 focus-within:border-sky-400/60">
            <Search className="ml-2.5 h-4 w-4 shrink-0 sc-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "AI Engineer", "Python", "Rust", "SQL", or "GATE CSE"…'
              aria-label="Search or generate a study roadmap"
              className="w-full bg-transparent px-1 py-2 text-sm sc-ink placeholder:sc-ink-muted focus:outline-none"
            />
            <button
              type="submit"
              className="sc-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold sm:px-5 sm:text-sm"
            >
              <span>Generate</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Live autocomplete dropdown */}
          {suggestions.length > 0 && (
            <div className="sc-card-solid absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl p-1.5 shadow-2xl">
              {suggestions.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-[var(--surface-muted)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: track.accent }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium sc-ink">{track.title}</div>
                      <div className="truncate text-xs sc-ink-muted">{track.shortDesc}</div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[10px] sc-ink-muted">
                    {track.badge}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Quick-try chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] sc-ink-muted">Popular:</span>
          {QUICK_CHIPS.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                const match = findMatchingTrack(label);
                if (match) onSelectTrack(match);
                else onQuickSearchGenerate(label);
              }}
              className="rounded-full border sc-border sc-surface-muted px-3 py-1 text-xs sc-ink-secondary transition hover:border-sky-400/50 hover:sc-ink"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b sc-border pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'careers', label: 'Career Roles', count: CAREER_TRACKS.length, icon: Compass },
                { id: 'languages', label: 'Coding Languages', count: LANGUAGE_TRACKS.length, icon: Code2 },
                { id: 'exams', label: 'Exam Templates', count: QUICK_TEMPLATES.length, icon: GraduationCap },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-amber-500/20 text-amber-900 border border-amber-600/40 dark:border-amber-400/40 dark:text-amber-200'
                      : 'border border-transparent sc-ink-secondary hover:bg-[var(--surface-muted)] hover:sc-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  <span className="font-mono-tech text-[10px] opacity-75">{t.count}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenBuilder}
            className="text-xs font-medium text-sky-600 transition hover:underline dark:text-sky-300"
          >
            + Build custom roadmap
          </button>
        </div>

        {/* Career & Language Cards */}
        {tab !== 'exams' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(tab === 'careers' ? CAREER_TRACKS : LANGUAGE_TRACKS).map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track)}
                className="sc-card group flex h-full flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: track.accent,
                        boxShadow: `0 0 12px ${track.accent}80`,
                      }}
                    />
                    <span className="font-mono-tech text-[10px] sc-ink-muted">
                      {track.modules.length} days · {track.defaultHours}h/d
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-semibold sc-ink transition group-hover:text-amber-500">
                    {track.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed sc-ink-secondary">
                    {track.shortDesc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t sc-border pt-3 text-[11px]">
                  <div className="flex items-center gap-2.5 sc-ink-muted">
                    <span className="inline-flex items-center gap-1 text-rose-500/90 dark:text-rose-300">
                      <Youtube className="h-3.5 w-3.5" />
                      YT
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-600/90 dark:text-emerald-300">
                      <Code2 className="h-3.5 w-3.5" />
                      HR
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-600/90 dark:text-sky-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      Docs
                    </span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 sc-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-sky-400" />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="sc-card group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[10px] font-medium text-teal-600 dark:text-teal-300">
                      {tpl.badge}
                    </span>
                    <span className="font-mono-tech text-[10px] sc-ink-muted">
                      {tpl.input.hours}h/day
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold sc-ink">{tpl.label}</h3>
                  <p className="mt-1.5 text-xs sc-ink-secondary">
                    {tpl.input.subjects.join(', ')}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t sc-border pt-3 text-xs sc-ink-muted">
                  <span className="capitalize">{tpl.input.level}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
