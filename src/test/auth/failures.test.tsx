import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { listIndexedDbKeys, readIndexedDbText } from '../../lib/accounts/browserFiles';
import { findPlainData, migratePlainData } from '../../lib/accounts/migrate';
import { createAccount } from '../../lib/accounts/accounts';
import { requireSignIn } from '../../lib/accounts/session';
import * as migrate from '../../lib/accounts/migrate';
import { AuthGate } from '../../components/auth/AuthGate';
import { ProjectExplorer } from '../../components/explorer/ProjectExplorer';
import { useVaultReload } from '../../hooks/useVaultReload';
import { createBlankSupervisorState } from '../../data/presets';
import { packVault } from '../../lib/vaultFormat';
import { resetDevice, useFakeDevice } from './memory';

afterEach(resetDevice);

function brokenIdb() {
  return {
    open() {
      const req = { error: new Error('broken'), onerror: null as null | (() => void) };
      queueMicrotask(() => req.onerror?.());
      return req;
    },
  };
}

function failingTx() {
  return {
    open() {
      const tx = { error: new Error('tx'), objectStore: () => ({ get: () => ({}), getAllKeys: () => ({}) }), onerror: null as null | (() => void) };
      const req = { result: { transaction: () => { queueMicrotask(() => tx.onerror?.()); return tx; } }, onsuccess: null as null | (() => void) };
      queueMicrotask(() => req.onsuccess?.());
      return req;
    },
  };
}

describe('when storage fails', () => {
  it('reports browser storage errors', async () => {
    vi.stubGlobal('indexedDB', brokenIdb());
    await expect(listIndexedDbKeys()).rejects.toThrow('broken');
    vi.stubGlobal('indexedDB', failingTx());
    await expect(readIndexedDbText('x')).rejects.toThrow('tx');
  });
  it('finds no old data, and survives a server that cannot delete', async () => {
    useFakeDevice();
    vi.stubGlobal('indexedDB', brokenIdb());
    expect(await findPlainData()).toEqual({ newest: null, browserKeys: [] });
    const device = useFakeDevice();
    requireSignIn();
    await createAccount('a@b.co', '12345678');
    const real = device.fetch.getMockImplementation()!;
    device.fetch.mockImplementation(async (url, init) => {
      if (init?.method === 'DELETE') throw new Error('offline');
      return real(url, init);
    });
    await expect(migratePlainData({ newest: packVault(createBlankSupervisorState(), 'me@uriel.local'), browserKeys: [] })).resolves.toBeUndefined();
  }, 20_000);
  it('keeps the old data when the encrypted copy cannot be written', async () => {
    useFakeDevice();
    requireSignIn();
    await createAccount('a@b.co', '12345678');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    vi.stubGlobal('indexedDB', undefined);
    await expect(migratePlainData({ newest: packVault(createBlankSupervisorState(), 'me@uriel.local'), browserKeys: [] })).rejects.toThrow('left as it was');
  }, 20_000);
  it('still opens sign-in when old data cannot be read', async () => {
    useFakeDevice();
    vi.spyOn(migrate, 'findPlainData').mockRejectedValue(new Error('unreadable'));
    render(<AuthGate><p>app</p></AuthGate>);
    expect(await screen.findByRole('form', {}, { timeout: 4000 })).toBeInTheDocument();
  });
});

describe('locking', () => {
  it('labels the button and reloads instead of showing the splash', async () => {
    useFakeDevice();
    requireSignIn();
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    const none = vi.fn();
    const held = { lock: none as () => void };
    function Probe() {
      held.lock = useVaultReload(none, none, none, none).showSplash;
      return <ProjectExplorer startOpen state={createBlankSupervisorState()} selectedTarget={{ kind: 'overview' }} canInstallPwa={false} onSelectTarget={none} onInstallPwa={none} onToggleTheme={none} onLockVault={none} />;
    }
    render(<Probe />);
    expect(screen.getByRole('button', { name: /Lock \/ Switch User/ })).toBeInTheDocument();
    held.lock();
    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
  });
});
