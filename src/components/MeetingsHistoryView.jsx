import React, { useState, useMemo } from 'react';
import {
  Search,
  Calendar,
  Users,
  ListChecks,
  FileDown,
  Download,
  Copy,
  Trash2,
  Plus,
  FileText,
  ArrowUpRight,
  X,
} from 'lucide-react';
import {
  copyMeetingSummary,
  downloadPdfReport,
  downloadTextReport,
} from '../utils/exportReport';
import { api } from '../api/client';

export function MeetingsHistoryView({
  meetings,
  loading,
  onOpenMeeting,
  onNewMeeting,
  onMeetingDeleted,
  notify,
}) {
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return meetings.filter((m) => {
      if (modeFilter === 'live' && m.analysisMode !== 'live') return false;
      if (modeFilter === 'demo' && m.analysisMode === 'live') return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        (m.participants || []).some((p) => p.toLowerCase().includes(q)) ||
        (m.summary?.overview || '').toLowerCase().includes(q)
      );
    });
  }, [meetings, search, modeFilter]);

  const handleCopy = async (e, meeting) => {
    e.stopPropagation();
    try {
      await copyMeetingSummary(meeting);
      notify(`Copied summary for "${meeting.title}"`, 'success');
    } catch {
      notify('Failed to copy to clipboard.', 'error');
    }
  };

  const handlePdf = (e, meeting) => {
    e.stopPropagation();
    downloadPdfReport(meeting);
    notify(`Exported PDF for "${meeting.title}"`, 'success');
  };

  const handleTxt = (e, meeting) => {
    e.stopPropagation();
    downloadTextReport(meeting, 'txt');
    notify(`Exported TXT for "${meeting.title}"`, 'success');
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.deleteMeeting(id);
      setConfirmDeleteId(null);
      notify('Meeting deleted.', 'info');
      onMeetingDeleted(id);
    } catch (err) {
      notify(err.message || 'Failed to delete meeting.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-4 shadow-soft flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meetings by title or participant..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 justify-between sm:justify-end">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'live', label: 'Live AI' },
              { id: 'demo', label: 'Demo' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setModeFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  modeFilter === tab.id
                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={onNewMeeting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Meeting
          </button>
        </div>
      </div>

      {/* Loading / Empty / List */}
      {loading && !meetings.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-white dark:bg-slate-900" />
          ))}
        </div>
      ) : !filtered.length ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
          <FileText className="h-10 w-10 mx-auto text-slate-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {search || modeFilter !== 'all' ? 'No matching meetings found' : 'No saved meetings yet'}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {search || modeFilter !== 'all'
              ? 'Try adjusting your search query or filter.'
              : 'Analyze your first meeting transcript to build your searchable archive.'}
          </p>
          {!search && modeFilter === 'all' && (
            <button
              onClick={onNewMeeting}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Analyze Meeting
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((meeting) => (
            <div
              key={meeting.id}
              onClick={() => onOpenMeeting(meeting.id)}
              className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-card hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {meeting.analysisMode === 'live' ? 'Live AI' : 'Demo AI'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {meeting.date}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 transition-colors shrink-0" />
                </div>

                <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                  {meeting.title}
                </h3>

                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {meeting.summary?.overview}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {(meeting.participants || []).length
                      ? meeting.participants.slice(0, 3).join(', ') +
                        (meeting.participants.length > 3
                          ? ` +${meeting.participants.length - 3}`
                          : '')
                      : 'No participants listed'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <ListChecks className="h-3.5 w-3.5 text-indigo-500" />
                  {meeting.actionItemCount || 0} action item
                  {(meeting.actionItemCount || 0) === 1 ? '' : 's'}
                  {typeof meeting.completedCount === 'number' && meeting.actionItemCount > 0
                    ? ` (${meeting.completedCount} done)`
                    : ''}
                </span>

                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => handleCopy(e, meeting)}
                    title="Copy summary"
                    aria-label="Copy summary"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => handleTxt(e, meeting)}
                    title="Export as TXT"
                    aria-label="Export as TXT"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => handlePdf(e, meeting)}
                    title="Export as PDF"
                    aria-label="Export as PDF"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                  >
                    <FileDown className="h-4 w-4" />
                  </button>

                  {confirmDeleteId === meeting.id ? (
                    <div className="inline-flex items-center gap-1 ml-1">
                      <button
                        onClick={(e) => handleDelete(e, meeting.id)}
                        className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                      >
                        Delete
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-md px-1.5 py-1 text-[11px] text-slate-500 hover:text-slate-700"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(meeting.id);
                      }}
                      title="Delete meeting"
                      aria-label="Delete meeting"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
