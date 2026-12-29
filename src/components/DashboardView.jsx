import React from 'react';
import {
  FileText,
  ListChecks,
  Clock,
  CheckCircle2,
  ArrowRight,
  Calendar,
  Users,
  Sparkles,
  Upload,
} from 'lucide-react';
import { WeeklyActivityChart } from './WeeklyActivityChart';

export function DashboardView({
  dashboard,
  loading,
  onOpenMeeting,
  onNewMeeting,
  onNavigate,
}) {
  const stats = dashboard?.stats || {
    totalMeetings: 0,
    totalActionItems: 0,
    pendingTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    unassignedTasks: 0,
  };

  const completionRate =
    stats.totalActionItems > 0
      ? Math.round((stats.completedTasks / stats.totalActionItems) * 100)
      : 0;

  const cards = [
    {
      label: 'Total Meetings Processed',
      value: stats.totalMeetings,
      sub: 'Saved in meeting history',
      icon: FileText,
      tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    },
    {
      label: 'Total Action Items',
      value: stats.totalActionItems,
      sub: `${stats.unassignedTasks} unassigned`,
      icon: ListChecks,
      tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    },
    {
      label: 'Pending Tasks',
      value: stats.pendingTasks,
      sub: `${stats.inProgressTasks || 0} in progress`,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    },
    {
      label: 'Completed Tasks',
      value: stats.completedTasks,
      sub: `${completionRate}% completion rate`,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
  ];

  if (loading && !dashboard) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-2xl bg-white dark:bg-slate-900" />
          <div className="h-72 rounded-2xl bg-white dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/70 dark:border-slate-800 p-5 shadow-soft hover:shadow-card transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Chart + Quick Analyze Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/70 dark:border-slate-800 p-6 shadow-soft">
          <WeeklyActivityChart data={dashboard?.weeklyActivity || []} />
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-lavender-600 to-violet-700 p-6 text-white shadow-lg shadow-indigo-500/20 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Instant Transcript Intelligence
            </div>
            <h3 className="mt-4 text-xl font-bold leading-snug">
              Turn raw meeting notes into structured clarity
            </h3>
            <p className="mt-2 text-sm text-indigo-100 leading-relaxed">
              Paste any transcript or upload `.txt`, `.md`, `.vtt`, or `.srt` files. MeetingMind
              extracts grounded summaries, decisions, assigned & unassigned tasks, and open
              questions.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              onClick={onNewMeeting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 transition-colors"
            >
              <Upload className="h-4 w-4" />
              Process New Transcript
            </button>
            <button
              onClick={() => onNavigate('action-items')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-colors"
            >
              View All Action Items
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Meeting History */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/70 dark:border-slate-800 p-6 shadow-soft">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Meeting History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any meeting to review its full AI summary, decisions, and tasks
            </p>
          </div>
          <button
            onClick={() => onNavigate('meetings')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {!dashboard?.recentMeetings?.length ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center">
            <FileText className="h-8 w-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No meetings processed yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Submit a transcript or try a demo sample to see insights here.
            </p>
            <button
              onClick={onNewMeeting}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Analyze First Meeting
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {dashboard.recentMeetings.map((meeting) => (
              <button
                key={meeting.id}
                onClick={() => onOpenMeeting(meeting.id)}
                className="w-full py-3.5 px-2 -mx-2 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-lavender-50/70 dark:hover:bg-slate-800/60 transition-colors group"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                      {meeting.title}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                      {meeting.analysisMode === 'live' ? 'Live AI' : 'Demo AI'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {meeting.summary?.overview}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {meeting.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {(meeting.participants || []).length || 0}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-300">
                    <ListChecks className="h-3.5 w-3.5 text-indigo-500" />
                    {meeting.actionItemCount || 0} tasks
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
