import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  readDb,
  writeDb,
  writeSecrets,
  getEffectiveApiKey,
  maskApiKey,
} from './storage.js';
import { analyzeTranscriptDemo, analyzeTranscriptWithLLM } from './analyzer.js';
import { DEMO_SAMPLES } from './demoSamples.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '4mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

const ALLOWED_EXTENSIONS = new Set(['.txt', '.md', '.vtt', '.srt', '.csv', '.log']);

function buildWeeklyActivity(meetings, actionItems) {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayMeetings = meetings.filter((m) => m.date === iso);
    const meetingIds = new Set(dayMeetings.map((m) => m.id));
    const dayTasks = actionItems.filter((t) => t.meetingId && meetingIds.has(t.meetingId));

    days.push({
      date: iso,
      label,
      meetings: dayMeetings.length,
      actionItems: dayTasks.length,
    });
  }
  return days;
}

app.get('/api/health', (_req, res) => {
  const { apiKey, source } = getEffectiveApiKey();
  res.json({
    ok: true,
    hasApiKey: Boolean(apiKey),
    apiKeySource: source,
  });
});

app.get('/api/demo-samples', (_req, res) => {
  res.json({ samples: DEMO_SAMPLES });
});

app.get('/api/dashboard', (_req, res) => {
  const db = readDb();
  const meetings = [...db.meetings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const actionItems = db.actionItems;

  const pendingTasks = actionItems.filter((t) => t.status === 'Pending').length;
  const inProgressTasks = actionItems.filter((t) => t.status === 'In Progress').length;
  const completedTasks = actionItems.filter((t) => t.status === 'Completed').length;

  res.json({
    stats: {
      totalMeetings: meetings.length,
      totalActionItems: actionItems.length,
      pendingTasks: pendingTasks + inProgressTasks,
      strictPendingTasks: pendingTasks,
      inProgressTasks,
      completedTasks,
      unassignedTasks: actionItems.filter((t) => !t.assignee).length,
    },
    weeklyActivity: buildWeeklyActivity(meetings, actionItems),
    recentMeetings: meetings.slice(0, 5).map((m) => ({
      ...m,
      actionItemCount: actionItems.filter((t) => t.meetingId === m.id).length,
    })),
  });
});

app.post('/api/upload-transcript', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  const ext = path.extname(req.file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return res.status(400).json({
      error: `Unsupported file type "${ext || 'unknown'}". Supported types: .txt, .md, .vtt, .srt, .csv, .log`,
    });
  }
  const content = req.file.buffer.toString('utf-8').trim();
  if (!content) {
    return res.status(400).json({ error: 'The uploaded file is empty.' });
  }
  res.json({
    filename: req.file.originalname,
    content,
  });
});

app.get('/api/meetings', (req, res) => {
  const db = readDb();
  const search = String(req.query.search || '').trim().toLowerCase();
  let meetings = [...db.meetings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (search) {
    meetings = meetings.filter(
      (m) =>
        m.title.toLowerCase().includes(search) ||
        (m.participants || []).some((p) => p.toLowerCase().includes(search)) ||
        (m.summary?.overview || '').toLowerCase().includes(search)
    );
  }

  const enriched = meetings.map((m) => {
    const items = db.actionItems.filter((t) => t.meetingId === m.id);
    return {
      ...m,
      actionItems: items,
      actionItemCount: items.length,
      completedCount: items.filter((t) => t.status === 'Completed').length,
    };
  });

  res.json({ meetings: enriched });
});

app.get('/api/meetings/:id', (req, res) => {
  const db = readDb();
  const meeting = db.meetings.find((m) => m.id === req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found.' });
  }
  const actionItems = db.actionItems.filter((t) => t.meetingId === meeting.id);
  res.json({ meeting: { ...meeting, actionItems } });
});

app.post('/api/meetings/analyze', async (req, res) => {
  try {
    const {
      title,
      date,
      participants = [],
      transcript,
      forceDemo = false,
    } = req.body || {};

    const cleanTranscript = typeof transcript === 'string' ? transcript.trim() : '';
    if (!cleanTranscript) {
      return res.status(400).json({
        error: 'Meeting transcript cannot be empty. Paste a transcript or upload a supported text file.',
      });
    }
    if (cleanTranscript.length < 20) {
      return res.status(400).json({
        error: 'Transcript is too short to analyze. Please provide a full meeting excerpt (at least 20 characters).',
      });
    }

    const cleanTitle =
      typeof title === 'string' && title.trim()
        ? title.trim()
        : `Meeting Notes (${new Date().toISOString().slice(0, 10)})`;

    const cleanDate =
      typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())
        ? date.trim()
        : new Date().toISOString().slice(0, 10);

    const cleanParticipants = Array.isArray(participants)
      ? participants.map((p) => String(p).trim()).filter(Boolean)
      : String(participants || '')
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);

    const db = readDb();
    const { apiKey } = getEffectiveApiKey();
    const configuredMode = forceDemo ? 'demo' : db.settings?.aiMode || 'auto';

    let analysis;
    let analysisMode = 'demo';

    if (configuredMode === 'live') {
      if (!apiKey) {
        return res.status(400).json({
          error:
            'Live AI mode is selected, but no LLM API key is configured on the server. Add a key in Settings or switch to Demo / Auto mode.',
          canFallbackToDemo: true,
        });
      }
      analysis = await analyzeTranscriptWithLLM({
        transcript: cleanTranscript,
        title: cleanTitle,
        date: cleanDate,
        participants: cleanParticipants,
        apiKey,
        baseUrl: db.settings?.llmBaseUrl || 'https://api.openai.com/v1',
        model: db.settings?.llmModel || 'gpt-4o-mini',
      });
      analysisMode = 'live';
    } else if (configuredMode === 'auto' && apiKey) {
      try {
        analysis = await analyzeTranscriptWithLLM({
          transcript: cleanTranscript,
          title: cleanTitle,
          date: cleanDate,
          participants: cleanParticipants,
          apiKey,
          baseUrl: db.settings?.llmBaseUrl || 'https://api.openai.com/v1',
          model: db.settings?.llmModel || 'gpt-4o-mini',
        });
        analysisMode = 'live';
      } catch (llmErr) {
        console.warn('LLM call failed in auto mode, falling back to demo analyzer:', llmErr.message);
        analysis = analyzeTranscriptDemo({
          transcript: cleanTranscript,
          title: cleanTitle,
          participants: cleanParticipants,
        });
        analysisMode = 'demo-fallback';
      }
    } else {
      analysis = analyzeTranscriptDemo({
        transcript: cleanTranscript,
        title: cleanTitle,
        participants: cleanParticipants,
      });
      analysisMode = 'demo';
    }

    const meetingId = `mtg-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    const newMeeting = {
      id: meetingId,
      title: cleanTitle,
      date: cleanDate,
      participants: cleanParticipants,
      transcript: cleanTranscript,
      analysisMode,
      summary: analysis.summary,
      keyDecisions: analysis.keyDecisions,
      importantQuestions: analysis.importantQuestions,
      createdAt: now,
    };

    const createdTasks = (analysis.actionItems || []).map((item) => ({
      id: `task-${crypto.randomUUID().slice(0, 8)}`,
      meetingId,
      meetingTitle: cleanTitle,
      description: item.description,
      assignee: item.assignee || null,
      deadline: item.deadline || null,
      priority: item.priority || 'Medium',
      status: 'Pending',
      createdAt: now,
    }));

    db.meetings.unshift(newMeeting);
    db.actionItems.unshift(...createdTasks);
    writeDb(db);

    res.status(201).json({
      meeting: {
        ...newMeeting,
        actionItems: createdTasks,
      },
      analysisMode,
    });
  } catch (err) {
    console.error('Analyze meeting error:', err);
    res.status(502).json({
      error: err.message || 'Failed to analyze meeting transcript.',
      canFallbackToDemo: true,
    });
  }
});

app.delete('/api/meetings/:id', (req, res) => {
  const db = readDb();
  const exists = db.meetings.some((m) => m.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ error: 'Meeting not found.' });
  }
  db.meetings = db.meetings.filter((m) => m.id !== req.params.id);
  db.actionItems = db.actionItems.filter((t) => t.meetingId !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

app.get('/api/action-items', (req, res) => {
  const db = readDb();
  const { status, priority, search, assignee } = req.query;
  let items = [...db.actionItems].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (status && status !== 'All') {
    items = items.filter((t) => t.status === status);
  }
  if (priority && priority !== 'All') {
    items = items.filter((t) => t.priority === priority);
  }
  if (assignee === 'Unassigned') {
    items = items.filter((t) => !t.assignee);
  } else if (assignee && assignee !== 'All') {
    items = items.filter((t) => (t.assignee || '').toLowerCase() === String(assignee).toLowerCase());
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    items = items.filter(
      (t) =>
        t.description.toLowerCase().includes(q) ||
        (t.assignee || '').toLowerCase().includes(q) ||
        (t.meetingTitle || '').toLowerCase().includes(q)
    );
  }

  res.json({ actionItems: items });
});

app.post('/api/action-items', (req, res) => {
  const { description, assignee, deadline, priority, status, meetingId } = req.body || {};
  if (!description || !String(description).trim()) {
    return res.status(400).json({ error: 'Task description is required.' });
  }
  const db = readDb();
  const linkedMeeting = meetingId ? db.meetings.find((m) => m.id === meetingId) : null;

  const newItem = {
    id: `task-${crypto.randomUUID().slice(0, 8)}`,
    meetingId: linkedMeeting ? linkedMeeting.id : null,
    meetingTitle: linkedMeeting ? linkedMeeting.title : 'Manual Task',
    description: String(description).trim(),
    assignee: assignee && String(assignee).trim() ? String(assignee).trim() : null,
    deadline: deadline && String(deadline).trim() ? String(deadline).trim() : null,
    priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
    status: ['Pending', 'In Progress', 'Completed'].includes(status) ? status : 'Pending',
    createdAt: new Date().toISOString(),
  };

  db.actionItems.unshift(newItem);
  writeDb(db);
  res.status(201).json({ actionItem: newItem });
});

app.patch('/api/action-items/:id', (req, res) => {
  const db = readDb();
  const idx = db.actionItems.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Action item not found.' });
  }

  const current = db.actionItems[idx];
  const { description, assignee, deadline, priority, status } = req.body || {};

  if (description !== undefined && !String(description).trim()) {
    return res.status(400).json({ error: 'Task description cannot be empty.' });
  }

  const updated = {
    ...current,
    ...(description !== undefined ? { description: String(description).trim() } : {}),
    ...(assignee !== undefined
      ? { assignee: assignee && String(assignee).trim() ? String(assignee).trim() : null }
      : {}),
    ...(deadline !== undefined
      ? { deadline: deadline && String(deadline).trim() ? String(deadline).trim() : null }
      : {}),
    ...(priority !== undefined && ['High', 'Medium', 'Low'].includes(priority) ? { priority } : {}),
    ...(status !== undefined && ['Pending', 'In Progress', 'Completed'].includes(status)
      ? { status }
      : {}),
  };

  db.actionItems[idx] = updated;
  writeDb(db);
  res.json({ actionItem: updated });
});

app.delete('/api/action-items/:id', (req, res) => {
  const db = readDb();
  const exists = db.actionItems.some((t) => t.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ error: 'Action item not found.' });
  }
  db.actionItems = db.actionItems.filter((t) => t.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

app.get('/api/settings', (_req, res) => {
  const db = readDb();
  const { apiKey, source } = getEffectiveApiKey();
  res.json({
    settings: db.settings,
    security: {
      hasApiKey: Boolean(apiKey),
      apiKeyMask: maskApiKey(apiKey),
      apiKeySource: source,
    },
  });
});

app.put('/api/settings', (req, res) => {
  const db = readDb();
  const { aiMode, llmBaseUrl, llmModel, defaultExportFormat, workspaceName, apiKey, clearApiKey } =
    req.body || {};

  db.settings = {
    ...db.settings,
    ...(aiMode && ['auto', 'demo', 'live'].includes(aiMode) ? { aiMode } : {}),
    ...(llmBaseUrl !== undefined && String(llmBaseUrl).trim()
      ? { llmBaseUrl: String(llmBaseUrl).trim() }
      : {}),
    ...(llmModel !== undefined && String(llmModel).trim()
      ? { llmModel: String(llmModel).trim() }
      : {}),
    ...(defaultExportFormat && ['pdf', 'txt', 'md'].includes(defaultExportFormat)
      ? { defaultExportFormat }
      : {}),
    ...(workspaceName !== undefined && String(workspaceName).trim()
      ? { workspaceName: String(workspaceName).trim() }
      : {}),
  };

  writeDb(db);

  if (clearApiKey) {
    writeSecrets({ apiKey: '' });
  } else if (typeof apiKey === 'string' && apiKey.trim()) {
    writeSecrets({ apiKey: apiKey.trim() });
  }

  const effective = getEffectiveApiKey();
  res.json({
    settings: db.settings,
    security: {
      hasApiKey: Boolean(effective.apiKey),
      apiKeyMask: maskApiKey(effective.apiKey),
      apiKeySource: effective.source,
    },
  });
});

app.post('/api/settings/test-connection', async (_req, res) => {
  const db = readDb();
  const { apiKey } = getEffectiveApiKey();
  if (!apiKey) {
    return res.status(400).json({
      ok: false,
      error: 'No API key is currently configured on the server.',
    });
  }
  try {
    const baseUrl = (db.settings?.llmBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const response = await fetch(`${baseUrl}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return res.status(502).json({
        ok: false,
        error: `Provider responded with HTTP ${response.status}: ${text.slice(0, 180)}`,
      });
    }
    res.json({ ok: true, message: 'Successfully authenticated with LLM provider.' });
  } catch (err) {
    res.status(502).json({ ok: false, error: err.message || 'Connection test failed.' });
  }
});

// Serve built frontend in production
const distDir = path.join(__dirname, '..', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`MeetingMind API running on http://localhost:${PORT}`);
});
