import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasUsers, readUserFile, writeUserFile } from '../../lib/accounts/userFiles';
import { migratePlainData } from '../../lib/accounts/migrate';
import { resetDevice, useFakeDevice } from './memory';
import { createAccount } from '../../lib/accounts/accounts';
import { requireSignIn } from '../../lib/accounts/session';
import { createBlankSupervisorState } from '../../data/presets';
import { packVault } from '../../lib/vaultFormat';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ invoke, isTauri: () => Boolean((globalThis as { isTauri?: boolean }).isTauri) }));
afterEach(() => { resetDevice(); invoke.mockReset(); });

describe('installed app', () => {
  it('reads and writes user folders through the app', async () => {
    useFakeDevice();
    vi.stubGlobal('isTauri', true);
    invoke.mockResolvedValueOnce(['id']).mockResolvedValueOnce('text').mockResolvedValueOnce(undefined);
    expect(await hasUsers()).toBe(true);
    expect(await readUserFile('id', 'account.json')).toBe('text');
    await writeUserFile('id', 'account.json', 'x');
    expect(invoke).toHaveBeenLastCalledWith('write_user_file', { id: 'id', file: 'account.json', contents: 'x' });
    invoke.mockResolvedValueOnce('');
    expect(await readUserFile('none', 'account.json')).toBeNull();
  });
  it('asks the app to delete the plain vault after encrypting it', async () => {
    useFakeDevice();
    await createAccount('a@b.co', '12345678');
    requireSignIn();
    vi.stubGlobal('isTauri', true);
    const saved = new Map<string, string>();
    invoke.mockImplementation(async (cmd: string, args?: { contents: string }) => {
      if (cmd === 'write_user_file') saved.set('v', args!.contents);
      return cmd === 'read_user_file' ? (saved.get('v') ?? '') : undefined;
    });
    const { signIn } = await import('../../lib/accounts/accounts');
    vi.stubGlobal('isTauri', false);
    await signIn('a@b.co', '12345678');
    vi.stubGlobal('isTauri', true);
    await migratePlainData({ newest: packVault(createBlankSupervisorState(), 'me@uriel.local'), browserKeys: [] });
    expect(invoke).toHaveBeenCalledWith('delete_plain_vault');
    expect(saved.get('v')).toContain('URIEL-VAULT-V3');
  });
});
