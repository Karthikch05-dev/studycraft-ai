import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Columns3, List, Search, Sparkles } from 'lucide-react';
import type { User } from 'firebase/auth';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { StatsStrip } from './components/StatsStrip';
import { DayCard } from './components/DayCard';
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
  StatusFilter,
  StudyPlan,
  ViewMode,
} from './types';
import { generateRoadmap, isDayDone, uid } from './utils/planner';

const STORAGE_KEY = 'studycraft_plans_v2';
const ACTIVE_KEY = 'studycraft_active_plan_v2';
const THEME_KEY = 'studycraft_theme_v2';

function loadInitialPlans(): StudyPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
    return list[0]?.id ?? null;
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Focus timer state
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerMode, setTimerMode] = useState<'25' | '50' | '5'>('25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Persist plans
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    if (activePlanId) localStorage.setItem(ACTIVE_KEY, activePlanId);
    else localStorage.removeItem(ACTIVE_KEY);
  }, [activePlanId]);

  // Optional Firebase auth
  useEffect(() => subscribeAuth(setUser), []);

  // Focus timer ticker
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
            showToast(`Logged ${addMins} focus minutes!`);
          } else {
            showToast('Break complete — ready for next session.');
          }
          return Number(timerMode) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePlanId, showToast, timerMode, timerRunning]);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) ?? plans[0] ?? null,
    [activePlanId, plans]
  );

  const updateActivePlan = useCallback(
    (updater: (plan: StudyPlan) => StudyPlan) => {
      if (!activePlan) return;
      setPlans((prev) => prev.map((p) => (p.id === activePlan.id ? updater(p) : p)));
    },
    [activePlan]
  );

  const handleGenerate = async (input: PlanInput) => {
    setGenerating(true);
    try {
      const idToken = await getIdTokenOrNull(user);
      const newPlan = await generateRoadmap(input, idToken);
      setPlans((prev) => [newPlan, ...prev]);
      setActivePlanId(newPlan.id);
      setBuilderOpen(false);
      setStatusFilter('all');
      setSubjectFilter('all');
      setSearchQuery('');
      showToast(
        newPlan.source === 'smart-local'
          ? `Created ${newPlan.duration}-day roadmap (Smart Planner)`
          : `Created ${newPlan.duration}-day roadmap (${newPlan.source.toUpperCase()} AI)`
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectTemplate = async (tpl: PlanTemplate) => {
    await handleGenerate(tpl.input);
  };

  const handleToggleTask = (dayId: string, taskId: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : d
      ),
    }));
  };

  const handleAddTask = (dayId: string, text: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      days: plan.days.map((d) =>
        d.id === dayId
          ? { ...d, tasks: [...d.tasks, { id: uid('task'), text, done: false }] }
          : d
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
      if (activePlanId === id) setActivePlanId(next[0]?.id ?? null);
      return next;
    });
    showToast('Plan deleted');
  };

  const handleFocusDay = (label: string) => {
    setTimerLabel(label);
    setTimerOpen(true);
    setTimerRunning(true);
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

  // Group days by week for Week view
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

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onNewPlan={() => setBuilderOpen(true)}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        timerOpen={timerOpen}
        timerRunning={timerRunning}
        timerLabel={formatTimer(secondsLeft)}
        onToggleTimer={() => setTimerOpen((o) => !o)}
        user={user}
        onSignIn={async () => {
          try {
            await signInGoogle();
            showToast('Signed in with Google');
          } catch {
            showToast('Sign-in cancelled or unavailable');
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
            setStatusFilter('all');
            setSubjectFilter('all');
          }}
          onDeletePlan={handleDeletePlan}
          onNewPlan={() => setBuilderOpen(true)}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="min-w-0 flex-1">
          {!activePlan ? (
            <EmptyWorkspace
              onOpenBuilder={() => setBuilderOpen(true)}
              onSelectTemplate={handleSelectTemplate}
            />
          ) : (
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
              {/* Plan header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs sc-ink-muted">
                    <span className="inline-flex items-center gap-1 rounded-full border sc-border px-2.5 py-0.5 font-mono-tech text-[10px]">
                      <Sparkles className="h-3 w-3 text-emerald-500" />
                      {activePlan.source === 'smart-local'
                        ? 'Smart Planner'
                        : `${activePlan.source.toUpperCase()} AI`}
                    </span>
                    <span>{activePlan.duration} days</span>
                    <span>·</span>
                    <span>{activePlan.dailyHours} hrs/day</span>
                    <span>·</span>
                    <span className="capitalize">{activePlan.level}</span>
                  </div>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight sc-ink sm:text-3xl">
                    {activePlan.exam}
                  </h1>
                  {activePlan.goal && (
                    <p className="mt-1 text-sm sc-ink-secondary">{activePlan.goal}</p>
                  )}
                </div>

                <div className="no-print flex items-center gap-2">
                  <ExportMenu plan={activePlan} />
                </div>
              </div>

              <StatsStrip plan={activePlan} />

              {/* Toolbar: filters, search & view switch */}
              <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'pending', label: 'Pending' },
                      { id: 'done', label: 'Done' },
                      { id: 'revision', label: 'Revision & Mock' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                        statusFilter === f.id
                          ? 'border-[var(--ink)] bg-[var(--ink)] font-medium text-[var(--bg)]'
                          : 'sc-border sc-ink-secondary hover:sc-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}

                  {subjectOptions.length > 1 && (
                    <select
                      value={subjectFilter}
                      onChange={(e) => setSubjectFilter(e.target.value)}
                      aria-label="Filter by subject"
                      className="sc-surface-muted rounded-lg border sc-border px-2.5 py-1 text-xs sc-ink-secondary focus:outline-none"
                    >
                      <option value="all">All subjects</option>
                      {subjectOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-48 sm:flex-initial">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 sc-ink-muted" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search days…"
                      className="sc-surface-muted w-full rounded-lg border sc-border py-1.5 pl-8 pr-3 text-xs sc-ink placeholder:sc-ink-muted focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex rounded-lg border sc-border p-0.5">
                    {(
                      [
                        { id: 'list', icon: List, label: 'List view' },
                        { id: 'board', icon: Columns3, label: 'Grid view' },
                        { id: 'week', icon: CalendarDays, label: 'Week view' },
                      ] as const
                    ).map((v) => {
                      const Icon = v.icon;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setViewMode(v.id)}
                          aria-label={v.label}
                          title={v.label}
                          className={`rounded-md p-1.5 transition ${
                            viewMode === v.id
                              ? 'sc-surface-muted sc-ink'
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

              {/* Roadmap days */}
              {filteredDays.length === 0 ? (
                <div className="sc-card rounded-xl py-12 text-center text-sm sc-ink-muted">
                  No days match the current filters.
                </div>
              ) : viewMode === 'week' ? (
                <div className="space-y-8">
                  {weeks.map(([weekNum, wDays]) => (
                    <div key={weekNum}>
                      <div className="mb-3 font-mono-tech text-xs font-medium uppercase tracking-wider sc-ink-muted">
                        Week {weekNum}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {wDays.map((day) => (
                          <DayCard
                            key={day.id}
                            day={day}
                            startDate={activePlan.startDate}
                            compact
                            onToggleTask={handleToggleTask}
                            onAddTask={handleAddTask}
                            onDeleteTask={handleDeleteTask}
                            onUpdateNotes={handleUpdateNotes}
                            onFocusDay={handleFocusDay}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className={
                    viewMode === 'board'
                      ? 'grid gap-3 md:grid-cols-2'
                      : 'space-y-3'
                  }
                >
                  {filteredDays.map((day) => (
                    <DayCard
                      key={day.id}
                      day={day}
                      startDate={activePlan.startDate}
                      compact={viewMode === 'board'}
                      onToggleTask={handleToggleTask}
                      onAddTask={handleAddTask}
                      onDeleteTask={handleDeleteTask}
                      onUpdateNotes={handleUpdateNotes}
                      onFocusDay={handleFocusDay}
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
          className="no-print sc-card fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2 text-xs font-medium sc-ink shadow-xl"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
