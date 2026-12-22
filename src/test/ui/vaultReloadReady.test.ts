import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const m = vi.hoisted(() => ({ discover: vi.fn() }));
vi.mock('../../hooks/vaultDiscovery', () => ({ discoverVaults: m.discover }));

import { useVaultReload } from '../../hooks/useVaultReload';

const search = { resolve: (_found: object) => {} };
const pending = () => new Promise<object>((resolve) => { search.resolve = resolve; });

describe('vault reload readiness', () => {
  it('holds timers and saving back while it is still looking for a saved vault', async () => {
    m.discover.mockReturnValue(pending());
    const { result } = renderHook(() => useVaultReload(vi.fn(), vi.fn(), vi.fn(), vi.fn()));
    expect(result.current.ready).toBe(false);
    let done: Promise<void> = Promise.resolve();
    act(() => { done = result.current.start(); });
    expect(result.current).toMatchObject({ started: true, ready: false });
    await act(async () => { search.resolve({ storeEnvelope: { savedAt: 'E' }, idbEnvelope: null, idbEmail: null }); await done; });
    expect(result.current).toMatchObject({ showReloadModal: true, ready: false });
    act(() => result.current.setShowReloadModal(false));
    expect(result.current.ready).toBe(true);
  });
});
