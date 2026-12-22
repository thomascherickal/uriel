import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { createUserMiddleware } from '../../../vite-user-handlers';
import { createVaultMiddleware } from '../../../vite-vault-handlers';

const root = () => fs.mkdtempSync(path.join(os.tmpdir(), 'uriel-users-'));

async function call(mw: (a: IncomingMessage, b: ServerResponse, n: () => void) => Promise<void>, method: string, url?: string, payload?: string) {
  const req = Object.assign(new EventEmitter(), { method, url }) as IncomingMessage;
  let body = '';
  const res = { statusCode: 200, setHeader: vi.fn(), end: (c?: string) => { body += c ?? ''; } } as unknown as ServerResponse;
  const next = vi.fn();
  if (payload !== undefined) queueMicrotask(() => { req.emit('data', Buffer.from(payload)); req.emit('end'); });
  await mw(req, res, next);
  return { status: res.statusCode, body, next };
}

describe('local user server', () => {
  it('keeps one folder per user and accepts only encrypted files', async () => {
    const dir = root();
    const mw = createUserMiddleware(dir);
    const id = 'a'.repeat(32);
    const file = `/api/users/${id}/vault.dsv`;
    expect((await call(mw, 'GET', '/api/users')).body).toBe('[]');
    expect((await call(mw, 'GET', file)).status).toBe(404);
    expect((await call(mw, 'PUT', file, '{"format":"URIEL-VAULT-V2"}')).status).toBe(400);
    expect((await call(mw, 'PUT', file, '{"format":"URIEL-VAULT-V3"}')).status).toBe(200);
    expect((await call(mw, 'GET', file)).body).toContain('V3');
    expect((await call(mw, 'GET', '/api/users')).body).toBe(`["${id}"]`);
    expect((await call(mw, 'GET', '/api/users/../vault.dsv')).next).toHaveBeenCalled();
    expect((await call(mw, 'GET')).next).toHaveBeenCalled();
  });
  it('deletes the old plain vault on request', async () => {
    const dir = root();
    const mw = createVaultMiddleware(dir);
    expect((await call(mw, 'DELETE', '/api/vault')).body).toContain('deleted');
    expect(fs.existsSync(path.join(dir, 'store', 'vault.dsv'))).toBe(false);
  });
});
