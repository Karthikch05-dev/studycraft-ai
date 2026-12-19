import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import type { PlanTemplate, RoadmapTrack } from '../types';
import {
  CAREER_TRACKS,
  LANGUAGE_TRACKS,
  ROADMAP_TRACKS,
  findMatchingTrack,
} from '../data/roadmaps';
import { QUICK_TEMPLATES } from '../utils/planner';
import { StudySpecimen3D } from './StudyScene3D';

interface EmptyWorkspaceProps {
  theme: 'dark' | 'light';
  onOpenBuilder: () => void;
  onSelectTemplate: (tpl: PlanTemplate) => void;
  onSelectTrack: (track: RoadmapTrack) => void;
  onQuickSearchGenerate: (query: string) => void;
}

type HubTab = 'careers' | 'languages' | 'exams';

const QUICK_LINKS = [
  'AI Engineer',
  'Python',
  'JavaScript',
  'C++',
  'Java',
  'Rust',
  'SQL',
  'DSA',
];

export function EmptyWorkspace({
  theme,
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
    if (matched) onSelectTrack(matched);
    else onQuickSearchGenerate(text);
  };

  return (
    <div className="animate-fade-up overflow-x-clip">
      {/* Asymmetric Editorial Hero */}
      <section className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:pb-24 lg:pt-14">
        {/* Left: Typography + Search */}
        <div className="min-w-0 lg:col-span-7">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] sc-ink-muted">
            Curriculum Studio · Free &amp; Local-First
          </div>

          <h1 className="font-serif-display mt-5 text-[2.65rem] leading-[1.04] sc-ink sm:text-[4.4rem] lg:text-[5rem]">
            Study plans built with{' '}
            <span className="italic text-[var(--accent)]">editorial clarity.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.7] sc-ink-secondary sm:text-base">
            Structured day-by-day roadmaps for 17 programming languages, 11 engineering career
            tracks, and major exams. Every day includes curated YouTube lessons, HackerRank
            practice links, official docs, notes, and a quiet focus timer.
          </p>

          {/* Clean architectural search bar */}
          <form onSubmit={handleSubmit} className="relative mt-8 w-full max-w-xl">
            <div className="sc-sheet flex w-full items-stretch overflow-hidden rounded-sm focus-within:border-[var(--accent)]">
              <div className="flex shrink-0 items-center pl-3.5 sc-ink-muted">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="AI Engineer, Python, Rust…"
                aria-label="Search or generate a study roadmap"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm sc-ink placeholder:sc-ink-muted focus:outline-none sm:py-3.5"
              />
              <button
                type="submit"
                className="sc-accent-btn inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 text-xs font-medium tracking-wide sm:gap-2 sm:px-5"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {suggestions.length > 0 && (
              <div className="sc-sheet absolute inset-x-0 top-full z-30 mt-1 divide-y sc-rule shadow-lg">
                {suggestions.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(track)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium sc-ink">{track.title}</div>
                      <div className="truncate text-xs sc-ink-muted">{track.shortDesc}</div>
                    </div>
                    <span className="shrink-0 font-mono-tech text-[10px] uppercase tracking-wider sc-ink-muted">
                      {track.modules.length}d
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* Understated underline index links */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
              Quick open:
            </span>
            {QUICK_LINKS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  const match = findMatchingTrack(label);
                  if (match) onSelectTrack(match);
                  else onQuickSearchGenerate(label);
                }}
                className="border-b border-transparent pb-0.5 sc-ink-secondary transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Framed interactive 3D linen book stack specimen */}
        <div className="min-w-0 lg:col-span-5">
          <div className="sc-linen overflow-hidden border sc-rule">
            <div className="h-[260px] w-full sm:h-[360px]">
              <StudySpecimen3D theme={theme} />
            </div>
            <div className="flex items-center justify-between gap-2 border-t sc-rule px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] sc-ink-muted">
              <span className="truncate">Fig. 01 — Linen Volumes</span>
              <span className="shrink-0">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Index Section */}
      <section className="border-t sc-rule bg-[var(--surface)]/50">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20">
          {/* Underline tab bar */}
          <div className="flex flex-col justify-between gap-6 border-b sc-rule pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] sc-ink-muted">
                Complete Directory
              </div>
              <h2 className="font-serif-display mt-2 text-3xl sc-ink sm:text-4xl">
                Curriculum Index
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              {(
                [
                  { id: 'careers', label: 'Career Roles', count: CAREER_TRACKS.length },
                  { id: 'languages', label: 'Coding Languages', count: LANGUAGE_TRACKS.length },
                  { id: 'exams', label: 'Exam Sprints', count: QUICK_TEMPLATES.length },
                ] as const
              ).map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`pb-1.5 text-sm transition ${
                      active
                        ? 'border-b-2 border-[var(--accent)] font-medium sc-ink'
                        : 'border-b-2 border-transparent sc-ink-muted hover:sc-ink'
                    }`}
                  >
                    {t.label}{' '}
                    <span className="font-mono-tech text-[11px] opacity-70">{t.count}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onOpenBuilder}
                className="pb-1.5 text-sm font-medium text-[var(--accent)] transition hover:underline"
              >
                + Custom
              </button>
            </div>
          </div>

          {/* Career Roles: 2-column ruled editorial ledger */}
          {tab === 'careers' && (
            <div className="grid border-x sc-rule md:grid-cols-2">
              {CAREER_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track)}
                  className="group flex flex-col justify-between border-b sc-rule p-6 text-left transition hover:bg-[var(--surface-hover)] md:odd:border-r"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[11px] sc-ink-muted">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <span>
                        {track.modules.length} days · {track.defaultHours}h/day ·{' '}
                        <span className="capitalize">{track.level}</span>
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-3 text-[1.85rem] leading-tight sc-ink transition group-hover:text-[var(--accent)]">
                      {track.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed sc-ink-secondary">
                      {track.shortDesc}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between pt-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                    <span>YouTube · HackerRank · Docs</span>
                    <span className="inline-flex items-center gap-1 text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                      Open <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Coding Languages: tight Swiss directory grid */}
          {tab === 'languages' && (
            <div className="grid border-x sc-rule sm:grid-cols-2 lg:grid-cols-3">
              {LANGUAGE_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track)}
                  className="group flex flex-col justify-between border-b sc-rule p-5 text-left transition hover:bg-[var(--surface-hover)] sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider sc-ink-muted">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <span>{track.modules.length} days</span>
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <h3 className="font-serif-display text-2xl sc-ink transition group-hover:text-[var(--accent)]">
                        {track.title}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 sc-ink-muted transition group-hover:text-[var(--accent)]" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed sc-ink-secondary">
                      {track.shortDesc}
                    </p>
                  </div>
                  <div className="mt-4 font-mono-tech text-[10px] sc-ink-muted">
                    {track.hackerrankLabel} · {track.docsLabel}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Exam Sprints: clean horizontal ruled rows */}
          {tab === 'exams' && (
            <div className="divide-y sc-rule border-x border-b sc-rule">
              {QUICK_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="group grid w-full items-center gap-4 p-6 text-left transition hover:bg-[var(--surface-hover)] md:grid-cols-12"
                >
                  <span className="font-mono-tech text-xs sc-ink-muted md:col-span-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="md:col-span-4">
                    <h3 className="font-serif-display text-2xl sc-ink group-hover:text-[var(--accent)]">
                      {tpl.label}
                    </h3>
                  </div>
                  <p className="text-sm sc-ink-secondary md:col-span-5">
                    {tpl.input.subjects.join(', ')}
                  </p>
                  <div className="flex items-center justify-between gap-3 font-mono-tech text-xs sc-ink-muted md:col-span-2 md:justify-end">
                    <span>{tpl.badge}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="border-t sc-rule">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 text-xs sc-ink-muted sm:px-8 md:grid-cols-3">
          <div>
            <div className="font-serif-display text-xl sc-ink">StudyCraft</div>
            <p className="mt-2 max-w-xs leading-relaxed">
              A calm study planning studio built by Karthik Chinthakindi. All plans save locally in
              your browser by default.
            </p>
          </div>
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink">
              Included
            </div>
            <p className="mt-2 leading-relaxed">
              17 language tracks · 11 career tracks · Curated YouTube, HackerRank &amp; official
              docs links · Focus timer · PDF/Markdown/CSV export.
            </p>
          </div>
          <div className="md:text-right">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink">
              Data &amp; Privacy
            </div>
            <p className="mt-2 leading-relaxed">
              No login required. Optional Google sign-in enables AI-powered custom roadmaps.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
