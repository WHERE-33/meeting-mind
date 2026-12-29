import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const SECRETS_PATH = path.join(DATA_DIR, 'secrets.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function isoDaysAgo(days) {
  const d = new Date();
  d.setHours(10, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function buildSeedData() {
  const m1Id = 'mtg-seed-1';
  const m2Id = 'mtg-seed-2';
  const m3Id = 'mtg-seed-3';
  const m4Id = 'mtg-seed-4';

  const meetings = [
    {
      id: m1Id,
      title: 'Q1 Product Roadmap & Mobile Launch Sync',
      date: isoDaysAgo(0),
      participants: ['Maya Lin', 'Devon Brooks', 'Priya Patel', 'Carlos Vega'],
      transcript: `Maya Lin: Thanks everyone for joining our Q1 roadmap sync. First topic is the mobile web responsiveness release and onboarding funnel improvements.\nDevon Brooks: The new responsive dashboard layout passed QA on iOS Safari and Android Chrome yesterday. Latency on the summary endpoint dropped from 1.8 seconds to 420ms.\nPriya Patel: 7 out of 10 beta users asked for one-click PDF export and a clearer way to see unassigned tasks separately.\nMaya Lin: We agreed to ship the PDF export and unassigned tasks section in this Friday's v1.4 release.\nCarlos Vega: I will implement the PDF report exporter by Thursday afternoon.\nDevon Brooks: Priya, can you send the updated beta feedback spreadsheet by tomorrow at 3pm?\nPriya Patel: Yes, I will share it tomorrow before 3pm.\nCarlos Vega: We also need to update our privacy policy banner before opening public signups.\nMaya Lin: Open question: do we need SOC 2 Type I documentation ready before the enterprise pilot starts?`,
      analysisMode: 'demo',
      summary: {
        overview:
          'Product and engineering aligned on the v1.4 mobile responsiveness launch, PDF export feature, and beta user feedback priorities while deferring Slack integration.',
        mainTopics: [
          'Mobile responsiveness QA and API latency improvements',
          'Beta user feedback on PDF export and unassigned tasks',
          'Upcoming v1.4 release scope and compliance readiness',
        ],
        importantPoints: [
          'Responsive dashboard layout passed QA on iOS Safari and Android Chrome.',
          'Summary endpoint latency improved from 1.8s to 420ms.',
          '7 out of 10 beta users requested one-click PDF export and separated unassigned tasks.',
        ],
      },
      keyDecisions: [
        'Ship PDF export and separated unassigned tasks view in Friday’s v1.4 release.',
        'Delay Slack integration until February to stay focused on core transcript accuracy.',
      ],
      importantQuestions: [
        'Do we need SOC 2 Type I documentation ready before the enterprise pilot starts, or is a security questionnaire sufficient?',
        'Should we offer a 14-day trial or a permanent free tier of 5 meetings per month?',
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: m2Id,
      title: 'NLP Evaluation & Benchmark Paper Review',
      date: isoDaysAgo(1),
      participants: ['Dr. Elena Rostova', 'Liam OConnor', 'Sofia Chen'],
      transcript: `Dr. Elena Rostova: Let's review the experimental results for our meeting summarization benchmark paper.\nLiam OConnor: Grounded prompting reduced fabricated action item assignees from 14% down to 1.5%.\nSofia Chen: Human evaluation scores show Cohen's kappa of 0.84 on decision extraction.\nDr. Elena Rostova: We decided to use the grounded JSON schema as our primary baseline in Section 4.\nSofia Chen: I will regenerate the precision-recall figures at 300 DPI by December 18.\nLiam OConnor: I will clean up the anonymized dataset repository by Friday.\nDr. Elena Rostova: We also need to proofread all citations in BibTeX format before submission.`,
      analysisMode: 'demo',
      summary: {
        overview:
          'Research team reviewed hallucination audit metrics and annotator agreement ahead of the ACL paper submission deadline.',
        mainTopics: [
          'Hallucination audit results for grounded prompting',
          'Inter-annotator agreement on decision extraction',
          'Paper structure and submission preparation',
        ],
        importantPoints: [
          'Grounded prompting reduced fabricated assignees from 14% to 1.5%.',
          'Inter-annotator agreement reached Cohen’s kappa of 0.84 across three annotators.',
          'Ablation tables will move to the appendix to fit the 8-page limit.',
        ],
      },
      keyDecisions: [
        'Use the grounded JSON schema as the primary baseline in Section 4.',
        'Move ablation tables to the appendix to satisfy the 8-page limit.',
      ],
      importantQuestions: [
        'Are we releasing the evaluation scripts under Apache 2.0 or MIT license?',
        'Does the university IRB require an addendum for the newly added synthetic transcripts?',
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: m3Id,
      title: 'Northstar Health Enterprise Onboarding Kickoff',
      date: isoDaysAgo(3),
      participants: ['Hannah Kim', 'Jordan Ellis', 'Rachel Meyer'],
      transcript: `Hannah Kim: Welcome to the kickoff call for Northstar Health.\nRachel Meyer: We have 45 clinical ops managers who need access in Wave 1 starting January 12.\nJordan Ellis: SAML 2.0 SSO will be enabled on your staging tenant first.\nHannah Kim: We agreed to run Wave 1 in staging for one week before promoting to production on January 19.\nJordan Ellis: I will send the SAML metadata XML and setup guide to Rachel by end of day tomorrow.\nRachel Meyer: I will circulate the Wave 1 user roster CSV to Hannah by next Tuesday.`,
      analysisMode: 'demo',
      summary: {
        overview:
          'Kickoff alignment with Northstar Health covering Wave 1 rollout schedule for 45 clinical ops managers, SAML 2.0 SSO staging, and training needs.',
        mainTopics: [
          'Wave 1 rollout timeline for 45 clinical ops managers',
          'Okta SAML 2.0 SSO staging verification',
          'Audit logging and data retention preferences',
        ],
        importantPoints: [
          '45 clinical ops managers are scheduled for Wave 1 access starting January 12.',
          'SAML 2.0 SSO will be verified on the staging tenant prior to production rollout.',
        ],
      },
      keyDecisions: [
        'Run Wave 1 in staging for one week before promoting to production on January 19.',
      ],
      importantQuestions: [
        'Will audit logs export directly into Splunk SIEM or require REST API polling?',
        'Is Northstar Health preferring a 90-day or 365-day data retention window?',
      ],
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: m4Id,
      title: 'Weekly Infrastructure & Security Triage',
      date: isoDaysAgo(5),
      participants: ['Alex Rivera', 'Nadia Al-Mansoor'],
      transcript: `Alex Rivera: Quick triage on API key handling and dependency updates.\nNadia Al-Mansoor: Confirmed all LLM API keys remain strictly server-side with masked previews in settings.\nAlex Rivera: Let's add automated rate limiting on the analysis endpoint next sprint.\nNadia Al-Mansoor: I will configure automated dependency audit alerts by Monday.`,
      analysisMode: 'demo',
      summary: {
        overview:
          'Engineering security review confirming server-only API key isolation and upcoming rate limiting improvements.',
        mainTopics: [
          'Server-side secret isolation and masked settings responses',
          'Endpoint rate limiting and dependency audits',
        ],
        importantPoints: [
          'LLM API credentials are stored strictly server-side and never sent to the browser.',
        ],
      },
      keyDecisions: [
        'Keep LLM API credentials isolated in backend storage with masked status indicators only.',
      ],
      importantQuestions: [
        'What per-minute request quota should we enforce per workspace on the analysis endpoint?',
      ],
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
  ];

  const actionItems = [
    {
      id: 'task-seed-1',
      meetingId: m1Id,
      meetingTitle: 'Q1 Product Roadmap & Mobile Launch Sync',
      description: 'Implement the PDF report exporter and verify formatting with Priya',
      assignee: 'Carlos Vega',
      deadline: 'Thursday afternoon',
      priority: 'High',
      status: 'In Progress',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-2',
      meetingId: m1Id,
      meetingTitle: 'Q1 Product Roadmap & Mobile Launch Sync',
      description: 'Share the updated beta feedback spreadsheet in the product channel',
      assignee: 'Priya Patel',
      deadline: 'Tomorrow 3:00 PM',
      priority: 'High',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-3',
      meetingId: m1Id,
      meetingTitle: 'Q1 Product Roadmap & Mobile Launch Sync',
      description: 'Update the privacy policy banner before opening public signups',
      assignee: null,
      deadline: null,
      priority: 'Medium',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-4',
      meetingId: m2Id,
      meetingTitle: 'NLP Evaluation & Benchmark Paper Review',
      description: 'Regenerate precision-recall figures at 300 DPI',
      assignee: 'Sofia Chen',
      deadline: 'December 18',
      priority: 'Medium',
      status: 'Pending',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-seed-5',
      meetingId: m2Id,
      meetingTitle: 'NLP Evaluation & Benchmark Paper Review',
      description: 'Clean up anonymized dataset repository and draft ethics statement',
      assignee: 'Liam OConnor',
      deadline: 'Friday',
      priority: 'High',
      status: 'Completed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-seed-6',
      meetingId: m2Id,
      meetingTitle: 'NLP Evaluation & Benchmark Paper Review',
      description: 'Proofread all citations in BibTeX format before submission',
      assignee: null,
      deadline: null,
      priority: 'Low',
      status: 'Pending',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-seed-7',
      meetingId: m3Id,
      meetingTitle: 'Northstar Health Enterprise Onboarding Kickoff',
      description: 'Send SAML metadata XML and setup guide to Rachel',
      assignee: 'Jordan Ellis',
      deadline: 'End of day tomorrow',
      priority: 'High',
      status: 'Completed',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'task-seed-8',
      meetingId: m3Id,
      meetingTitle: 'Northstar Health Enterprise Onboarding Kickoff',
      description: 'Circulate Wave 1 user roster CSV to Hannah',
      assignee: 'Rachel Meyer',
      deadline: 'Next Tuesday',
      priority: 'Medium',
      status: 'In Progress',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'task-seed-9',
      meetingId: m4Id,
      meetingTitle: 'Weekly Infrastructure & Security Triage',
      description: 'Configure automated dependency audit alerts',
      assignee: 'Nadia Al-Mansoor',
      deadline: 'Monday',
      priority: 'Low',
      status: 'Completed',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
  ];

  const settings = {
    aiMode: 'auto', // 'auto' | 'demo' | 'live'
    llmBaseUrl: 'https://api.openai.com/v1',
    llmModel: 'gpt-4o-mini',
    defaultExportFormat: 'pdf',
    workspaceName: 'Product & Research Workspace',
  };

  return { meetings, actionItems, settings };
}

function writeAtomic(filePath, data) {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

export function readDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const seeded = buildSeedData();
    writeAtomic(DB_PATH, seeded);
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : [],
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
      settings: parsed.settings || buildSeedData().settings,
    };
  } catch {
    const seeded = buildSeedData();
    writeAtomic(DB_PATH, seeded);
    return seeded;
  }
}

export function writeDb(db) {
  writeAtomic(DB_PATH, db);
}

export function readSecrets() {
  ensureDataDir();
  if (!fs.existsSync(SECRETS_PATH)) {
    return { apiKey: '' };
  }
  try {
    const raw = fs.readFileSync(SECRETS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return { apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '' };
  } catch {
    return { apiKey: '' };
  }
}

export function writeSecrets(secrets) {
  writeAtomic(SECRETS_PATH, { apiKey: secrets.apiKey || '' });
}

export function getEffectiveApiKey() {
  const envKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || '';
  if (envKey.trim()) {
    return { apiKey: envKey.trim(), source: 'env' };
  }
  const fileSecret = readSecrets().apiKey.trim();
  if (fileSecret) {
    return { apiKey: fileSecret, source: 'settings' };
  }
  return { apiKey: '', source: 'none' };
}

export function maskApiKey(key) {
  if (!key) return null;
  if (key.length <= 8) return '••••••••';
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}
