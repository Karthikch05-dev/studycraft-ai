import { LogIn, LogOut, Menu, Moon, Plus, Sun, Timer } from 'lucide-react';
import type { User } from 'firebase/auth';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNewPlan: () => void;
  onToggleSidebar: () => void;
  timerOpen: boolean;
  timerRunning: boolean;
  timerLabel: string;
  onToggleTimer: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  onNewPlan,
  onToggleSidebar,
  timerOpen,
  timerRunning,
  timerLabel,
  onToggleTimer,
  user,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b sc-border bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle saved plans sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border sc-border sc-ink-secondary transition hover:sc-ink"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--ink)] text-[11px] font-bold text-[var(--bg)]">
              SC
            </span>
            <span className="text-sm font-semibold tracking-tight sc-ink">
              StudyCraft
              <span className="ml-1 font-normal sc-ink-muted">AI</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-tech text-xs transition ${
              timerOpen || timerRunning
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : 'sc-border sc-ink-secondary hover:sc-ink'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{timerRunning ? timerLabel : 'Focus'}</span>
          </button>

          <button
            type="button"
            onClick={onNewPlan}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-xs font-medium text-[var(--bg)] transition hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New plan</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border sc-border sc-ink-secondary transition hover:sc-ink"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${user.email || user.displayName}`}
              className="hidden items-center gap-1.5 rounded-lg border sc-border px-2.5 py-1.5 text-xs sc-ink-secondary transition hover:sc-ink sm:inline-flex"
            >
              <span className="max-w-[90px] truncate">
                {(user.displayName || user.email || 'Account').split(' ')[0]}
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              title="Optional Google Sign-In"
              className="hidden items-center gap-1.5 rounded-lg border sc-border px-2.5 py-1.5 text-xs sc-ink-secondary transition hover:sc-ink sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
