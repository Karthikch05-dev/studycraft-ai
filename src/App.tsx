import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  Columns3,
  List,
  Route,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { StatsStrip } from './components/StatsStrip';
import { DayCard } from './components/DayCard';
import { RoadmapJourneyView } from './components/RoadmapJourneyView';
import { AiTutorDrawer } from './components/AiTutorDrawer';
import { PlanBuilder } from './components/PlanBuilder';
import { EmptyWorkspace } from './components/EmptyWorkspace';
import { ExportMenu } from './components/ExportMenu';
import { FocusTimer, formatTimer } from './components/FocusTimer';
import {
  getIdTokenOrNull,
  signInGoogle,
  signOutUser,
  subscribeAuth,
} from './lib/firebase';
import type {
  PlanInput,
  PlanTemplate,
  RoadmapTrack,
  StatusFilter,
  StudyDay,
  StudyPlan,
  ViewMode,
} from './types';
import {
  generateRoadmap,
  hydratePlanResources,
  isDayDone,
  trackToPlan,
  uid,
} from './utils/planner';

const STORAGE_KEY = 'studycraft_plans_v3';
const LEGACY_STORAGE_KEY = 'studycraft_plans_v2';
const ACTIVE_KEY = 'studycraft_active_plan_v4';
const THEME_KEY = 'studycraft_theme_v4';

function loadInitialPlans(): StudyPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(hydratePlanResources);
  } catch {
    return [];
  }
}

export default function App() {
  const [plans, setPlans] = useState<StudyPlan[]>(loadInitialPlans);
  const [activePlanId, setActivePlanId] = useState<string | null>(() => {
    const saved = localStorage.getItem(ACTIVE_KEY);
    const list = loadInitialPlans();
    if (saved && list.some((p) => p.id === saved)) return saved;
    return null;
  });
  // Study workspace defaults to warm Archival Paper Light mode
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('journey');
  const [selectedJourneyDayId, setSelectedJourneyDayId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDeletePlan, setConfirmDeletePlan] = useState(false);

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorDay, setTutorDay] = useState<StudyDay | null>(null);

  const [timerOpen, setTimerOpen] = useState(false);
  const [timerMode, setTimerMode] = useState<'25' | '50' | '5'>('25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const activePlan = useMemo(
    () => (activePlanId ? plans.find((p) => p.id === activePlanId) ?? null : null),
    [activePlanId, plans]
  );

  // Sync theme-color meta, body backdrop + localStorage preference
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    const bg = !activePlan ? '#0e0e10' : theme === 'dark' ? '#171513' : '#f6f3ed';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    if (meta) meta.setAttribute('content', bg);
  }, [activePlan, theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    if (activePlanId) localStorage.setItem(ACTIVE_KEY, activePlanId);
    else localStorage.removeItem(ACTIVE_KEY);
  }, [activePlanId]);

  useEffect(() => subscribeAuth(setUser), []);

  useEffect(() => {
    let mounted = true;
    getIdTokenOrNull(user).then((tok) => {
      if (mounted) setIdToken(tok);
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (timerMode !== '5' && activePlanId) {
            const addMins = Number(timerMode);
            setPlans((curr) =>
              curr.map((p) =>
                p.id === activePlanId
                  ? { ...p, focusMinutesLogged: p.focusMinutesLogged + addMins }
                  : p
              )
            );
            showToast(`Logged ${addMins} focus minutes`);
          } else {
            showToast('Break complete');
          }
          return Number(timerMode) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePlanId, showToast, timerMode, timerRunning]);

  const updateActivePlan = useCallback(
    (updater: (plan: StudyPlan) => StudyPlan) => {
      if (!activePlan) return;
      setPlans((prev) => prev.map((p) => (p.id === activePlan.id ? updater(p) : p)));
    },
    [activePlan]
  );

  const activateNewPlan = (newPlan: StudyPlan, label: string) => {
    setPlans((prev) => [newPlan, ...prev]);
    setActivePlanId(newPlan.id);
    setSelectedJourneyDayId(newPlan.days[0]?.id ?? null);
    setConfirmDeletePlan(false);
    setStatusFilter('all');
    setSubjectFilter('all');
    setSearchQuery('');
    setTutorDay(newPlan.days[0] ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(label);
  };

  const handleGenerate = async (input: PlanInput) => {
    setGenerating(true);
    try {
      const token = await getIdTokenOrNull(user);
      const newPlan = await generateRoadmap(input, token);
      setBuilderOpen(false);
      activateNewPlan(newPlan, `Opened ${newPlan.exam} (${newPlan.duration} days)`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectTrack = (track: RoadmapTrack) => {
    const existing = plans.find(
      (p) => p.exam.toLowerCase() === track.title.toLowerCase() && p.source === 'curated'
    );
    if (existing) {
      setActivePlanId(existing.id);
      setSelectedJourneyDayId(existing.days.find((d) => !isDayDone(d))?.id ?? existing.days[0]?.id ?? null);
      setConfirmDeletePlan(false);
      setStatusFilter('all');
      setSubjectFilter('all');
      setTutorDay(existing.days.find((d) => !isDayDone(d)) ?? existing.days[0] ?? null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Resumed ${existing.exam}`);
      return;
    }
    const plan = trackToPlan(track);
    activateNewPlan(plan, `Loaded ${track.title} roadmap`);
  };

  const handleQuickSearchGenerate = async (query: string) => {
    await handleGenerate({
      exam: query,
      subjects: [],
      hours: 3,
      duration: 10,
      level: 'intermediate',
      includeRevision: true,
    });
  };

  const handleSelectTemplate = async (tpl: PlanTemplate) => {
    await handleGenerate(tpl.input);
  };

  const handleToggleTask = (dayId: string, taskId: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) =>
        d.id === dayId
          ? { ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
          : d
      ),
    }));
  };

  const handleAddTask = (dayId: string, text: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) =>
        d.id === dayId ? { ...d, tasks: [...d.tasks, { id: uid('task'), text, done: false }] } : d
      ),
    }));
  };

  const handleDeleteTask = (dayId: string, taskId: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) =>
        d.id === dayId ? { ...d, tasks: d.tasks.filter((t) => t.id !== taskId) } : d
      ),
    }));
    showToast('Task removed');
  };

  const handleDeleteDay = (dayId: string) => {
    updateActivePlan((plan) => {
      const nextDays = plan.days
        .filter((d) => d.id !== dayId)
        .map((d, idx) => ({ ...d, day: idx + 1 }));
      return { ...plan, duration: nextDays.length, days: nextDays };
    });
    if (selectedJourneyDayId === dayId) setSelectedJourneyDayId(null);
    showToast('Day removed');
  };

  const handleClearCompletedTasks = () => {
    updateActivePlan((plan) => {
      const nextDays = plan.days
        .map((d) => ({ ...d, tasks: d.tasks.filter((t) => !t.done) }))
        .filter((d) => d.tasks.length > 0)
        .map((d, idx) => ({ ...d, day: idx + 1 }));
      return { ...plan, duration: nextDays.length, days: nextDays };
    });
    showToast('Cleared completed items');
  };

  const handleClearCompletedPlans = () => {
    setPlans((prev) => {
      const next = prev.filter((p) => {
        const total = p.days.reduce((s, d) => s + d.tasks.length, 0);
        const done = p.days.reduce((s, d) => s + d.tasks.filter((t) => t.done).length, 0);
        return !(total > 0 && done === total);
      });
      if (activePlanId && !next.some((p) => p.id === activePlanId)) setActivePlanId(null);
      return next;
    });
    showToast('Cleared completed plans');
  };

  const handleUpdateNotes = (dayId: string, notes: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) => (d.id === dayId ? { ...d, notes } : d)),
    }));
  };

  const handleDeletePlan = (id: string) => {
    setPlans((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activePlanId === id) setActivePlanId(null);
      return next;
    });
    setConfirmDeletePlan(false);
    setTutorOpen(false);
    showToast('Roadmap deleted');
  };

  const handleFocusDay = (label: string) => {
    setTimerLabel(label);
    setTimerOpen(true);
    setTimerRunning(true);
  };

  const handleAskAiDay = (day: StudyDay) => {
    setTutorDay(day);
    setTutorOpen(true);
  };

  const handleJumpToDay = (day: StudyDay) => {
    setSelectedJourneyDayId(day.id);
    setViewMode('journey');
    setStatusFilter('all');
    setSubjectFilter('all');
  };

  const filteredDays = useMemo(() => {
    if (!activePlan) return [];
    const q = searchQuery.trim().toLowerCase();
    return activePlan.days.filter((d) => {
      if (statusFilter === 'pending' && isDayDone(d)) return false;
      if (statusFilter === 'done' && !isDayDone(d)) return false;
      if (statusFilter === 'revision' && d.kind !== 'revision' && d.kind !== 'mock') return false;
      if (subjectFilter !== 'all' && d.subject !== subjectFilter) return false;
      if (q) {
        const hay = `${d.topic} ${d.subject} ${d.tasks.map((t) => t.text).join(' ')} ${d.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activePlan, searchQuery, statusFilter, subjectFilter]);

  const subjectOptions = useMemo(() => {
    if (!activePlan) return [];
    return Array.from(new Set(activePlan.days.map((d) => d.subject)));
  }, [activePlan]);

  const weeks = useMemo(() => {
    const map = new Map<number, typeof filteredDays>();
    filteredDays.forEach((d) => {
      const w = Math.floor((d.day - 1) / 7) + 1;
      const arr = map.get(w) ?? [];
      arr.push(d);
      map.set(w, arr);
    });
    return Array.from(map.entries());
  }, [filteredDays]);

  const envClass = activePlan
    ? theme === 'dark'
      ? 'env-workspace dark'
      : 'env-workspace'
    : 'env-immersive';

  return (
    <MotionConfig reducedMotion="user">
      <div className={`sc-env min-h-dvh ${envClass}`}>
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onNewPlan={() => setBuilderOpen(true)}
          onExploreHub={() => {
            setActivePlanId(null);
            setTutorOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          savedCount={plans.length}
          timerOpen={timerOpen}
          timerRunning={timerRunning}
          timerLabel={formatTimer(secondsLeft)}
          onToggleTimer={() => setTimerOpen((o) => !o)}
          onOpenTutor={() => {
            setTutorDay(
              activePlan?.days.find((d) => d.id === selectedJourneyDayId) ??
                activePlan?.days.find((d) => !isDayDone(d)) ??
                activePlan?.days[0] ??
                null
            );
            setTutorOpen(true);
          }}
          user={user}
          hasActivePlan={Boolean(activePlan)}
          onSignIn={async () => {
            try {
              await signInGoogle();
              showToast('Signed in with Google');
            } catch {
              showToast('Sign-in cancelled');
            }
          }}
          onSignOut={async () => {
            await signOutUser();
            showToast('Signed out');
          }}
        />

        <div className="mx-auto flex max-w-[1440px]">
          <Sidebar
            open={sidebarOpen}
            plans={plans}
            activePlanId={activePlan?.id ?? null}
            onSelectPlan={(id) => {
              setActivePlanId(id);
              const target = plans.find((p) => p.id === id);
              setSelectedJourneyDayId(
                target?.days.find((d) => !isDayDone(d))?.id ?? target?.days[0]?.id ?? null
              );
              setConfirmDeletePlan(false);
              setStatusFilter('all');
              setSubjectFilter('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeletePlan={handleDeletePlan}
            onClearCompletedPlans={handleClearCompletedPlans}
            onNewPlan={() => setBuilderOpen(true)}
            onClose={() => setSidebarOpen(false)}
          />

          <main className="min-w-0 flex-1">
            {!activePlan ? (
              <EmptyWorkspace
                onOpenBuilder={() => setBuilderOpen(true)}
                onSelectTemplate={handleSelectTemplate}
                onSelectTrack={handleSelectTrack}
                onQuickSearchGenerate={handleQuickSearchGenerate}
              />
            ) : (
              <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
                {/* Breadcrumb */}
                <button
                  type="button"
                  onClick={() => {
                    setActivePlanId(null);
                    setTutorOpen(false);
                  }}
                  className="no-print inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] sc-ink-muted transition hover:text-[var(--accent)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Observatory</span>
                </button>

                {/* Syllabus header */}
                <div className="flex flex-wrap items-end justify-between gap-4 border-b sc-rule pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] sc-ink-muted">
                      <span className="text-[var(--accent)]">
                        {activePlan.source === 'curated'
                          ? 'Curated Syllabus'
                          : activePlan.source === 'smart-local'
                            ? 'Generated Plan'
                            : `${activePlan.source.toUpperCase()} AI`}
                      </span>
                      <span>·</span>
                      <span>{activePlan.duration} days</span>
                      <span>·</span>
                      <span>{activePlan.dailyHours} hrs/day</span>
                      <span>·</span>
                      <span>{activePlan.level}</span>
                    </div>
                    <h1 className="font-serif-display mt-2 text-4xl leading-none sc-ink sm:text-5xl">
                      {activePlan.exam}
                    </h1>
                    {activePlan.goal && (
                      <p className="mt-2.5 max-w-2xl text-sm sc-ink-secondary">{activePlan.goal}</p>
                    )}
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTutorDay(
                          activePlan.days.find((d) => d.id === selectedJourneyDayId) ??
                            activePlan.days.find((d) => !isDayDone(d)) ??
                            activePlan.days[0] ??
                            null
                        );
                        setTutorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] transition hover:border-[var(--accent)]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Ask AI Tutor</span>
                    </button>

                    <ExportMenu plan={activePlan} />

                    {confirmDeletePlan ? (
                      <div className="flex items-center gap-1.5 border border-[var(--danger)]/50 bg-[var(--danger-soft)] px-2.5 py-1">
                        <span className="text-xs text-[var(--danger)]">Delete?</span>
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(activePlan.id)}
                          className="rounded-sm bg-[var(--danger)] px-2 py-0.5 text-[11px] font-medium text-white"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePlan(false)}
                          className="px-1.5 py-0.5 text-[11px] sc-ink-secondary hover:sc-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePlan(true)}
                        className="inline-flex items-center gap-1.5 rounded-sm border sc-rule px-3 py-1.5 text-xs font-medium sc-ink-secondary transition hover:border-[var(--danger)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>

                <StatsStrip
                  plan={activePlan}
                  onJumpToDay={handleJumpToDay}
                  onFocusDay={handleFocusDay}
                />

                {/* Toolbar */}
                <div className="no-print flex flex-col justify-between gap-4 border-b sc-rule pb-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-5">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'pending', label: 'Pending' },
                        { id: 'done', label: 'Done' },
                        { id: 'revision', label: 'Revision' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`border-b-2 pb-1 text-xs transition ${
                          statusFilter === f.id
                            ? 'border-[var(--accent)] font-medium sc-ink'
                            : 'border-transparent sc-ink-muted hover:sc-ink'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}

                    {subjectOptions.length > 1 && (
                      <select
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                        aria-label="Filter by topic"
                        className="border sc-rule bg-[var(--surface)] px-2.5 py-1 text-xs sc-ink-secondary focus:outline-none"
                      >
                        <option value="all">All topics</option>
                        {subjectOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activePlan.days.some((d) => d.tasks.some((t) => t.done)) && (
                      <button
                        type="button"
                        onClick={handleClearCompletedTasks}
                        className="inline-flex items-center gap-1 rounded-sm border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--danger)] transition hover:opacity-90"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear done</span>
                      </button>
                    )}

                    <div className="relative flex-1 sm:w-44 sm:flex-initial">
                      <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 sc-ink-muted" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter days…"
                        className="w-full rounded-sm border sc-rule bg-[var(--surface)] py-1.5 pl-8 pr-2.5 text-xs sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="flex border sc-rule">
                      {(
                        [
                          { id: 'journey', icon: Route, label: 'Journey path view' },
                          { id: 'list', icon: List, label: 'List view' },
                          { id: 'board', icon: Columns3, label: 'Grid view' },
                          { id: 'week', icon: CalendarDays, label: 'Week view' },
                        ] as const
                      ).map((v, i) => {
                        const Icon = v.icon;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setViewMode(v.id)}
                            aria-label={v.label}
                            title={v.label}
                            className={`p-1.5 transition ${i > 0 ? 'border-l sc-rule' : ''} ${
                              viewMode === v.id
                                ? 'bg-[var(--bg-subtle)] text-[var(--accent)]'
                                : 'sc-ink-muted hover:sc-ink'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Roadmap Views */}
                {filteredDays.length === 0 ? (
                  <div className="sc-sheet py-12 text-center text-sm sc-ink-muted">
                    No days match the current filters.
                  </div>
                ) : viewMode === 'journey' ? (
                  <RoadmapJourneyView
                    days={filteredDays}
                    startDate={activePlan.startDate}
                    selectedDayId={selectedJourneyDayId}
                    onSelectDay={setSelectedJourneyDayId}
                    onToggleTask={handleToggleTask}
                    onAddTask={handleAddTask}
                    onDeleteTask={handleDeleteTask}
                    onDeleteDay={handleDeleteDay}
                    onUpdateNotes={handleUpdateNotes}
                    onFocusDay={handleFocusDay}
                    onAskAiDay={handleAskAiDay}
                  />
                ) : viewMode === 'week' ? (
                  <div className="space-y-10">
                    {weeks.map(([weekNum, wDays]) => (
                      <div key={weekNum}>
                        <div className="mb-3 font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
                          Week {String(weekNum).padStart(2, '0')}
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          {wDays.map((day) => (
                            <DayCard
                              key={day.id}
                              day={day}
                              startDate={activePlan.startDate}
                              compact
                              onToggleTask={handleToggleTask}
                              onAddTask={handleAddTask}
                              onDeleteTask={handleDeleteTask}
                              onDeleteDay={handleDeleteDay}
                              onUpdateNotes={handleUpdateNotes}
                              onFocusDay={handleFocusDay}
                              onAskAiDay={handleAskAiDay}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={viewMode === 'board' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
                    {filteredDays.map((day) => (
                      <DayCard
                        key={day.id}
                        day={day}
                        startDate={activePlan.startDate}
                        compact={viewMode === 'board'}
                        onToggleTask={handleToggleTask}
                        onAddTask={handleAddTask}
                        onDeleteTask={handleDeleteTask}
                        onDeleteDay={handleDeleteDay}
                        onUpdateNotes={handleUpdateNotes}
                        onFocusDay={handleFocusDay}
                        onAskAiDay={handleAskAiDay}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        <PlanBuilder
          open={builderOpen}
          generating={generating}
          onClose={() => setBuilderOpen(false)}
          onGenerate={handleGenerate}
        />

        <AiTutorDrawer
          open={tutorOpen}
          plan={activePlan}
          focusDay={tutorDay}
          idToken={idToken}
          onClose={() => setTutorOpen(false)}
        />

        <FocusTimer
          open={timerOpen}
          running={timerRunning}
          secondsLeft={secondsLeft}
          mode={timerMode}
          activeLabel={timerLabel}
          onSelectMode={(m) => {
            setTimerRunning(false);
            setTimerMode(m);
            setSecondsLeft(Number(m) * 60);
          }}
          onToggleRun={() => setTimerRunning((r) => !r)}
          onReset={() => {
            setTimerRunning(false);
            setSecondsLeft(Number(timerMode) * 60);
          }}
          onClose={() => setTimerOpen(false)}
        />

        {toast && (
          <div
            className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border sc-rule bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] shadow-lg"
            role="status"
          >
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
