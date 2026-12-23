import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { createVaultActionHandlers } from '../../hooks/useVaultActions';
import type { AuthRecord } from '../../types';

describe('Functional Tests — Reset Persistence', () => {
  it('resets slice state to defaults and flashes confirmation status', async () => {
    const state = createThomasDefaultState();
    const mutated = {
      ...state,
      focusSessions: [{ id: 'f1', targetType: 'project' as const, targetId: 'p1', targetLabel: 'Deep work', startedAt: '', completedAt: '', durationMinutes: 25, distractions: 0 }],
    };
    let latest = mutated;
    const setState = vi.fn((updater) => {
      latest = typeof updater === 'function' ? updater(latest) : updater;
    });
    const flashStatus = vi.fn();
    const handlers = createVaultActionHandlers({
      account: { email: 'me@uriel.local' } as AuthRecord, legacyPassword: null, state: mutated, setState, setLastSavedAt: vi.fn(), flashStatus,
    });
    await handlers.resetSlice('focus');
    expect(latest.focusSessions).toHaveLength(0);
    expect(flashStatus).toHaveBeenCalledWith('Reset focus to defaults');
  });
});
