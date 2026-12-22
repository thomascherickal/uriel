import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAccount, resetPin, signIn } from '../../lib/accounts/accounts';
import { newRecoveryCode, userId } from '../../lib/accounts/keys';
import { activeSession, requireSignIn, signedInEmail } from '../../lib/accounts/session';
import { hasUsers, readUserFile, writeUserFile } from '../../lib/accounts/userFiles';
import { resetDevice, useFakeDevice } from './memory';

afterEach(resetDevice);

describe('accounts', () => {
  it('creates, signs in and resets with the recovery code', async () => {
    const device = useFakeDevice();
    expect(await hasUsers()).toBe(false);
    await expect(createAccount('nope', '1234')).rejects.toThrow('valid email');
    await expect(createAccount('a@b.co', '12')).rejects.toThrow('4 digits');
    const code = await createAccount('a@b.co', '1234');
    expect(code).toMatch(/^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/);
    expect(await hasUsers()).toBe(true);
    await expect(createAccount('A@B.co ', '9999')).rejects.toThrow('already');
    await expect(signIn('other@b.co', '1234')).rejects.toThrow('No user');
    await expect(signIn('a@b.co', '0000')).rejects.toThrow('Wrong PIN');
    requireSignIn(false);
    expect(signedInEmail()).toBeNull();
    expect(() => activeSession()).toThrow('Sign in first');
    await signIn(' a@b.co ', '1234');
    expect(signedInEmail()).toBe('a@b.co');
    await expect(resetPin('a@b.co', 'AAAA-AAAA', '5678')).rejects.toThrow('does not match');
    await expect(resetPin('a@b.co', code, '56')).rejects.toThrow('4 digits');
    const next = await resetPin('a@b.co', code.toLowerCase().replaceAll('-', ' '), '5678');
    expect(next).not.toBe(code);
    await signIn('a@b.co', '5678');
    expect([...device.files.values()].join('')).not.toContain('a@b.co');
  });
  it('gives each user their own folder', async () => {
    const device = useFakeDevice();
    await createAccount('a@b.co', '1111');
    await createAccount('c@d.co', '2222');
    expect([...device.files.keys()].sort()).toEqual([`/api/users/${await userId('a@b.co')}/account.json`, `/api/users/${await userId('c@d.co')}/account.json`].sort());
    expect(newRecoveryCode()).not.toBe(newRecoveryCode());
  });
});

describe('user files without a local server', () => {
  it('falls back to the browser, and fails only when nothing can store', async () => {
    useFakeDevice();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>', { headers: { 'content-type': 'text/html' } })));
    await writeUserFile('ab', 'vault.dsv', 'x');
    expect(await readUserFile('ab', 'vault.dsv')).toBe('x');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await readUserFile('ab', 'vault.dsv')).toBe('x');
    expect(await hasUsers()).toBe(true);
    vi.stubGlobal('indexedDB', undefined);
    await expect(writeUserFile('ab', 'vault.dsv', 'y')).rejects.toThrow('Could not save');
    expect(await readUserFile('ab', 'vault.dsv')).toBeNull();
    expect(await hasUsers()).toBe(false);
  });
});
