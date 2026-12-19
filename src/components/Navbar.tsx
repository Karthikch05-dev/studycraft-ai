import { LogIn, LogOut, Menu, Moon, Plus, Sparkles, Sun, Timer } from 'lucide-react';
import type { User } from 'firebase/auth';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNewPlan: () => void;
  onExploreHub: () => void;
  onToggleSidebar: () => void;
  savedCount: number;
  timerOpen: boolean;
  timerRunning: boolean;
  timerLabel: string;
  onToggleTimer: () => void;
  onOpenTutor?: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  hasActivePlan: boolean;
}

export function Navbar({
  theme,
  onToggleTheme,
  onNewPlan,
  onExploreHub,
  onToggleSidebar,
  savedCount,
  timerOpen,
  timerRunning,
  timerLabel,
  onToggleTimer,
  onOpenTutor,
  user,
  onSignIn,
  onSignOut,
  hasActivePlan,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b sc-rule bg-[var(--bg)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-5 sm:px-8">
        {/* Masthead wordmark */}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle saved plans"
            className="flex h-8 w-8 items-center justify-center rounded-sm border sc-rule sc-ink-secondary transition hover:border-[var(--ink)] hover:sc-ink"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onExploreHub}
            className="flex items-baseline gap-2.5 text-left"
          >
            <span className="font-serif-display text-2xl leading-none tracking-tight sc-ink">
              StudyCraft
            </span>
            <span className="hidden font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] sm:inline">
              {hasActivePlan ? 'Workspace' : 'AI Studio'}
            </span>
          </button>
        </div>

        {/* Clean editorial controls */}
        <nav className="flex items-center gap-1.5 sm:gap-3" aria-label="Workspace actions">
          {hasActivePlan ? (
            <button
              type="button"
              onClick={onExploreHub}
              className="hidden px-2 py-1 text-[13px] sc-ink-secondary transition hover:sc-ink md:inline"
            >
              Observatory
            </button>
          ) : (
            <a
              href="#curriculum-index"
              className="hidden px-2 py-1 text-[13px] sc-ink-secondary transition hover:sc-ink md:inline"
            >
              Curriculum
            </a>
          )}

          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden px-2 py-1 text-[13px] sc-ink-secondary transition hover:sc-ink md:inline"
          >
            Saved{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>

          {hasActivePlan && onOpenTutor && (
            <button
              type="button"
              onClick={onOpenTutor}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent)] transition hover:border-[var(--accent)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono-tech text-[11px] transition ${
              timerOpen || timerRunning
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'sc-rule sc-ink-secondary hover:border-[var(--ink)] hover:sc-ink'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{timerRunning ? timerLabel : 'Timer'}</span>
          </button>

          {/* Theme toggle applies inside the study workspace */}
          {hasActivePlan && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to paper light mode' : 'Switch to evening dark mode'
              }
              title={theme === 'dark' ? 'Paper mode' : 'Evening mode'}
              className="flex h-8 w-8 items-center justify-center rounded-sm border sc-rule sc-ink-secondary transition hover:border-[var(--ink)] hover:sc-ink"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${user.email || user.displayName}`}
              className="hidden items-center gap-1.5 px-2 py-1 text-xs sc-ink-secondary transition hover:sc-ink sm:inline-flex"
            >
              <span className="max-w-[84px] truncate">
                {(user.displayName || user.email || 'Account').split(' ')[0]}
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              title="Optional Google sign-in"
              className="hidden items-center gap-1.5 px-2 py-1 text-[13px] sc-ink-secondary transition hover:sc-ink sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewPlan}
            className="sc-accent-btn inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New roadmap</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
