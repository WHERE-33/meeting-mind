import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Save,
  KeyRound,
  CheckCircle2,
  Loader2,
  Trash2,
} from 'lucide-react';
import { api } from '../api/client';

export function SettingsView({
  settings,
  security,
  darkMode,
  onToggleDarkMode,
  onSettingsUpdated,
  notify,
}) {
  const [aiMode, setAiMode] = useState(settings?.aiMode || 'auto');
  const [llmBaseUrl, setLlmBaseUrl] = useState(settings?.llmBaseUrl || 'https://api.openai.com/v1');
  const [llmModel, setLlmModel] = useState(settings?.llmModel || 'gpt-4o-mini');
  const [workspaceName, setWorkspaceName] = useState(
    settings?.workspaceName || 'Product & Research Workspace'
  );
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (settings) {
      setAiMode(settings.aiMode || 'auto');
      setLlmBaseUrl(settings.llmBaseUrl || 'https://api.openai.com/v1');
      setLlmModel(settings.llmModel || 'gpt-4o-mini');
      setWorkspaceName(settings.workspaceName || 'Product & Research Workspace');
    }
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        aiMode,
        llmBaseUrl,
        llmModel,
        workspaceName,
        ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
      };
      const res = await api.updateSettings(payload);
      setApiKeyInput('');
      onSettingsUpdated(res);
      notify('Settings saved securely on server.', 'success');
    } catch (err) {
      notify(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    setSaving(true);
    try {
      const res = await api.updateSettings({ clearApiKey: true });
      onSettingsUpdated(res);
      notify('Stored API key removed from backend.', 'info');
    } catch (err) {
      notify(err.message || 'Failed to clear API key.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const res = await api.testConnection();
      notify(res.message || 'LLM API connection succeeded!', 'success');
    } catch (err) {
      notify(err.message || 'Connection test failed.', 'error');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Appearance & Workspace */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft space-y-5">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Appearance & Workspace
        </h3>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-lavender-50/70 dark:bg-slate-800/60 border border-indigo-100/70 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-amber-400 shadow-xs">
              {darkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {darkMode ? 'Dark Mode Enabled' : 'Light Mode Enabled'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between clean lavender-white and deep slate themes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
              darkMode ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
            role="switch"
            aria-checked={darkMode}
            aria-label="Toggle dark mode"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                darkMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
            Workspace Name
          </label>
          <input
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
          />
        </div>
      </div>

      {/* Secure Backend AI Settings */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-6 shadow-soft space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-indigo-500" />
              AI Summarization Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              API credentials are stored exclusively on the backend and never exposed to frontend
              code.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              security?.hasApiKey
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {security?.hasApiKey ? `Key Configured (${security.apiKeyMask})` : 'Demo Mode Ready'}
          </span>
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'auto',
              title: 'Auto (Recommended)',
              desc: 'Uses Live LLM when key is configured, else Demo Analyzer.',
            },
            {
              id: 'demo',
              title: 'Demo Mode',
              desc: 'Offline deterministic transcript analyzer without API calls.',
            },
            {
              id: 'live',
              title: 'Live LLM Only',
              desc: 'Requires a valid backend LLM API key.',
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAiMode(opt.id)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                aiMode === opt.id
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15 dark:border-indigo-400'
                  : 'border-slate-200 hover:border-indigo-200 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">{opt.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {opt.desc}
              </p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              OpenAI-Compatible Base URL
            </label>
            <input
              type="url"
              value={llmBaseUrl}
              onChange={(e) => setLlmBaseUrl(e.target.value)}
              placeholder="https://api.openai.com/v1"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Model ID
            </label>
            <input
              type="text"
              value={llmModel}
              onChange={(e) => setLlmModel(e.target.value)}
              placeholder="gpt-4o-mini"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
            />
          </div>
        </div>

        {/* API Key Input */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
            Backend LLM API Key (write-only)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                autoComplete="new-password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  security?.hasApiKey
                    ? `Current key: ${security.apiKeyMask} (enter new key to replace)`
                    : 'sk-... (stored strictly in server/data/secrets.json)'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
              />
            </div>

            {security?.hasApiKey && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                >
                  {testing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Test
                </button>
                {security.apiKeySource === 'settings' && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
          {security?.apiKeySource === 'env' && (
            <p className="mt-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              Loaded from server environment variable (`LLM_API_KEY` / `OPENAI_API_KEY`).
            </p>
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 transition-colors"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
