import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Upload,
  Calendar,
  Users,
  FileText,
  X,
  Plus,
  Wand2,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';

const PROCESSING_STEPS = [
  'Parsing transcript & speaker turns...',
  'Summarizing key topics and discussion points...',
  'Extracting explicit decisions & open questions...',
  'Mapping assigned and unassigned action items...',
];

export function MeetingInputView({ onAnalyzed, onCancel, notify }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [participantInput, setParticipantInput] = useState('');
  const [participants, setParticipants] = useState([]);
  const [transcript, setTranscript] = useState('');
  const [samples, setSamples] = useState([]);

  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [canFallbackDemo, setCanFallbackDemo] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    api
      .getDemoSamples()
      .then((res) => setSamples(res.samples || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!analyzing) {
      setStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % PROCESSING_STEPS.length);
    }, 1100);
    return () => clearInterval(timer);
  }, [analyzing]);

  const addParticipantsFromInput = (raw) => {
    const tokens = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!tokens.length) return;
    setParticipants((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()));
      const additions = tokens.filter((t) => !existingLower.has(t.toLowerCase()));
      return [...prev, ...additions];
    });
    setParticipantInput('');
  };

  const handleParticipantKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addParticipantsFromInput(participantInput);
    }
  };

  const removeParticipant = (name) => {
    setParticipants((prev) => prev.filter((p) => p !== name));
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const res = await api.uploadTranscriptFile(file);
      setTranscript(res.content);
      if (!title.trim() && res.filename) {
        const cleanName = res.filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
      notify(`Loaded transcript from "${res.filename}"`, 'success');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to read uploaded file.');
      notify(err.message || 'File upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const loadSample = (sample) => {
    setTitle(sample.title);
    setDate(sample.date);
    setParticipants(sample.participants || []);
    setTranscript(sample.transcript);
    setErrorMsg('');
    setCanFallbackDemo(false);
    notify(`Loaded sample: ${sample.label}`, 'info');
  };

  const handleSubmit = async (e, forceDemo = false) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setCanFallbackDemo(false);

    // Flush any pending typed participant
    let finalParticipants = [...participants];
    if (participantInput.trim()) {
      const extra = participantInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      finalParticipants = Array.from(new Set([...finalParticipants, ...extra]));
      setParticipants(finalParticipants);
      setParticipantInput('');
    }

    if (!transcript.trim()) {
      setErrorMsg('Please paste a meeting transcript or upload a supported text file before submitting.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await api.analyzeMeeting({
        title: title.trim(),
        date,
        participants: finalParticipants,
        transcript,
        forceDemo,
      });
      notify('Meeting processed and saved successfully!', 'success');
      onAnalyzed(res.meeting);
    } catch (err) {
      const msg = err.message || 'Failed to process transcript.';
      setErrorMsg(msg);
      setCanFallbackDemo(Boolean(err.data?.canFallbackToDemo));
      notify(msg, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Demo Samples Bar */}
      {samples.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-lavender-50 via-indigo-50/80 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-indigo-100 dark:border-slate-800 p-4 sm:p-5 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                <Wand2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Quick Demo Transcripts
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Load a realistic sample to test MeetingMind right away
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => loadSample(sample)}
                  disabled={analyzing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Form Card */}
      <form
        onSubmit={(e) => handleSubmit(e, false)}
        className="relative rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 p-5 sm:p-7 shadow-card space-y-6"
      >
        {/* Processing Overlay */}
        {analyzing && (
          <div className="absolute inset-0 z-20 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-indigo-400/30 animate-pulse-ring" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-7 w-7 animate-pulse" />
              </div>
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
              Analyzing Meeting Transcript
            </h3>
            <p className="mt-1.5 text-sm text-indigo-600 dark:text-indigo-400 font-medium">
              {PROCESSING_STEPS[stepIdx]}
            </p>
            <div className="mt-5 w-full max-w-xs space-y-2 text-left">
              {PROCESSING_STEPS.map((label, idx) => (
                <div key={label} className="flex items-center gap-2 text-xs">
                  {idx < stepIdx ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : idx === stepIdx ? (
                    <Loader2 className="h-4 w-4 text-indigo-500 animate-spin shrink-0" />
                  ) : (
                    <span className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                  )}
                  <span
                    className={
                      idx <= stepIdx
                        ? 'text-slate-800 dark:text-slate-200 font-medium'
                        : 'text-slate-400 dark:text-slate-500'
                    }
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="meeting-title"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Meeting Title
            </label>
            <input
              id="meeting-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q1 Product Roadmap & Mobile Launch Sync"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="meeting-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Meeting Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="meeting-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Participants */}
        <div>
          <label
            htmlFor="participant-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Participants
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Users className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="participant-input"
                type="text"
                value={participantInput}
                onChange={(e) => setParticipantInput(e.target.value)}
                onKeyDown={handleParticipantKeyDown}
                placeholder="Type a name and press Enter (or comma-separate multiple names)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() => addParticipantsFromInput(participantInput)}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-slate-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>

          {participants.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {participants.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-100 dark:border-indigo-500/30 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300"
                >
                  {p}
                  <button
                    type="button"
                    onClick={() => removeParticipant(p)}
                    className="text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-200"
                    aria-label={`Remove ${p}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* File Dropzone + Transcript Textarea */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="transcript-editor"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Meeting Transcript <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>{wordCount} words</span>
              {transcript && (
                <button
                  type="button"
                  onClick={() => setTranscript('')}
                  className="text-rose-500 hover:text-rose-600 font-medium"
                >
                  Clear text
                </button>
              )}
            </div>
          </div>

          {/* Drag & Drop File Bar */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer?.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className={`mb-3 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border-2 border-dashed px-4 py-3 transition-colors ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40'
                : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Upload className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>
                Drag & drop a transcript file, or browse (supports{' '}
                <code className="font-mono text-indigo-600 dark:text-indigo-400">
                  .txt, .md, .vtt, .srt, .csv
                </code>
                )
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.vtt,.srt,.csv,.log"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-700 transition-colors"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? 'Reading...' : 'Upload File'}
            </button>
          </div>

          <textarea
            id="transcript-editor"
            rows={12}
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={`Paste your meeting transcript here...\n\nExample:\nMaya Lin: We agreed to ship the PDF export in Friday's v1.4 release.\nCarlos Vega: I will implement the PDF exporter by Thursday afternoon.\nMaya Lin: Open question: do we need SOC 2 Type I documentation before the enterprise pilot?`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:focus:bg-slate-800 font-normal transition-all"
          />
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-800/60 dark:bg-rose-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-rose-800 dark:text-rose-200">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            {canFallbackDemo && (
              <button
                type="button"
                onClick={() => handleSubmit(null, true)}
                className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition-colors"
              >
                Analyze with Demo Mode
              </button>
            )}
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Strict grounding enabled: only participants, decisions, and deadlines found in the
            transcript are extracted.
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              Analyze Transcript
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
