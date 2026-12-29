import { jsPDF } from 'jspdf';

function safeFilename(title) {
  return (title || 'meeting-summary')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function formatMeetingAsText(meeting) {
  const lines = [];
  const participants = (meeting.participants || []).length
    ? meeting.participants.join(', ')
    : 'Not specified';

  lines.push(`MEETINGMIND REPORT`);
  lines.push(`==================================================`);
  lines.push(`Title: ${meeting.title}`);
  lines.push(`Date: ${meeting.date}`);
  lines.push(`Participants: ${participants}`);
  lines.push(`Analysis Mode: ${meeting.analysisMode === 'live' ? 'Live AI' : 'Demo Analyzer'}`);
  lines.push('');

  lines.push(`MEETING SUMMARY`);
  lines.push(`--------------------------------------------------`);
  lines.push(meeting.summary?.overview || 'No overview available.');
  lines.push('');

  if ((meeting.summary?.mainTopics || []).length > 0) {
    lines.push(`Main Topics Discussed:`);
    meeting.summary.mainTopics.forEach((t) => lines.push(`  • ${t}`));
    lines.push('');
  }

  if ((meeting.summary?.importantPoints || []).length > 0) {
    lines.push(`Important Points:`);
    meeting.summary.importantPoints.forEach((p) => lines.push(`  • ${p}`));
    lines.push('');
  }

  lines.push(`KEY DECISIONS`);
  lines.push(`--------------------------------------------------`);
  if ((meeting.keyDecisions || []).length > 0) {
    meeting.keyDecisions.forEach((d) => lines.push(`  ✓ ${d}`));
  } else {
    lines.push(`  No explicit decisions recorded in this transcript.`);
  }
  lines.push('');

  const items = meeting.actionItems || [];
  const assigned = items.filter((t) => Boolean(t.assignee));
  const unassigned = items.filter((t) => !t.assignee);

  lines.push(`ACTION ITEMS (ASSIGNED)`);
  lines.push(`--------------------------------------------------`);
  if (assigned.length > 0) {
    assigned.forEach((t, idx) => {
      const meta = [
        `Owner: ${t.assignee}`,
        t.deadline ? `Deadline: ${t.deadline}` : null,
        `Priority: ${t.priority}`,
        `Status: ${t.status}`,
      ]
        .filter(Boolean)
        .join(' | ');
      lines.push(`  ${idx + 1}. ${t.description}`);
      lines.push(`     [${meta}]`);
    });
  } else {
    lines.push(`  No assigned action items.`);
  }
  lines.push('');

  lines.push(`UNASSIGNED TASKS`);
  lines.push(`--------------------------------------------------`);
  if (unassigned.length > 0) {
    unassigned.forEach((t, idx) => {
      const meta = [
        t.deadline ? `Deadline: ${t.deadline}` : 'No deadline',
        `Priority: ${t.priority}`,
        `Status: ${t.status}`,
      ].join(' | ');
      lines.push(`  ${idx + 1}. ${t.description}`);
      lines.push(`     [${meta}]`);
    });
  } else {
    lines.push(`  No unassigned tasks.`);
  }
  lines.push('');

  lines.push(`IMPORTANT & UNRESOLVED QUESTIONS`);
  lines.push(`--------------------------------------------------`);
  if ((meeting.importantQuestions || []).length > 0) {
    meeting.importantQuestions.forEach((q) => lines.push(`  ? ${q}`));
  } else {
    lines.push(`  No unresolved questions identified.`);
  }

  return lines.join('\n');
}

export function downloadTextReport(meeting, ext = 'txt') {
  const content = formatMeetingAsText(meeting);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(meeting.title)}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadPdfReport(meeting) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const writeWrapped = (text, fontSize = 10.5, color = [30, 41, 59], lineHeight = 15, indent = 0) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), maxWidth - indent);
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
  };

  const writeSectionTitle = (title) => {
    ensureSpace(34);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(79, 70, 229);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(224, 231, 255);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
  };

  // Header banner
  doc.setFillColor(238, 242, 255);
  doc.roundedRect(margin, y - 18, maxWidth, 72, 8, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(99, 102, 241);
  doc.text('MEETINGMIND • AI MEETING SUMMARY REPORT', margin + 14, y);
  y += 18;
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(meeting.title || 'Untitled Meeting', maxWidth - 28);
  doc.text(titleLines[0], margin + 14, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const participants = (meeting.participants || []).length
    ? meeting.participants.join(', ')
    : 'Not specified';
  doc.text(`Date: ${meeting.date}   •   Participants: ${participants}`, margin + 14, y);
  y += 28;

  // Summary
  writeSectionTitle('Meeting Summary');
  writeWrapped(meeting.summary?.overview || 'No overview available.');
  y += 6;

  if ((meeting.summary?.mainTopics || []).length > 0) {
    doc.setFont('helvetica', 'bold');
    writeWrapped('Main Topics Discussed', 10.5, [15, 23, 42]);
    doc.setFont('helvetica', 'normal');
    meeting.summary.mainTopics.forEach((t) => writeWrapped(`• ${t}`, 10, [51, 65, 85], 14, 10));
    y += 4;
  }

  if ((meeting.summary?.importantPoints || []).length > 0) {
    doc.setFont('helvetica', 'bold');
    writeWrapped('Important Points', 10.5, [15, 23, 42]);
    doc.setFont('helvetica', 'normal');
    meeting.summary.importantPoints.forEach((p) => writeWrapped(`• ${p}`, 10, [51, 65, 85], 14, 10));
  }

  // Key Decisions
  writeSectionTitle('Key Decisions');
  if ((meeting.keyDecisions || []).length > 0) {
    meeting.keyDecisions.forEach((d) => writeWrapped(`✓ ${d}`, 10, [15, 23, 42], 14, 8));
  } else {
    writeWrapped('No explicit decisions were recorded in the transcript.', 10, [100, 116, 139]);
  }

  // Action Items
  const items = meeting.actionItems || [];
  const assigned = items.filter((t) => Boolean(t.assignee));
  const unassigned = items.filter((t) => !t.assignee);

  writeSectionTitle('Assigned Action Items');
  if (assigned.length > 0) {
    assigned.forEach((t, i) => {
      writeWrapped(`${i + 1}. ${t.description}`, 10, [15, 23, 42], 14, 6);
      const meta = `Owner: ${t.assignee} | Deadline: ${t.deadline || 'None'} | Priority: ${t.priority} | Status: ${t.status}`;
      writeWrapped(meta, 9, [99, 102, 241], 13, 18);
    });
  } else {
    writeWrapped('No assigned action items.', 10, [100, 116, 139]);
  }

  writeSectionTitle('Unassigned Tasks');
  if (unassigned.length > 0) {
    unassigned.forEach((t, i) => {
      writeWrapped(`${i + 1}. ${t.description}`, 10, [15, 23, 42], 14, 6);
      const meta = `Deadline: ${t.deadline || 'None'} | Priority: ${t.priority} | Status: ${t.status}`;
      writeWrapped(meta, 9, [100, 116, 139], 13, 18);
    });
  } else {
    writeWrapped('No unassigned tasks.', 10, [100, 116, 139]);
  }

  // Important Questions
  writeSectionTitle('Important & Unresolved Questions');
  if ((meeting.importantQuestions || []).length > 0) {
    meeting.importantQuestions.forEach((q) => writeWrapped(`? ${q}`, 10, [51, 65, 85], 14, 8));
  } else {
    writeWrapped('No unresolved questions identified.', 10, [100, 116, 139]);
  }

  doc.save(`${safeFilename(meeting.title)}.pdf`);
}

export async function copyMeetingSummary(meeting) {
  const text = formatMeetingAsText(meeting);
  await navigator.clipboard.writeText(text);
}
