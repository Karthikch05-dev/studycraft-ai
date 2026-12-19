import { Box, Compass, LogIn, LogOut, Menu, Moon, Plus, Sun, Timer } from 'lucide-react';
import type { User } from 'firebase/auth';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNewPlan: () => void;
  onExploreHub: () => void;
  onToggleSidebar: () => void;
  scene3D: boolean;
  onToggle3D: () => void;
  timerOpen: boolean;
  timerRunning: boolean;
  timerLabel: string;
  onToggleTimer: () => void;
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
  scene3D,
  onToggle3D,
  timerOpen,
  timerRunning,
  timerLabel,
  onToggleTimer,
  user,
  onSignIn,
  onSignOut,
  hasActivePlan,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b sc-border bg-[var(--bg)]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle saved plans sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border sc-border sc-ink-secondary transition hover:border-sky-400/50 hover:sc-ink"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onExploreHub}
            className="flex items-center gap-2 text-left"
          >
            <span className="sc-btn-primary flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold text-white">
              SC
            </span>
            <span className="text-sm font-semibold tracking-tight sc-ink">
              StudyCraft
              <span className="ml-1 font-medium text-amber-500">AI</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {hasActivePlan && (
            <button
              type="button"
              onClick={onExploreHub}
              className="hidden items-center gap-1.5 rounded-lg border sc-border px-2.5 py-1.5 text-xs font-medium sc-ink-secondary transition hover:border-sky-400/50 hover:sc-ink sm:inline-flex"
            >
              <Compass className="h-3.5 w-3.5 text-amber-500" />
              <span>Roadmaps</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggle3D}
            title={scene3D ? 'Pause 3D backdrop' : 'Enable 3D backdrop'}
            className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition sm:inline-flex ${
              scene3D
                ? 'border-amber-400/40 bg-amber-500/12 text-amber-600 dark:text-amber-300'
                : 'sc-border sc-ink-muted hover:sc-ink'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D</span>
          </button>

          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-tech text-xs transition ${
              timerOpen || timerRunning
                ? 'border-teal-400/45 bg-teal-500/12 text-teal-600 dark:text-teal-300'
                : 'sc-border sc-ink-secondary hover:sc-ink'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{timerRunning ? timerLabel : 'Focus'}</span>
          </button>

          <button
            type="button"
            onClick={onNewPlan}
            className="sc-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New plan</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border sc-border sc-ink-secondary transition hover:border-sky-400/50 hover:sc-ink"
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
