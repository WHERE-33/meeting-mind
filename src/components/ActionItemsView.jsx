import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  Clock,
  CheckSquare,
  X,
  ExternalLink,
} from 'lucide-react';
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

export function ActionItemsView({
  actionItems,
  loading,
  onRefresh,
  onOpenMeeting,
  notify,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    description: '',
    assignee: '',
    deadline: '',
    priority: 'Medium',
    status: 'Pending',
  });
  const [saving, setSaving] = useState(false);

  const assignees = useMemo(() => {
    const names = new Set();
    actionItems.forEach((t) => {
      if (t.assignee) names.add(t.assignee);
    });
    return Array.from(names).sort();
  }, [actionItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return actionItems.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (assigneeFilter === 'Unassigned' && t.assignee) return false;
      if (
        assigneeFilter !== 'All' &&
        assigneeFilter !== 'Unassigned' &&
        t.assignee !== assigneeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.description.toLowerCase().includes(q) ||
        (t.assignee || '').toLowerCase().includes(q) ||
        (t.meetingTitle || '').toLowerCase().includes(q)
      );
    });
  }, [actionItems, search, statusFilter, priorityFilter, assigneeFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      description: '',
      assignee: '',
      deadline: '',
      priority: 'Medium',
      status: 'Pending',
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      description: item.description,
      assignee: item.assignee || '',
      deadline: item.deadline || '',
      priority: item.priority || 'Medium',
      status: item.status || 'Pending',
    });
    setModalOpen(true);
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!form.description.trim()) {
      notify('Task description is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingItem) {
        await api.updateActionItem(editingItem.id, form);
        notify('Action item updated.', 'success');
      } else {
        await api.createActionItem(form);
        notify('Action item added.', 'success');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      notify(err.message || 'Failed to save action item.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (item, newStatus) => {
    try {
      await api.updateActionItem(item.id, { status: newStatus });
      notify(`Task marked as ${newStatus}`, 'success');
      await onRefresh();
    } catch (err) {
      notify(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteActionItem(id);
      notify('Action item deleted.', 'info');
      await onRefresh();
    } catch (err) {
      notify(err.message || 'Failed to delete task.', 'error');
    }
  };

  const counts = useMemo(() => {
    return {
      total: actionItems.length,
      pending: actionItems.filter((t) => t.status === 'Pending').length,
      inProgress: actionItems.filter((t) => t.status === 'In Progress').length,
      completed: actionItems.filter((t) => t.status === 'Completed').length,
      unassigned: actionItems.filter((t) => !t.assignee).length,
    };
  }, [actionItems]);

  return (
    <div className="space-y-6">
      {/* Quick Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Tasks', value: counts.total, tone: 'text-slate-900 dark:text-white' },
          { label: 'Pending', value: counts.pending, tone: 'text-amber-600 dark:text-amber-400' },
          { label: 'In Progress', value: counts.inProgress, tone: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'Completed', value: counts.completed, tone: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Unassigned', value: counts.unassigned, tone: 'text-slate-600 dark:text-slate-300' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/70 dark:border-slate-800 px-4 py-3 shadow-soft"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <p className={`mt-1 text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters & Add Button */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-4 shadow-soft space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks, assignees, or meeting titles..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">Priority: All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label="Filter by assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">Owner: All</option>
              <option value="Unassigned">Unassigned Only</option>
              {assignees.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Task List */}
      {loading && !actionItems.length ? (
        <div className="h-64 rounded-2xl bg-white dark:bg-slate-900 animate-pulse" />
      ) : !filtered.length ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
          <CheckSquare className="h-10 w-10 mx-auto text-slate-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No action items match your filters
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Clear your filters or create a new task manually.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 shadow-soft overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-lavender-50/40 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-start gap-2.5">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        item.status === 'Completed'
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.assignee ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 font-medium text-indigo-700 dark:text-indigo-300">
                        <UserCheck className="h-3 w-3" />
                        {item.assignee}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-medium text-slate-600 dark:text-slate-400">
                        <UserX className="h-3 w-3" />
                        Unassigned
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 dark:bg-violet-500/15 px-2.5 py-0.5 font-medium text-violet-700 dark:text-violet-300">
                      <Clock className="h-3 w-3" />
                      {item.deadline || 'No deadline'}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium
                      }`}
                    >
                      {item.priority}
                    </span>

                    {item.meetingId ? (
                      <button
                        onClick={() => onOpenMeeting(item.meetingId)}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span className="truncate max-w-[220px]">{item.meetingTitle}</span>
                      </button>
                    ) : (
                      <span className="text-slate-400">Manual Task</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Change status for ${item.description}`}
                    value={item.status}
                    onChange={(e) => handleQuickStatus(item, e.target.value)}
                    className={`rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                      STATUS_STYLES[item.status] || STATUS_STYLES.Pending
                    }`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    onClick={() => openEditModal(item)}
                    title="Edit task"
                    aria-label="Edit task"
                    className="rounded-xl p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    title="Delete task"
                    aria-label="Delete task"
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit / Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? 'Edit Action Item' : 'New Action Item'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the actionable task..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Assigned Person
                  </label>
                  <input
                    type="text"
                    value={form.assignee}
                    onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                    placeholder="Leave empty for Unassigned"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Deadline
                  </label>
                  <input
                    type="text"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    placeholder="e.g., Friday 3pm or Dec 18"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
