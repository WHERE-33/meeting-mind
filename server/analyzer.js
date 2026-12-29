function cleanTranscriptText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    // Strip WebVTT header and SRT/VTT cue timestamps
    .replace(/^WEBVTT.*$/gim, '')
    .replace(/^\d+\s*$/gm, '')
    .replace(/\d{2}:\d{2}(?::\d{2})?[.,]\d{3}\s*-->\s*\d{2}:\d{2}(?::\d{2})?[.,]\d{3}.*$/gm, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitSentences(text) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const turns = [];
  for (const line of lines) {
    // Match "Speaker Name: message" or "[Speaker Name] message"
    const colonMatch = line.match(/^([A-Za-z][A-Za-z0-9 .'-]{1,40}):\s+(.+)$/);
    const bracketMatch = line.match(/^\[([A-Za-z][A-Za-z0-9 .'-]{1,40})\]\s+(.+)$/);
    let speaker = null;
    let body = line;
    if (colonMatch && !/^(https?|action item|todo|decision|note|topic|summary|open question)$/i.test(colonMatch[1])) {
      speaker = colonMatch[1].trim();
      body = colonMatch[2].trim();
    } else if (bracketMatch) {
      speaker = bracketMatch[1].trim();
      body = bracketMatch[2].trim();
    }

    const parts = body.match(/[^.!?]+[.!?]?/g) || [body];
    for (const p of parts) {
      const sentence = p.trim();
      if (sentence.length > 3) {
        turns.push({ speaker, sentence });
      }
    }
  }
  return turns;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function detectKnownNames(turns, userParticipants) {
  const names = new Set();
  for (const t of turns) {
    if (t.speaker) names.add(t.speaker);
  }
  for (const p of userParticipants || []) {
    const trimmed = String(p || '').trim();
    if (trimmed) names.add(trimmed);
  }
  return Array.from(names);
}

function extractDeadline(sentence) {
  const patterns = [
    /\b(?:by|before|until|on|due)\s+(?:the\s+)?(end of (?:day|week|month|quarter)|eod|eow|tomorrow(?:\s+(?:morning|afternoon|evening|at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?))?|today(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month)|this\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week)|(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s+(?:morning|afternoon|evening))?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|q[1-4](?:\s+\d{4})?)/i,
    /\b(tomorrow\s+(?:before|by|at)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i,
    /\b(within\s+\d+\s+(?:hours?|days?|weeks?))\b/i,
  ];
  for (const rx of patterns) {
    const m = sentence.match(rx);
    if (m && m[1]) {
      return m[1].trim().replace(/[.,;!?]+$/, '');
    }
  }
  return null;
}

function extractAssignee(sentence, speaker, knownNames, transcriptLower) {
  // Explicitly unassigned phrasing
  if (
    /\b(?:unassigned|no one|nobody|someone|anyone|haven't assigned|not assigned|need to assign|who will own|to be assigned)\b/i.test(
      sentence
    )
  ) {
    return null;
  }

  // First-person commitment by identified speaker: "I will...", "I'll...", "Let me..."
  if (speaker && /\b(?:i will|i'll|i am going to|i can|let me|i'm going to)\b/i.test(sentence)) {
    return speaker;
  }

  // Check "assigned to Name" or "@Name"
  const assignedMatch = sentence.match(/\b(?:assigned to|owner:|responsible:)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  if (assignedMatch) {
    const candidate = assignedMatch[1].trim();
    if (transcriptLower.includes(candidate.toLowerCase())) {
      return candidate;
    }
  }

  // Check known participant/speaker names explicitly mentioned as actor in sentence
  for (const fullName of knownNames) {
    const firstName = fullName.split(/\s+/)[0];
    const variants = fullName === firstName ? [fullName] : [fullName, firstName];
    for (const v of variants) {
      if (v.length < 2) continue;
      const rx = new RegExp(
        `(?:^|\\b)${escapeRegExp(v)}(?:'s)?(?:,|\\s+(?:will|should|needs? to|has to|can|please|is going to)|\\b,?\\s+can you|\\b,?\\s+please)`,
        'i'
      );
      if (rx.test(sentence)) {
        // Make sure the name actually appears in the transcript before returning
        if (transcriptLower.includes(v.toLowerCase())) {
          return fullName;
        }
      }
    }
  }

  return null;
}

function inferPriority(sentence) {
  if (/\b(?:urgent|asap|critical|blocker|immediately|today|tomorrow|high priority|p0|p1)\b/i.test(sentence)) {
    return 'High';
  }
  if (/\b(?:low priority|when possible|nice to have|eventually|minor|someday)\b/i.test(sentence)) {
    return 'Low';
  }
  return 'Medium';
}

function cleanActionDescription(sentence, assignee) {
  let desc = sentence
    .replace(/^(?:action item|todo|task|next step)\s*:\s*/i, '')
    .replace(/^(?:yes,?\s*|okay,?\s*|sure,?\s*|also,?\s*|sounds good\.?\s*)/i, '')
    .trim();

  if (assignee) {
    const first = assignee.split(/\s+/)[0];
    desc = desc
      .replace(new RegExp(`^${escapeRegExp(assignee)}[,:]?\\s+(?:please\\s+)?(?:can you\\s+)?`, 'i'), '')
      .replace(new RegExp(`^${escapeRegExp(first)}[,:]?\\s+(?:please\\s+)?(?:can you\\s+)?`, 'i'), '');
  }

  desc = desc
    .replace(/^(?:i will|i'll|i can|we should|we need to|we also need to|please|can you|let me)\s+/i, '')
    .replace(/^(?:will|should|needs? to|can)\s+/i, '')
    .replace(/,\s*(?:though|although)\s+(?:nobody|we haven't|we don't).*$/i, '')
    .replace(/[.]+$/, '')
    .trim();

  if (!desc) return sentence.replace(/[.]+$/, '').trim();
  return desc.charAt(0).toUpperCase() + desc.slice(1);
}

export function analyzeTranscriptDemo({ transcript, title, participants = [] }) {
  const cleaned = cleanTranscriptText(transcript);
  const turns = splitSentences(cleaned);
  const transcriptLower = cleaned.toLowerCase();
  const knownNames = detectKnownNames(turns, participants);

  // Only list speakers actually detected in transcript + user-provided participants verified or provided
  const speakersInTranscript = Array.from(new Set(turns.map((t) => t.speaker).filter(Boolean)));

  const decisions = [];
  const actionItems = [];
  const questions = [];
  const topicCandidates = [];
  const importantPoints = [];

  const decisionRegex =
    /\b(?:we decided|decided to|we agreed|agreed to|approved|confirmed that|finalized|we'll go with|let's go with|let's use|decision:|resolved to|delay the|move .* to)\b/i;

  const questionRegex =
    /\?$|\b(?:open question|unresolved|to be determined|tbd|need to clarify|still unsure|need clarity|haven't finalized|revisit|further discussion|not sure whether)\b/i;

  const actionRegex =
    /\b(?:action item|todo|task:|i will|i'll|let me|will implement|will share|will send|will regenerate|will clean up|will circulate|will configure|please|can you|need to|needs to|should|assigned to|responsible for|benchmark|proofread|schedule a)\b/i;

  const topicRegex =
    /\b(?:first topic|today we want to|let's review|agenda|regarding|focused on|topic is|align on|triage on|review the)\b/i;

  const seenDescriptions = new Set();

  for (const { speaker, sentence } of turns) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    // 1. Questions / unresolved topics
    if (questionRegex.test(trimmed)) {
      const q = trimmed
        .replace(/^(?:open question|another unresolved topic is|one unresolved question|also)\s*[:,]?\s*/i, '')
        .trim();
      const formattedQ = q.charAt(0).toUpperCase() + q.slice(1);
      if (!questions.includes(formattedQ)) {
        questions.push(formattedQ);
      }
    }

    // 2. Key Decisions
    if (decisionRegex.test(trimmed) && !trimmed.endsWith('?')) {
      const cleanedDecision = trimmed
        .replace(/^(?:also,?\s*|excellent\.?\s*|good\.?\s*)/i, '')
        .trim();
      if (!decisions.includes(cleanedDecision)) {
        decisions.push(cleanedDecision);
      }
    }

    // 3. Action Items (skip pure questions unless direct request "Name, can you...")
    const isDirectRequest = Boolean(
      trimmed.match(/^[A-Z][a-z]+(?:,\s*|\s+)(?:can you|could you|please)\b/i)
    );
    if (actionRegex.test(trimmed) && (!trimmed.endsWith('?') || isDirectRequest)) {
      // Avoid double-extracting a meta-decision unless it assigns an explicit task
      const assignee = extractAssignee(trimmed, speaker, knownNames, transcriptLower);
      const deadline = extractDeadline(trimmed);
      const description = cleanActionDescription(trimmed, assignee);
      const normKey = description.toLowerCase().slice(0, 48);

      // Filter out vague conversational lines like "Let's revisit..." if already captured or purely meta
      const isPureMeta =
        /^revisit\b/i.test(description) && questions.length > 0 && !deadline && !assignee;

      if (!isPureMeta && description.length >= 8 && !seenDescriptions.has(normKey)) {
        seenDescriptions.add(normKey);
        actionItems.push({
          description,
          assignee,
          deadline,
          priority: inferPriority(trimmed),
        });
      }
    }

    // 4. Topics & Important points
    if (topicRegex.test(trimmed)) {
      const t = trimmed
        .replace(/^(?:thanks everyone for joining[^.]*\.\s*|welcome to[^.]*\.\s*)/i, '')
        .replace(/^(?:first topic is|today we want to align on|let's review)\s+/i, '')
        .replace(/[.]+$/, '')
        .trim();
      if (t.length > 10 && !topicCandidates.includes(t)) {
        topicCandidates.push(t.charAt(0).toUpperCase() + t.slice(1));
      }
    } else if (
      !trimmed.endsWith('?') &&
      !/^(?:thanks|hello|hi|welcome|sounds good|yes,|okay)/i.test(trimmed) &&
      trimmed.length > 35 &&
      importantPoints.length < 5
    ) {
      // Capture factual/metric or substantive statements
      if (/\d|%|\b(?:passed|dropped|reduced|confirmed|requested|scheduled|remained|show)\b/i.test(trimmed)) {
        importantPoints.push(trimmed);
      }
    }
  }

  // Ensure mainTopics & importantPoints always have helpful grounded content if transcript had lines
  if (topicCandidates.length === 0 && turns.length > 0) {
    const firstSubstantive = turns
      .map((t) => t.sentence)
      .filter((s) => s.length > 20)
      .slice(0, 3)
      .map((s) => s.replace(/[.]+$/, ''));
    topicCandidates.push(...firstSubstantive);
  }

  if (importantPoints.length === 0 && turns.length > 0) {
    const fallbackPoints = turns
      .map((t) => t.sentence)
      .filter((s) => !s.endsWith('?') && s.length > 24)
      .slice(0, 3);
    importantPoints.push(...fallbackPoints);
  }

  const speakerSummary =
    speakersInTranscript.length > 0
      ? `featuring ${speakersInTranscript.slice(0, 4).join(', ')}${speakersInTranscript.length > 4 ? ` and ${speakersInTranscript.length - 4} others` : ''}`
      : 'from the submitted transcript';

  const decisionNote =
    decisions.length > 0
      ? ` ${decisions.length} key decision${decisions.length === 1 ? ' was' : 's were'} recorded`
      : ' No formal decisions were explicitly stated';

  const taskNote =
    actionItems.length > 0
      ? ` and ${actionItems.length} action item${actionItems.length === 1 ? '' : 's'} extracted.`
      : '.';

  const overview = `${title ? `"${title}" ` : 'Meeting '}summary (${turns.length} statements analyzed ${speakerSummary}).${decisionNote}${taskNote}`;

  return {
    summary: {
      overview,
      mainTopics: topicCandidates.slice(0, 5),
      importantPoints: importantPoints.slice(0, 5),
    },
    keyDecisions: decisions,
    actionItems,
    importantQuestions: questions,
  };
}

function sanitizeAnalysisResult(raw) {
  const summaryObj = raw?.summary || {};
  const mainTopics = Array.isArray(summaryObj.mainTopics)
    ? summaryObj.mainTopics.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const importantPoints = Array.isArray(summaryObj.importantPoints)
    ? summaryObj.importantPoints.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const keyDecisions = Array.isArray(raw?.keyDecisions)
    ? raw.keyDecisions.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const importantQuestions = Array.isArray(raw?.importantQuestions)
    ? raw.importantQuestions.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const allowedPriorities = new Set(['High', 'Medium', 'Low']);
  const actionItems = Array.isArray(raw?.actionItems)
    ? raw.actionItems
        .map((item) => {
          const description = String(item?.description || '').trim();
          if (!description) return null;
          const rawAssignee = item?.assignee ? String(item.assignee).trim() : '';
          const assignee =
            !rawAssignee || /^(unassigned|none|null|n\/a|unknown)$/i.test(rawAssignee)
              ? null
              : rawAssignee;
          const rawDeadline = item?.deadline ? String(item.deadline).trim() : '';
          const deadline =
            !rawDeadline || /^(none|null|n\/a|unspecified|tbd)$/i.test(rawDeadline)
              ? null
              : rawDeadline;
          const priority = allowedPriorities.has(item?.priority) ? item.priority : 'Medium';
          return { description, assignee, deadline, priority };
        })
        .filter(Boolean)
    : [];

  return {
    summary: {
      overview: String(summaryObj.overview || 'Meeting summary generated.').trim(),
      mainTopics,
      importantPoints,
    },
    keyDecisions,
    actionItems,
    importantQuestions,
  };
}

export async function analyzeTranscriptWithLLM({
  transcript,
  title,
  date,
  participants = [],
  apiKey,
  baseUrl = 'https://api.openai.com/v1',
  model = 'gpt-4o-mini',
}) {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const endpoint = `${normalizedBase}/chat/completions`;

  const systemPrompt = `You are MeetingMind, a precise executive meeting analyst.
Analyze the provided meeting transcript and return ONLY a valid JSON object matching this exact structure:
{
  "summary": {
    "overview": "2-3 sentence concise overview grounded strictly in the transcript",
    "mainTopics": ["topic 1", "topic 2"],
    "importantPoints": ["point 1", "point 2"]
  },
  "keyDecisions": ["explicitly stated decisions only"],
  "actionItems": [
    {
      "description": "specific task or responsibility stated in transcript",
      "assignee": "person explicitly assigned in transcript, or null if unassigned",
      "deadline": "explicit deadline/timeframe from transcript, or null if not stated",
      "priority": "High" | "Medium" | "Low"
    }
  ],
  "importantQuestions": ["unresolved questions or topics needing follow-up"]
}

CRITICAL GROUNDING RULES:
1. NEVER invent participants, decisions, deadlines, or responsibilities not explicitly supported by the transcript.
2. If an action item has no explicitly named owner in the transcript, set "assignee" to null.
3. If an action item has no explicitly mentioned deadline/timeframe, set "deadline" to null.
4. If no decisions were made, return an empty array [].
5. Output valid JSON only — no markdown fences or commentary.`;

  const userContent = [
    title ? `Meeting Title: ${title}` : null,
    date ? `Meeting Date: ${date}` : null,
    participants.length > 0 ? `Listed Participants: ${participants.join(', ')}` : null,
    `Transcript:\n${transcript}`,
  ]
    .filter(Boolean)
    .join('\n');

  const body = {
    model,
    temperature: 0,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
  };

  let response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  // Fallback if provider doesn't support response_format
  if (!response.ok && response.status === 400) {
    const fallbackBody = { ...body };
    delete fallbackBody.response_format;
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(fallbackBody),
    });
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`LLM API returned HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('LLM API returned an empty completion.');
  }

  const cleanedJson = content
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleanedJson);
  return sanitizeAnalysisResult(parsed);
}
