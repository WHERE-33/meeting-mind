import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api/client';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ToastContainer } from './components/Toast';
import { DashboardView } from './components/DashboardView';
import { MeetingInputView } from './components/MeetingInputView';
import { MeetingsHistoryView } from './components/MeetingsHistoryView';
import { MeetingSummaryView } from './components/MeetingSummaryView';
import { ActionItemsView } from './components/ActionItemsView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('meetingmind_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [dashboard, setDashboard] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [settingsData, setSettingsData] = useState({ settings: null, security: null });

  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('meetingmind_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('meetingmind_theme', 'light');
    }
  }, [darkMode]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, mtgRes, taskRes, setRes] = await Promise.all([
        api.getDashboard(),
        api.getMeetings(),
        api.getActionItems(),
        api.getSettings(),
      ]);
      setDashboard(dashRes);
      setMeetings(mtgRes.meetings || []);
      setActionItems(taskRes.actionItems || []);
      setSettingsData({ settings: setRes.settings, security: setRes.security });
    } catch (err) {
      notify(err.message || 'Could not reach MeetingMind backend.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleOpenMeeting = async (meetingId) => {
    try {
      const res = await api.getMeeting(meetingId);
      setSelectedMeeting(res.meeting);
      setActiveTab('meetings');
    } catch (err) {
      notify(err.message || 'Failed to load meeting.', 'error');
    }
  };

  const handleSelectTab = (tab) => {
    setSelectedMeeting(null);
    setActiveTab(tab);
  };

  const handleNewMeeting = () => {
    setSelectedMeeting(null);
    setActiveTab('new-meeting');
  };

  const handleMeetingAnalyzed = async (createdMeeting) => {
    setSelectedMeeting(createdMeeting);
    setActiveTab('meetings');
    await refreshAll();
  };

  const handleMeetingDeleted = async () => {
    setSelectedMeeting(null);
    setActiveTab('meetings');
    await refreshAll();
  };

  const handleMeetingUpdated = async (updated) => {
    setSelectedMeeting(updated);
    await refreshAll();
  };

  const hasApiKey = Boolean(settingsData.security?.hasApiKey);
  const aiMode = settingsData.settings?.aiMode || 'auto';
  const aiStatusLabel =
    aiMode === 'demo'
      ? 'Demo Mode'
      : hasApiKey
        ? 'Live AI Ready'
        : 'Demo Mode';

  return (
    <div className="min-h-screen flex bg-[#f6f7fc] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        activeTab={activeTab === 'new-meeting' ? 'meetings' : activeTab}
        onSelectTab={handleSelectTab}
        onNewMeeting={handleNewMeeting}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        aiStatusLabel={aiStatusLabel}
        hasApiKey={hasApiKey && aiMode !== 'demo'}
        workspaceName={settingsData.settings?.workspaceName}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewMeeting={handleNewMeeting}
          aiStatusLabel={aiStatusLabel}
          hasApiKey={hasApiKey && aiMode !== 'demo'}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              dashboard={dashboard}
              loading={loading}
              onOpenMeeting={handleOpenMeeting}
              onNewMeeting={handleNewMeeting}
              onNavigate={handleSelectTab}
            />
          )}

          {activeTab === 'new-meeting' && (
            <MeetingInputView
              onAnalyzed={handleMeetingAnalyzed}
              onCancel={() => handleSelectTab('dashboard')}
              notify={notify}
            />
          )}

          {activeTab === 'meetings' &&
            (selectedMeeting ? (
              <MeetingSummaryView
                meeting={selectedMeeting}
                onBack={() => setSelectedMeeting(null)}
                onMeetingUpdated={handleMeetingUpdated}
                onMeetingDeleted={handleMeetingDeleted}
                notify={notify}
              />
            ) : (
              <MeetingsHistoryView
                meetings={meetings}
                loading={loading}
                onOpenMeeting={handleOpenMeeting}
                onNewMeeting={handleNewMeeting}
                onMeetingDeleted={handleMeetingDeleted}
                notify={notify}
              />
            ))}

          {activeTab === 'action-items' && (
            <ActionItemsView
              actionItems={actionItems}
              loading={loading}
              onRefresh={refreshAll}
              onOpenMeeting={handleOpenMeeting}
              notify={notify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settingsData.settings}
              security={settingsData.security}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onSettingsUpdated={(res) => {
                setSettingsData({ settings: res.settings, security: res.security });
              }}
              notify={notify}
            />
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
