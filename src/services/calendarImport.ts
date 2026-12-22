import type { TimeBlock } from '../types';
import { getLocalDateKey } from './scheduler/scheduleMath';

const DAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const pad = (n: number) => String(n).padStart(2, '0');

const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** A Z time is converted to local time; a time with a zone name or none is read as local. */
function stamp(value: string): Date | null {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})\d{2}(Z?)$/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1, 6).map(Number);
  return m[6] ? new Date(Date.UTC(y, mo - 1, d, h, mi)) : new Date(y, mo - 1, d, h, mi);
}

function occursToday(start: Date, rule: string | undefined, now: Date): boolean {
  const today = getLocalDateKey(now);
  if (!rule) return getLocalDateKey(start) === today;
  const part = Object.fromEntries(rule.split(';').map((p) => p.split('=')));
  if (getLocalDateKey(start) > today || part.COUNT || Number(part.INTERVAL ?? 1) !== 1) return false;
  if (part.UNTIL && part.UNTIL.slice(0, 8) < today.replaceAll('-', '')) return false;
  if (part.FREQ === 'DAILY') return true;
  return part.FREQ === 'WEEKLY' && (part.BYDAY ?? DAY_CODES[start.getDay()]).split(',').includes(DAY_CODES[now.getDay()]);
}

/**
 * Today's timed events from an .ics file, as locked one-off blocks. All-day events and repeat
 * rules other than plain daily or weekly ones are left out.
 */
export function calendarBlocks(ics: string, now = new Date()): TimeBlock[] {
  const today = getLocalDateKey(now);
  return ics.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).flatMap((event, index) => {
    const read = (name: string) => new RegExp(`^${name}(?:;[^:\\r\\n]*)?:(.*)$`, 'm').exec(event)?.[1].trim();
    const start = stamp(read('DTSTART') ?? '');
    if (!start || !occursToday(start, read('RRULE'), now)) return [];
    const end = stamp(read('DTEND') ?? '') ?? new Date(start.getTime() + 3_600_000);
    const until = getLocalDateKey(end) === getLocalDateKey(start) ? clock(end) : '23:59';
    const title = (read('SUMMARY') ?? 'Busy').replace(/\\([\\;,])/g, '$1');
    return [{ id: `cal-${today}-${index}-${clock(start)}`, start: clock(start), end: until, title, pillar: 'Calendar', frequency: 'once' as const, locked: true, plannedFor: today }];
  });
}
