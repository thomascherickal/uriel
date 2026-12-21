import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { PORTABLE_EXPORT_FORMAT, buildDeadlinesIcs, buildPortableExport, downloadText } from '../services/dataPortability';

afterEach(() => vi.restoreAllMocks());

describe('Portable data export', () => {
  it('keeps the data readable but always removes keys and tokens', () => {
    const base = createThomasDefaultState();
    const state = {
      ...base,
      aiProviders: base.aiProviders.map((p, i) => ({ ...p, apiKey: i === 0 ? 'sk-live-secret' : '' })),
      mcpConnectors: base.mcpConnectors.map((c, i) => ({ ...c, apiKey: i === 0 ? 'mcp-secret' : '' })),
      gistSync: { gistId: 'g1', githubToken: 'ghp_secret', lastSyncedAt: null },
    };
    const text = buildPortableExport(state, new Date('2026-12-21T00:00:00Z'));
    expect(text).not.toMatch(/sk-live-secret|mcp-secret|ghp_secret/);
    const parsed = JSON.parse(text);
    expect(parsed).toMatchObject({ format: PORTABLE_EXPORT_FORMAT, exportedAt: '2026-12-21T00:00:00.000Z' });
    expect(parsed.data.aiProviders[0].apiKey).toBe('[removed for export]');
    expect(parsed.data.aiProviders[1].apiKey).toBe('');
    expect(parsed.data.gistSync).toMatchObject({ gistId: 'g1', githubToken: '[removed for export]' });
    expect(parsed.data.projects).toHaveLength(base.projects.length);
    expect(JSON.parse(buildPortableExport({ ...state, gistSync: undefined })).data.gistSync).toBeUndefined();
  });
});

describe('Deadlines calendar export', () => {
  it('writes all-day events for project deadlines and open milestones only', () => {
    const p = createThomasDefaultState().projects[0];
    const project = { ...p, name: 'Book, Part 1; draft', statusNote: 'Line one\nline two', milestones: [
      { ...p.milestones[0], id: 'm1', title: 'Open', dueDate: '2026-12-31', done: false },
      { ...p.milestones[0], id: 'm2', title: 'Finished', done: true },
    ] };
    const ics = buildDeadlinesIcs([project], new Date('2026-12-21T09:30:00Z'));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('DTSTAMP:20261221T093000Z');
    expect(ics).toContain('SUMMARY:Deadline: Book\\, Part 1\\; draft');
    expect(ics).toContain('Line one\\nline two');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101');
    expect(ics).toContain('UID:milestone-');
    expect(ics).not.toContain('Finished');
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });

  it('downloads text through a temporary link', () => {
    const create = vi.fn(() => 'blob:x');
    const revoke = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    downloadText('hello', 'a.txt', 'text/plain');
    expect(create).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith('blob:x');
    expect(document.querySelector('a[download="a.txt"]')).toBeNull();
    vi.unstubAllGlobals();
  });
});
