import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { calendarBlocks } from '../../services/calendarImport';
import { mergeJournal } from '../../services/journalMerge';
import { searchState } from '../../services/search';
import { DetailPaneRouter } from '../../components/explorer/DetailPaneRouter';
import { PlanTodayCard } from '../../components/planner/PlanTodayCard';
import type { SupervisorState } from '../../types';

const now = new Date(2026, 11, 22, 8, 0);
const event = (...lines: string[]) => ['BEGIN:VEVENT', ...lines, 'END:VEVENT'].join('\r\n');
const note = (date: string, text: string, at = '1') => ({ date, text, updatedAt: at });

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(now); });
afterEach(() => vi.useRealTimers());

describe('calendar import', () => {
  it('keeps the timed events that fall today', () => {
    const ics = [
      event('DTSTART:20261222T100000', 'DTEND:20261222T103000', 'SUMMARY:Stand\\, up'),
      event('DTSTART;TZID=X:20261201T110000', 'RRULE:FREQ=WEEKLY'),
      event('DTSTART:20261201T230000', 'DTEND:20261202T010000', 'RRULE:FREQ=DAILY;UNTIL=20261231', 'SUMMARY:Late'),
      event('DTSTART:20261201T090000', 'RRULE:FREQ=WEEKLY;BYDAY=MO'),
      event('DTSTART:20261201T090000', 'RRULE:FREQ=DAILY;UNTIL=20261210'),
      event('DTSTART:20261201T090000', 'RRULE:FREQ=DAILY;COUNT=2'),
      event('DTSTART;VALUE=DATE:20261222'), event('DTSTART:20261223T090000'), event('SUMMARY:none'),
    ].join('\r\n');
    expect(calendarBlocks(ics, now).map((b) => [b.title, b.start, b.end])).toEqual([['Stand, up', '10:00', '10:30'], ['Busy', '11:00', '12:00'], ['Late', '23:00', '23:59']]);
    expect(calendarBlocks(event('DTSTART:20261222T060000Z'), now)).toHaveLength(1);
  });
  it('adds events from a chosen file once', async () => {
    const accept = vi.fn();
    render(<PlanTodayCard state={createBlankSupervisorState()} onAccept={accept} />);
    const input = screen.getByLabelText(/Import today/);
    fireEvent.change(input, { target: { files: [] } });
    const file = { name: 'a.ics', text: async () => event('DTSTART:20261222T100000') };
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(screen.getByText('Added 1 events for today from a.ics.')).toBeInTheDocument());
  });
});

describe('journal and search', () => {
  it('keeps both devices\' words', () => {
    const merged = mergeJournal([note('a', 'x', '2'), note('b', 'long one'), note('c', 'short')], [note('a', 'y', '1'), note('b', 'long'), note('c', 'short and more'), note('d', 'new')]);
    expect(merged.map((e) => e.text)).toEqual(['new', 'short and more', 'long one', 'y\nx']);
    expect(mergeJournal([note('a', 'x', '1')], [note('a', 'y', '2')])[0].text).toBe('x\ny');
    expect(mergeJournal()).toEqual([]);
  });
  it('writes today\'s note, finds things and opens them', () => {
    let state: SupervisorState = { ...createBlankSupervisorState(), journal: [note('2026-12-01', 'old idea')] };
    const open = vi.fn();
    const view = () => <DetailPaneRouter {...({ target: { kind: 'journal' }, state, onSelectTarget: open, onChangeState: (u: (s: SupervisorState) => SupervisorState) => { state = u(state); } } as unknown as React.ComponentProps<typeof DetailPaneRouter>)} />;
    const { rerender } = render(view());
    fireEvent.change(screen.getByLabelText("Today's note"), { target: { value: 'fresh idea' } });
    rerender(view());
    fireEvent.change(screen.getByLabelText('Search everything'), { target: { value: 'fresh' } });
    fireEvent.click(screen.getByRole('button', { name: /Journal fresh|2026-12-22 fresh/ }));
    expect(open).toHaveBeenCalledWith({ kind: 'journal' });
    fireEvent.change(screen.getByLabelText('Search everything'), { target: { value: 'zzz' } });
    expect(screen.getByText('No matches.')).toBeInTheDocument();
    expect(searchState(state, ' ')).toEqual([]);
  });
});
