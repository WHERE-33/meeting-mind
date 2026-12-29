import React from 'react';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Settings,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'meetings', label: 'My Meetings', icon: FileText },
  { id: 'action-items', label: 'Action Items', icon: CheckSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  onNewMeeting,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  aiStatusLabel,
  hasApiKey,
  workspaceName,
}) {
  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white/95 dark:bg-slate-900/95 border-r border-indigo-100/80 dark:border-slate-800 backdrop-blur-xl">
      <div>
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          } h-16 border-b border-indigo-50 dark:border-slate-800/80`}
        >
          <button
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-lavender-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 transition-transform group-hover:scale-105">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            {!collapsed && (
              <div>
                <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  MeetingMind
                </span>
                <span className="block text-[11px] font-medium text-indigo-500 dark:text-indigo-400">
                  AI Meeting Assistant
                </span>
              </div>
            )}
          </button>

          {/* Desktop collapse button */}
          {!collapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="hidden lg:flex justify-center pt-3">
            <button
              onClick={onToggleCollapse}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary CTA */}
        <div className={`px-3 pt-4 pb-2 ${collapsed ? 'flex justify-center' : ''}`}>
          <button
            onClick={() => {
              onNewMeeting();
              onCloseMobile();
            }}
            title="New Meeting Transcript"
            className={`flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md shadow-indigo-500/20 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] transition-all ${
              collapsed ? 'h-10 w-10 p-0' : 'w-full px-4 py-2.5 text-sm'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Analyze Meeting</span>}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="mt-2 px-3 space-y-1" aria-label="Sidebar Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-2' : 'px-3.5'
                } py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-500/5 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {!collapsed && <span className="ml-3 truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer status card */}
      <div className="p-3 border-t border-indigo-50 dark:border-slate-800/80">
        {collapsed ? (
          <div
            title={`${workspaceName || 'Workspace'} • ${aiStatusLabel}`}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-lavender-50 dark:bg-slate-800"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                hasApiKey ? 'bg-emerald-500' : 'bg-indigo-500'
              }`}
            />
          </div>
        ) : (
          <div className="rounded-xl bg-gradient-to-br from-lavender-50 to-indigo-50/70 dark:from-slate-800/80 dark:to-slate-800/40 p-3.5 border border-indigo-100/70 dark:border-slate-700/60">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {workspaceName || 'Workspace'}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  hasApiKey
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasApiKey ? 'bg-emerald-500' : 'bg-indigo-500'
                  }`}
                />
                {aiStatusLabel}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {hasApiKey
                ? 'Backend LLM connected with strict JSON grounding.'
                : 'Demo analyzer active. Configure an API key in Settings anytime.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
