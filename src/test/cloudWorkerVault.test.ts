import { beforeEach, describe, expect, it } from 'vitest';
import { authed, call, makeEnv } from './cloudHelpers';
import { MAX_VAULT_BYTES, type Env } from '../../cloud/worker';

let env: Env;
let store: Map<string, string>;

beforeEach(async () => {
  ({ env, store } = makeEnv());
  await call(env, authed('/v1/register', { method: 'POST' }));
});

describe('cloud worker — zero-knowledge vault storage', () => {
  it('stores and returns only DSV-VAULT-V1 ciphertext envelopes', async () => {
    expect((await call(env, authed('/v1/vault'))).body.envelope).toBeNull();
    const envelope = { format: 'DSV-VAULT-V1', ciphertext: 'abc' };
    const put = await call(env, authed('/v1/vault', { method: 'PUT', body: JSON.stringify(envelope) }));
    expect(put.body.saved).toBe(true);
    expect((await call(env, authed('/v1/vault'))).body.envelope).toEqual(envelope);
    expect(store.get('vault:me@uriel.app')).toContain('abc');
  });

  it('rejects plaintext, malformed JSON, oversize bodies and other methods', async () => {
    const put = (body: string) => call(env, authed('/v1/vault', { method: 'PUT', body }));
    expect((await put(JSON.stringify({ format: 'plain', goals: [] }))).status).toBe(400);
    expect((await put(JSON.stringify({ format: 'DSV-VAULT-V1' }))).status).toBe(400);
    expect((await put('{not json')).status).toBe(400);
    expect((await put('x'.repeat(MAX_VAULT_BYTES + 1))).status).toBe(413);
    expect((await call(env, authed('/v1/vault', { method: 'POST' }))).status).toBe(405);
  });

  it('lets a user erase their cloud copy', async () => {
    await call(env, authed('/v1/vault', { method: 'PUT', body: JSON.stringify({ format: 'DSV-VAULT-V1', ciphertext: 'abc' }) }));
    expect((await call(env, authed('/v1/vault', { method: 'DELETE' }))).body.deleted).toBe(true);
    expect((await call(env, authed('/v1/vault'))).body.envelope).toBeNull();
    expect(store.get('vault:me@uriel.app')).toBe('null');
  });
});
