import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Users,
  Copy,
  Download,
  FileDown,
  Trash2,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ListChecks,
  UserCheck,
  UserX,
  Clock,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from 'lucide-react';
import {
  copyMeetingSummary,
  downloadPdfReport,
  downloadTextReport,
} from '../utils/exportReport';
import { api } from '../api/client';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  Medium:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  Low: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'In Progress': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  Completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
};

export function MeetingSummaryView({
  meeting,
  onBack,
  onMeetingUpdated,
  onMeetingDeleted,
  notify,
}) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  if (!meeting) return null;

  const actionItems = meeting.actionItems || [];
  const assignedItems = actionItems.filter((t) => Boolean(t.assignee));
  const unassignedItems = actionItems.filter((t) => !t.assignee);

  const handleCopy = async () => {
    try {
      await copyMeetingSummary(meeting);
      notify('Meeting summary copied to clipboard!', 'success');
    } catch {
      notify('Could not access clipboard.', 'error');
    }
  };

  const handleExportPdf = () => {
    try {
      downloadPdfReport(meeting);
      notify('PDF report downloaded!', 'success');
    } catch (err) {
      notify(err.message || 'Failed to export PDF.', 'error');
    }
  };

  const handleExportTxt = () => {
    downloadTextReport(meeting, 'txt');
    notify('Text report downloaded!', 'success');
  };

  const handleStatusChange = async (task, newStatus) => {
    setUpdatingTaskId(task.id);
    try {
      const res = await api.updateActionItem(task.id, { status: newStatus });
      const updatedTasks = actionItems.map((t) => (t.id === task.id ? res.actionItem : t));
      onMeetingUpdated({ ...meeting, actionItems: updatedTasks });
      notify(`Task marked as ${newStatus}`, 'success');
    } catch (err) {
      notify(err.message || 'Failed to update task status.', 'error');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleDeleteMeeting = async () => {
    try {
      await api.deleteMeeting(meeting.id);
      notify('Meeting deleted from history.', 'info');
      onMeetingDeleted(meeting.id);
    } catch (err) {
      notify(err.message || 'Failed to delete meeting.', 'error');
    }
  };

  const renderTaskRow = (task) => (
    <div
      key={task.id}
      className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="space-y-1.5 min-w-0 flex-1">
        <p
          className={`text-sm font-medium ${
            task.status === 'Completed'
              ? 'line-through text-slate-400 dark:text-slate-500'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {task.description}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {task.assignee ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 font-medium text-indigo-700 dark:text-indigo-300">
              <UserCheck className="h-3 w-3" />
              {task.assignee}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 dark:bg-slate-700 px-2.5 py-0.5 font-medium text-slate-600 dark:text-slate-300">
              <UserX className="h-3 w-3" />
              Unassigned
            </span>
          )}

          {task.deadline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 dark:bg-violet-500/15 px-2.5 py-0.5 font-medium text-violet-700 dark:text-violet-300">
              <Clock className="h-3 w-3" />
              {task.deadline}
            </span>
          )}

          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
            }`}
          >
            {task.priority}
          </span>
        </div>
      </div>

      <div className="shrink-0">
        <select
          aria-label={`Status for ${task.description}`}
          value={task.status}
          disabled={updatingTaskId === task.id}
          onChange={(e) => handleStatusChange(task, e.target.value)}
          className={`rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
            STATUS_STYLES[task.status] || STATUS_STYLES.Pending
          }`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors self-start"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Meetings
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Summary
          </button>
          <button
            onClick={handleExportTxt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export TXT
          </button>
          <button
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export PDF
          </button>
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-400 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/60 dark:border-rose-700 px-2.5 py-1.5">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">Confirm?</span>
              <button
                onClick={handleDeleteMeeting}
                className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Meeting Header Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3 w-3" />
            {meeting.analysisMode === 'live' ? 'Live LLM Analysis' : 'Demo Transcript Analyzer'}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {meeting.date}
          </span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {meeting.title}
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            <Users className="h-3.5 w-3.5" />
            Participants:
          </span>
          {(meeting.participants || []).length > 0 ? (
            meeting.participants.map((p) => (
              <span
                key={p}
                className="rounded-full bg-lavender-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {p}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">Not explicitly listed</span>
          )}
        </div>
      </div>

      {/* Meeting Summary */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="h-4.5 w-4.5 text-indigo-500" />
            Meeting Summary
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {meeting.summary?.overview}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2.5">
              Main Topics Discussed
            </h4>
            {(meeting.summary?.mainTopics || []).length > 0 ? (
              <ul className="space-y-2">
                {meeting.summary.mainTopics.map((topic, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">No distinct topics extracted.</p>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2.5">
              Important Points
            </h4>
            {(meeting.summary?.importantPoints || []).length > 0 ? (
              <ul className="space-y-2">
                {meeting.summary.importantPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-500 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">No additional points highlighted.</p>
            )}
          </div>
        </div>
      </div>

      {/* Decisions + Questions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Key Decisions */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3.5">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
            Key Decisions
          </h3>
          {(meeting.keyDecisions || []).length > 0 ? (
            <ul className="space-y-2.5">
              {meeting.keyDecisions.map((d, i) => (
                <li
                  key={i}
                  className="rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No explicit decisions were recorded in this transcript.
            </p>
          )}
        </div>

        {/* Important Questions */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3.5">
            <HelpCircle className="h-4.5 w-4.5 text-amber-500" />
            Important & Unresolved Questions
          </h3>
          {(meeting.importantQuestions || []).length > 0 ? (
            <ul className="space-y-2.5">
              {meeting.importantQuestions.map((q, i) => (
                <li
                  key={i}
                  className="rounded-xl bg-amber-50/60 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 flex items-start gap-2.5"
                >
                  <HelpCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No open questions or unresolved topics identified.
            </p>
          )}
        </div>
      </div>

      {/* Action Items: Assigned & Unassigned Separately */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assigned Tasks */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ListChecks className="h-4.5 w-4.5 text-indigo-500" />
              Assigned Action Items
            </h3>
            <span className="rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              {assignedItems.length}
            </span>
          </div>

          {assignedItems.length > 0 ? (
            <div className="space-y-2.5">{assignedItems.map(renderTaskRow)}</div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No tasks had an explicitly named owner in the transcript.
            </p>
          )}
        </div>

        {/* Unassigned Tasks */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <UserX className="h-4.5 w-4.5 text-slate-500" />
              Unassigned Tasks
            </h3>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {unassignedItems.length}
            </span>
          </div>

          {unassignedItems.length > 0 ? (
            <div className="space-y-2.5">{unassignedItems.map(renderTaskRow)}</div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Every extracted task from this meeting has an assigned owner.
            </p>
          )}
        </div>
      </div>

      {/* Collapsible Transcript Viewer */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 shadow-soft overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTranscript((v) => !v)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Source Transcript
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review the exact original text submitted for analysis
            </p>
          </div>
          {showTranscript ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showTranscript && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800">
            <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 max-h-96 overflow-y-auto">
              {meeting.transcript}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
