import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_KEY, authed, call, makeEnv } from '../cloudHelpers';

const VAULT = { format: 'DSV-VAULT-V1', version: 1, ciphertext: 'c2VhbGVk', iv: 'aXY=', salt: 'c2FsdA==', savedAt: '2026-12-21T09:00:00Z' };
const register = (email: string) => authed('/v1/register', { method: 'POST' }, email, AUTH_KEY);

afterEach(() => vi.useRealTimers());

describe('Functional — free cloud sync journey through the worker', () => {
  it('registers, syncs between devices for as long as needed, and erases on request', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const { env } = makeEnv();
    const email = 'traveller@uriel.app';

    expect((await call(env, register(email))).status).toBe(201);
    expect((await call(env, authed('/v1/vault', { method: 'PUT', body: JSON.stringify(VAULT) }, email))).status).toBe(200);
    expect((await call(env, authed('/v1/vault', {}, email))).body).toMatchObject({ envelope: VAULT });
    expect((await call(env, authed('/v1/vault', {}, email, 'x'.repeat(40)))).status).toBe(401);

    vi.setSystemTime(new Date('2028-06-01T00:00:00Z'));
    expect((await call(env, authed('/v1/vault', {}, email))).body).toMatchObject({ envelope: VAULT });

    expect((await call(env, authed('/v1/vault', { method: 'DELETE' }, email))).body).toMatchObject({ deleted: true });
    expect((await call(env, authed('/v1/vault', {}, email))).body).toMatchObject({ envelope: null });
  });

  it('keeps each person\'s vault separate', async () => {
    const { env } = makeEnv();
    await call(env, register('a@uriel.app'));
    await call(env, register('b@uriel.app'));
    await call(env, authed('/v1/vault', { method: 'PUT', body: JSON.stringify(VAULT) }, 'a@uriel.app'));
    expect((await call(env, authed('/v1/vault', {}, 'b@uriel.app'))).body).toMatchObject({ envelope: null });
  });
});
