import type { AnchorProject, SupervisorState } from '../types';

export const PORTABLE_EXPORT_FORMAT = 'URIEL-PORTABLE-V1';
const REDACTED = '[removed for export]';
const redact = (value: string) => (value ? REDACTED : '');

/**
 * Builds a readable JSON copy of the user's data for use in other tools.
 * API keys and tokens are always removed, so the file is safe to keep or share.
 */
export function buildPortableExport(state: SupervisorState, now = new Date()): string {
  const data = {
    ...state,
    aiProviders: state.aiProviders.map((p) => ({ ...p, apiKey: redact(p.apiKey) })),
    mcpConnectors: state.mcpConnectors.map((c) => ({ ...c, apiKey: redact(c.apiKey) })),
    gistSync: state.gistSync ? { ...state.gistSync, githubToken: redact(state.gistSync.githubToken) } : undefined,
  };
  return JSON.stringify({ format: PORTABLE_EXPORT_FORMAT, exportedAt: now.toISOString(), data }, null, 2);
}

const icsDate = (iso: string) => iso.slice(0, 10).replaceAll('-', '');
const icsText = (text: string) => text.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, '\\n');
const nextDay = (iso: string) => icsDate(new Date(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) + 86_400_000).toISOString());

function allDayEvent(uid: string, date: string, summary: string, description: string, stamp: string): string[] {
  return [
    'BEGIN:VEVENT', `UID:${uid}@uriel.local`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDate(date)}`, `DTEND;VALUE=DATE:${nextDay(date)}`,
    `SUMMARY:${icsText(summary)}`, `DESCRIPTION:${icsText(description)}`, 'END:VEVENT',
  ];
}

/** Exports every Anchor Project deadline and open Milestone as all-day calendar events (.ics). */
export function buildDeadlinesIcs(projects: AnchorProject[], now = new Date()): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const events = projects.flatMap((p) => [
    ...allDayEvent(`project-${p.id}`, p.deadline, `Deadline: ${p.name}`, `${p.progressPct}% done. ${p.statusNote}`, stamp),
    ...p.milestones.filter((m) => !m.done).flatMap((m) =>
      allDayEvent(`milestone-${p.id}-${m.id}`, m.dueDate, `${p.name}: ${m.title}`, `Priority: ${m.priority}`, stamp)),
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Uriel//Deadlines//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n');
}

/** Saves text as a file through a temporary download link. */
export function downloadText(content: string, filename: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
