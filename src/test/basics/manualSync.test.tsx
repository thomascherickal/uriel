import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { YourDataCard } from '../../components/views/YourDataCard';
import { useUndoableState } from '../../hooks/useUndoableState';
import { mergeVaultStates } from '../../services/vaultMerge';
import { downloadText } from '../../services/dataPortability';
import type { GmailDigestItem, SupervisorState, TimeBlock } from '../../types';

vi.mock('../../services/dataPortability', () => ({ downloadText: vi.fn(), buildPortableExport: vi.fn(), buildDeadlinesIcs: vi.fn() }));

const block = (id: string, start: string, done = false): TimeBlock => ({ id, start, end: '23:00', title: id, pillar: 'p', done });
const mail = (id: string, handled = false): GmailDigestItem => ({ id, from: 'f', subject: id, date: 'd', priority: 'high', pillarTag: 't', actionRequired: 'a', handled });
const state = (patch: Partial<SupervisorState>): SupervisorState => ({ ...createBlankSupervisorState(), progressDay: '2026-12-22', ...patch });

describe('manual sync', () => {
  it('keeps items added or ticked off on either device', () => {
    const merged = mergeVaultStates(
      state({ timeBlocks: [block('b', '10:00', true)], gmailDigest: [mail('x', true)] }),
      state({ timeBlocks: [block('b', '10:00'), block('a', '08:00')], gmailDigest: [mail('x'), mail('y')] }),
    );
    expect(merged.timeBlocks.map((t) => [t.id, t.done])).toEqual([['a', false], ['b', true]]);
    expect(merged.gmailDigest.map((g) => [g.id, g.handled])).toEqual([['x', true], ['y', false]]);
  });

  it('exports a sync file without keys or tokens', () => {
    const s = state({ gistSync: { gistId: 'g', githubToken: 'placeholder-token', lastSyncedAt: null } });
    render(<YourDataCard state={s} />);
    fireEvent.click(screen.getByRole('button', { name: /Export Sync File/ }));
    const [content, name] = vi.mocked(downloadText).mock.calls[0];
    expect(name).toMatch(/^uriel-sync-.*\.dsv$/);
    expect(content).not.toContain('placeholder-token');
    expect(JSON.parse(content).format).toBe('URIEL-VAULT-V2');
  });

  it('stamps the time of each edit', () => {
    const { result } = renderHook(() => useUndoableState(() => state({ updatedAt: '2000-01-01T00:00:00.000Z' })));
    act(() => result.current.setState((s) => ({ ...s, theme: 'light' })));
    expect(result.current.state.updatedAt > '2000-01-01T00:00:00.000Z').toBe(true);
  });
});
