import React from 'react';
import { Menu, Sun, Moon, Plus, Sparkles } from 'lucide-react';

const TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of meetings processed, tasks, and weekly momentum',
  },
  meetings: {
    title: 'My Meetings',
    subtitle: 'Search transcripts, reopen summaries, and export reports',
  },
  'new-meeting': {
    title: 'Analyze Meeting',
    subtitle: 'Paste a transcript or upload a file to extract insights and tasks',
  },
  'action-items': {
    title: 'Action Items',
    subtitle: 'Track responsibilities, owners, priorities, and deadlines',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Configure AI mode, backend provider preferences, and appearance',
  },
};

export function TopBar({
  activeTab,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onNewMeeting,
  aiStatusLabel,
  hasApiKey,
}) {
  const info = TITLES[activeTab] || TITLES.dashboard;

  return (
    <header className="sticky top-0 z-30 border-b border-indigo-100/70 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {info.title}
            </h1>
            <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
              {info.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
              hasApiKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {aiStatusLabel}
          </span>

          <button
            onClick={onToggleDarkMode}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {activeTab !== 'new-meeting' && (
            <button
              onClick={onNewMeeting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-500 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Meeting</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
