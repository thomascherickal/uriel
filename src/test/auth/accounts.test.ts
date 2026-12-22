import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAccount, resetPin, signIn } from '../../lib/accounts/accounts';
import { newResetPin, userId } from '../../lib/accounts/keys';
import { activeSession, requireSignIn, signedInEmail } from '../../lib/accounts/session';
import { hasUsers, readUserFile, writeUserFile } from '../../lib/accounts/userFiles';
import { resetDevice, useFakeDevice } from './memory';

afterEach(resetDevice);

describe('accounts', () => {
  it('creates, signs in and resets with the recovery code', async () => {
    const device = useFakeDevice();
    expect(await hasUsers()).toBe(false);
    await expect(createAccount('nope', '12345678')).rejects.toThrow('valid email');
    await expect(createAccount('a@b.co', '12')).rejects.toThrow('8 digits');
    const code = await createAccount('a@b.co', '12345678');
    expect(code).toMatch(/^\d{8}$/);
    expect(await hasUsers()).toBe(true);
    await expect(createAccount('A@B.co ', '99999999')).rejects.toThrow('already');
    await expect(signIn('other@b.co', '12345678')).rejects.toThrow('No user');
    await expect(signIn('a@b.co', '0000')).rejects.toThrow('Wrong PIN');
    requireSignIn(false);
    expect(signedInEmail()).toBeNull();
    expect(() => activeSession()).toThrow('Sign in first');
    await signIn(' a@b.co ', '12345678');
    expect(signedInEmail()).toBe('a@b.co');
    await expect(resetPin('a@b.co', code === '00000000' ? '00000001' : '00000000', '56785678')).rejects.toThrow('does not match');
    await expect(resetPin('a@b.co', code, '56')).rejects.toThrow('8 digits');
    const next = await resetPin('a@b.co', `${code.slice(0, 4)} ${code.slice(4)}`, '56785678');
    expect(next).not.toBe(code);
    await signIn('a@b.co', '56785678');
    expect([...device.files.values()].join('')).not.toContain('a@b.co');
  });
  it('gives each user their own folder', async () => {
    const device = useFakeDevice();
    await createAccount('a@b.co', '11111111');
    await createAccount('c@d.co', '22222222');
    expect([...device.files.keys()].sort()).toEqual([`/api/users/${await userId('a@b.co')}/account.json`, `/api/users/${await userId('c@d.co')}/account.json`].sort());
    expect(newResetPin()).not.toBe(newResetPin());
  });
});

describe('secret reset PINs', () => {
  it('redraws one that another user or the login PIN already has', async () => {
    const device = useFakeDevice();
    const draws = [1, 1, 2, 3];
    const real = crypto.getRandomValues.bind(crypto);
    vi.spyOn(crypto, 'getRandomValues').mockImplementation(((array: Uint8Array<ArrayBuffer>) => (array.length === 8 ? array.fill(draws.shift() ?? 4) : real(array))) as typeof crypto.getRandomValues);
    expect(await createAccount('a@b.co', '55555555')).toBe('11111111');
    expect(await createAccount('c@d.co', '22222222')).toBe('33333333');
    device.files.set(`/api/users/${'f'.repeat(32)}/vault.dsv`, '{}');
    expect(await createAccount('e@f.co', '55555555')).toBe('44444444');
  }, 20_000);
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
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
    expect(await hasUsers()).toBe(true);
    vi.stubGlobal('indexedDB', undefined);
    await expect(writeUserFile('ab', 'vault.dsv', 'y')).rejects.toThrow('Could not save');
    expect(await readUserFile('ab', 'vault.dsv')).toBeNull();
    expect(await hasUsers()).toBe(false);
  });
});
