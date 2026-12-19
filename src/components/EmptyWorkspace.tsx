import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Pause,
  Play,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import type { PlanTemplate, RoadmapTrack } from '../types';
import {
  CAREER_TRACKS,
  LANGUAGE_TRACKS,
  ROADMAP_TRACKS,
  findMatchingTrack,
  moduleToResources,
} from '../data/roadmaps';
import { QUICK_TEMPLATES } from '../utils/planner';
import { UNIVERSE_NODES } from '../data/universeNodes';

const KnowledgeUniverse3D = lazy(() => import('./KnowledgeUniverse3D'));

interface EmptyWorkspaceProps {
  onOpenBuilder: () => void;
  onSelectTemplate: (tpl: PlanTemplate) => void;
  onSelectTrack: (track: RoadmapTrack) => void;
  onQuickSearchGenerate: (query: string) => void;
}

type HubTab = 'careers' | 'languages' | 'exams';

const QUICK_LINKS = ['AI Engineer', 'Python', 'JavaScript', 'C++', 'Java', 'Rust', 'SQL', 'DSA'];
const PREVIEW_IDS = ['ai-engineer', 'lang-python', 'fullstack-dev', 'dsa-system-design'];

const KIND_LABELS = {
  learn: 'Learn',
  practice: 'Practice',
  revision: 'Revision',
  mock: 'Capstone',
} as const;

export function EmptyWorkspace({
  onOpenBuilder,
  onSelectTemplate,
  onSelectTrack,
  onQuickSearchGenerate,
}: EmptyWorkspaceProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<HubTab>('careers');
  const [activeNodeId, setActiveNodeId] = useState<string | null>('ai-engineer');
  const [paused, setPaused] = useState(false);
  const [previewTrackId, setPreviewTrackId] = useState('ai-engineer');
  const [previewDayIdx, setPreviewDayIdx] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setPaused(true);

    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const maxScroll = Math.max(480, window.innerHeight * 0.9);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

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

  const activeUniverseSpec = useMemo(
    () => UNIVERSE_NODES.find((n) => n.id === activeNodeId) ?? UNIVERSE_NODES[0],
    [activeNodeId]
  );

  const handleOpenById = (id: string) => {
    const tpl = QUICK_TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      onSelectTemplate(tpl);
      return;
    }
    const found =
      ROADMAP_TRACKS.find((t) => t.id === id) ?? findMatchingTrack(id.replace('-', ' '));
    if (found) onSelectTrack(found);
  };

  const previewTracks = useMemo(
    () =>
      PREVIEW_IDS.map((id) => ROADMAP_TRACKS.find((t) => t.id === id)).filter(
        (t): t is RoadmapTrack => Boolean(t)
      ),
    []
  );

  const activePreviewTrack = useMemo(
    () => previewTracks.find((t) => t.id === previewTrackId) ?? previewTracks[0],
    [previewTrackId, previewTracks]
  );

  const previewModules = activePreviewTrack ? activePreviewTrack.modules.slice(0, 7) : [];
  const activePreviewModule =
    previewModules[Math.min(previewDayIdx, Math.max(0, previewModules.length - 1))];
  const previewResources =
    activePreviewTrack && activePreviewModule
      ? moduleToResources(activePreviewModule, activePreviewTrack)
      : [];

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

  const scrollToExplore = () => {
    const el = document.getElementById('explore-ecosystem');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="overflow-x-clip">
      {/* ─── SECTION 1: WARM IVORY HERO — THE KNOWLEDGE UNIVERSE ─── */}
      <section
        ref={heroRef}
        className="sc-editorial-grid relative border-b sc-rule"
      >
        <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-10 px-5 pb-14 pt-8 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-12">
          {/* Left: High-contrast editorial typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] sc-ink-muted">
              <span className="inline-block h-[1px] w-7 bg-[var(--accent)]" aria-hidden="true" />
              <span>StudyCraft AI · Adaptive Learning Ecosystem</span>
            </div>

            <h1 className="font-serif-display mt-6 text-[2.85rem] leading-[1.01] sc-ink sm:text-[4.25rem] xl:text-[5.1rem]">
              Your learning journey,{' '}
              <span className="italic text-[var(--accent)]">intelligently crafted.</span>
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-[1.7] sc-ink-secondary sm:text-base">
              Turn ambitious learning goals into personalized roadmaps. Understand concepts,
              prepare smarter and make measurable progress with AI.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenBuilder}
                className="sc-accent-btn inline-flex items-center gap-2 rounded-sm px-5 py-3 text-xs font-medium tracking-wide sm:px-6 sm:text-[13px]"
              >
                <span>Build My Learning Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={scrollToExplore}
                className="inline-flex items-center gap-2 rounded-sm border sc-rule bg-[var(--surface)] px-5 py-3 text-xs font-medium sc-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:text-[13px]"
              >
                <span>Explore StudyCraft AI</span>
              </button>
            </div>

            {/* Instant Fuzzy Search Bar */}
            <form onSubmit={handleSubmit} className="relative mt-8 w-full max-w-lg">
              <div className="sc-sheet flex w-full items-stretch overflow-hidden rounded-sm transition focus-within:border-[var(--accent)]">
                <div className="flex shrink-0 items-center pl-3.5 sc-ink-muted">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="AI Engineer, Python, Rust…"
                  aria-label="Search or generate a study roadmap"
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm sc-ink placeholder:sc-ink-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="border-l sc-rule px-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] sc-ink transition hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                >
                  Open +
                </button>
              </div>

              {suggestions.length > 0 && (
                <div className="sc-sheet absolute inset-x-0 top-full z-30 mt-1 divide-y sc-rule shadow-2xl">
                  {suggestions.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onSelectTrack(track)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-[var(--surface-hover)]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium sc-ink">{track.title}</div>
                        <div className="truncate text-xs sc-ink-muted">{track.shortDesc}</div>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent)]">
                        {track.modules.length}d
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Quick editorial index links */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
                Direct:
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
          </motion.div>

          {/* Right: Framed Warm Ivory Knowledge Universe Specimen */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="relative border sc-rule bg-[var(--bg-subtle)]">
              {/* Top specimen caption bar */}
              <div className="flex items-center justify-between border-b sc-rule bg-[var(--surface)] px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
                <span className="truncate">Fig. 01 — Knowledge Universe</span>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume orbital motion' : 'Pause orbital motion'}
                  className="inline-flex shrink-0 items-center gap-1.5 transition hover:text-[var(--ink)]"
                >
                  {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  <span>{paused ? 'Paused' : 'Orbit'}</span>
                </button>
              </div>

              <div className="relative h-[300px] w-full sm:h-[390px] lg:h-[440px]">
                <Suspense
                  fallback={
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] sc-ink-muted">
                      <span>Preparing Knowledge Universe…</span>
                    </div>
                  }
                >
                  <KnowledgeUniverse3D
                    activeNodeId={activeNodeId}
                    paused={paused}
                    scrollProgressRef={scrollProgressRef}
                    onHoverNode={(id) => {
                      if (id) setActiveNodeId(id);
                    }}
                    onSelectNode={handleOpenById}
                  />
                </Suspense>

                {/* Paper-white bottom-left node readout */}
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                  <div className="pointer-events-auto flex items-center gap-3 border sc-rule bg-white/95 px-3.5 py-2 shadow-sm backdrop-blur-sm">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: activeUniverseSpec.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium sc-ink">
                        {activeUniverseSpec.label}
                      </div>
                      <div className="font-mono-tech text-[10px] sc-ink-muted">
                        {activeUniverseSpec.meta}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenById(activeUniverseSpec.id)}
                      className="ml-1 inline-flex shrink-0 items-center gap-1 border-l sc-rule pl-3 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--accent)] transition hover:opacity-80"
                    >
                      Open <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Keyboard-accessible node switcher strip */}
              <div className="flex flex-wrap gap-1.5 border-t sc-rule bg-[var(--surface)] px-3 py-2.5">
                {UNIVERSE_NODES.map((node) => {
                  const selected = node.id === activeNodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onMouseEnter={() => setActiveNodeId(node.id)}
                      onFocus={() => setActiveNodeId(node.id)}
                      onClick={() => handleOpenById(node.id)}
                      className={`border px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-transparent sc-ink-muted hover:border-[var(--rule-strong)] hover:sc-ink'
                      }`}
                    >
                      {node.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 2: INTERACTIVE SPATIAL ROADMAP PREVIEW (REAL DATA) ─── */}
      <section id="explore-ecosystem" className="border-b sc-rule bg-[var(--bg-elevated)]">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 border-b sc-rule pb-6 lg:flex-row lg:items-end">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] sc-ink-muted">
                Interactive Preview · Real Syllabus Data
              </div>
              <h2 className="font-serif-display mt-2.5 text-3xl sc-ink sm:text-5xl">
                Walk the path before you commit.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {previewTracks.map((t) => {
                const active = t.id === activePreviewTrack?.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setPreviewTrackId(t.id);
                      setPreviewDayIdx(0);
                    }}
                    className={`relative pb-2 text-xs font-medium tracking-wide transition sm:text-sm ${
                      active ? 'sc-ink' : 'sc-ink-muted hover:sc-ink'
                    }`}
                  >
                    {t.title}
                    {active && (
                      <motion.span
                        layoutId="preview-track-underline"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {activePreviewTrack && activePreviewModule && (
            <div className="mt-10">
              {/* Connected spatial node rail */}
              <div className="overflow-x-auto pb-4">
                <div className="relative flex min-w-[660px] items-start justify-between gap-3 pt-4">
                  <div
                    className="pointer-events-none absolute left-6 right-6 top-[2.05rem] h-[1px] bg-[var(--rule-strong)]"
                    aria-hidden="true"
                  />
                  {previewModules.map((mod, idx) => {
                    const selected = idx === previewDayIdx;
                    const doneLook = idx < previewDayIdx;
                    return (
                      <button
                        key={`${activePreviewTrack.id}_${idx}`}
                        type="button"
                        onClick={() => setPreviewDayIdx(idx)}
                        className="group relative flex w-[13.5%] flex-col items-center text-center focus:outline-none"
                      >
                        <span
                          className={`relative z-10 flex h-9 w-9 items-center justify-center border font-mono-tech text-[11px] transition ${
                            selected
                              ? 'scale-110 border-[var(--accent)] bg-[var(--accent)] font-medium text-[var(--accent-ink)]'
                              : doneLook
                                ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--accent)]'
                                : 'border-[var(--rule-strong)] bg-[var(--surface)] sc-ink-muted group-hover:border-[var(--accent)] group-hover:sc-ink'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`mt-3 font-mono-tech text-[9px] uppercase tracking-[0.14em] ${
                            selected ? 'text-[var(--accent)]' : 'sc-ink-muted'
                          }`}
                        >
                          {KIND_LABELS[mod.kind]}
                        </span>
                        <span
                          className={`mt-1 line-clamp-2 text-[11px] leading-snug ${
                            selected ? 'font-medium sc-ink' : 'sc-ink-secondary'
                          }`}
                        >
                          {mod.subject}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detail Sheet for selected node */}
              <motion.div
                key={`${activePreviewTrack.id}-${previewDayIdx}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="sc-sheet mt-4 grid gap-8 p-6 sm:p-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                    Day {String(previewDayIdx + 1).padStart(2, '0')} ·{' '}
                    {KIND_LABELS[activePreviewModule.kind]} · {activePreviewModule.subject}
                  </div>
                  <h3 className="font-serif-display mt-2 text-2xl leading-tight sc-ink sm:text-4xl">
                    {activePreviewModule.topic}
                  </h3>
                  <ul className="mt-5 divide-y sc-rule border-t sc-rule">
                    {activePreviewModule.tasks.map((task, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 py-2.5 text-sm leading-relaxed sc-ink-secondary"
                      >
                        <span className="mt-0.5 font-mono-tech text-[10px] sc-ink-muted">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between gap-6 border-t sc-rule pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
                      Verified Study Links
                    </div>
                    <div className="mt-3 divide-y sc-rule border-y sc-rule">
                      {previewResources.map((r, i) => (
                        <a
                          key={`${r.url}_${i}`}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-3 py-2.5 text-xs font-medium sc-ink transition hover:text-[var(--accent)]"
                        >
                          <span className="truncate">{r.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-tech text-[11px] sc-ink-muted">
                      {activePreviewTrack.modules.length} total days · full workspace
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTrack(activePreviewTrack)}
                      className="sc-accent-btn inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-medium"
                    >
                      <span>Open {activePreviewTrack.title} Roadmap</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* ─── SECTION 3: EDITORIAL SYSTEM ARCHITECTURE ─── */}
      <section className="border-b sc-rule bg-[var(--bg)]">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid border sc-rule bg-[var(--surface)] md:grid-cols-3">
            {[
              {
                num: '01',
                icon: Compass,
                title: 'Editorial Clarity',
                body: 'One calm, unified academic design system across every screen—warm ivory paper, generous whitespace, serif typography, and forest-green guidance free of visual noise.',
              },
              {
                num: '02',
                icon: Target,
                title: 'Exam & Milestone Tracking',
                body: 'Visualize your roadmap as a connected milestone journey, daily list, board, or weekly sprint—complete with spaced revision days, focus timer, and visible delete controls.',
              },
              {
                num: '03',
                icon: Sparkles,
                title: 'Context-Aware AI Tutor',
                body: 'Generate custom plans via Groq or Gemini, and open the in-workspace AI Study Tutor for structured explanations and active-recall checks tied to your active day.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className={`flex flex-col justify-between p-7 sm:p-8 ${
                    idx > 0 ? 'border-t sc-rule md:border-l md:border-t-0' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
                      <span>{item.num}</span>
                      <Icon className="h-4 w-4 text-[var(--accent)]" />
                    </div>
                    <h3 className="font-serif-display mt-5 text-2xl sc-ink sm:text-[1.75rem]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed sc-ink-secondary">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: COMPLETE CURRICULUM INDEX ─── */}
      <section id="curriculum-index" className="border-b sc-rule bg-[var(--bg-elevated)]">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 border-b sc-rule pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] sc-ink-muted">
                Complete Directory · 31 Ready Paths
              </div>
              <h2 className="font-serif-display mt-2 text-3xl sc-ink sm:text-5xl">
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
                    className={`relative pb-2 text-sm transition ${
                      active ? 'font-medium sc-ink' : 'sc-ink-muted hover:sc-ink'
                    }`}
                  >
                    {t.label}{' '}
                    <span className="font-mono-tech text-[11px] opacity-70">{t.count}</span>
                    {active && (
                      <motion.span
                        layoutId="curriculum-tab-underline"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onOpenBuilder}
                className="pb-2 text-sm font-medium text-[var(--accent)] transition hover:underline"
              >
                + Custom
              </button>
            </div>
          </div>

          {tab === 'careers' && (
            <div className="grid border-x sc-rule bg-[var(--surface)] md:grid-cols-2">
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
                    <span className="inline-flex items-center gap-1 sc-ink transition group-hover:text-[var(--accent)]">
                      Open <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {tab === 'languages' && (
            <div className="grid border-x sc-rule bg-[var(--surface)] sm:grid-cols-2 lg:grid-cols-3">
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

          {tab === 'exams' && (
            <div className="divide-y sc-rule border-x border-b sc-rule bg-[var(--surface)]">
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

      {/* ─── FOOTER ─── */}
      <footer className="bg-[var(--bg)]">
        <div className="mx-auto grid max-w-[1360px] gap-8 px-5 py-14 text-xs sc-ink-muted sm:px-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2 font-serif-display text-2xl sc-ink">
              <BookOpen className="h-4 w-4 text-[var(--accent)]" />
              <span>StudyCraft AI</span>
            </div>
            <p className="mt-3 max-w-sm leading-relaxed">
              A warm, calm editorial learning studio crafted by Karthik Chinthakindi. Designed like
              a modern academic journal to help students focus and make measurable progress.
            </p>
          </div>
          <div className="md:col-span-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink">
              Curriculum &amp; Tools
            </div>
            <p className="mt-3 leading-relaxed">
              17 coding languages · 11 career roles · 3 exam sprints · Spatial milestone journey ·
              YouTube, HackerRank &amp; official docs · Focus timer · PDF/CSV/Markdown exports.
            </p>
          </div>
          <div className="md:col-span-3 md:text-right">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink">
              Local-First &amp; Honest AI
            </div>
            <p className="mt-3 leading-relaxed">
              No login required. Your plans persist locally. AI roadmap generation &amp; tutor chat
              connect to live Groq/Gemini APIs when configured.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
