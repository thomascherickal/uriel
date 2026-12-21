import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { createVaultMiddleware, vaultStorePlugin } from '../../vite-vault-plugin';

function mockRes() {
  let body = '';
  return {
    statusCode: 200,
    setHeader: vi.fn(),
    end: (chunk?: string) => { if (chunk) body += chunk; },
    getBody: () => body,
  } as unknown as ServerResponse & { getBody: () => string };
}

function mockReq(method: string, url: string, payload?: string): IncomingMessage {
  const ee = new EventEmitter() as IncomingMessage;
  ee.method = method;
  ee.url = url;
  if (payload !== undefined) {
    queueMicrotask(() => { ee.emit('data', Buffer.from(payload, 'utf8')); ee.emit('end'); });
  }
  return ee;
}

describe('vite-vault-plugin', () => {
  it('handles GET, PUT, empty/corrupt files, invalid methods, and hooks', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-vault-'));
    const mw = createVaultMiddleware(tmp);
    const next = vi.fn();

    await mw(mockReq('GET', '/index.html'), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);

    const r1 = mockRes();
    await mw(mockReq('GET', '/api/vault'), r1, next);
    expect(fs.existsSync(path.join(tmp, 'store', 'vault.dsv'))).toBe(true);
    expect(JSON.parse(r1.getBody())).toMatchObject({ exists: true, empty: true });

    fs.rmSync(path.join(tmp, 'store', 'vault.dsv'));
    const r2 = mockRes();
    await mw(mockReq('GET', '/api/vault'), r2, next);
    expect(fs.existsSync(path.join(tmp, 'store', 'vault.dsv'))).toBe(true);
    expect(JSON.parse(r2.getBody())).toMatchObject({ exists: true, empty: true, createdDefault: true });

    const legacy = { format: 'DSV-VAULT-V1', salt: 's', iv: 'i', iterations: 310000, ciphertext: 'c', savedAt: '2026-12-01', ownerEmail: 'a@b.com' };
    const r3a = mockRes();
    await mw(mockReq('PUT', '/api/vault', JSON.stringify(legacy)), r3a, next);
    expect(r3a.statusCode).toBe(200);
    const env = { format: 'URIEL-VAULT-V2', savedAt: '2026-12-21', ownerEmail: 'me@uriel.local', state: { theme: 'dark' } };
    const r3 = mockRes();
    await mw(mockReq('PUT', '/api/vault', JSON.stringify(env)), r3, next);
    expect(r3.statusCode).toBe(200);

    const r4 = mockRes();
    await mw(mockReq('GET', '/api/vault'), r4, next);
    expect(JSON.parse(r4.getBody()).envelope).toEqual(env);

    const r5 = mockRes();
    await mw(mockReq('PUT', '/api/vault', JSON.stringify({ format: 'BAD' })), r5, next);
    expect(r5.statusCode).toBe(400);

    const r6 = mockRes();
    await mw(mockReq('PUT', '/api/vault', '{bad'), r6, next);
    expect(r6.statusCode).toBe(400);

    fs.writeFileSync(path.join(tmp, 'store', 'vault.dsv'), '{corrupt', 'utf8');
    const r7 = mockRes();
    await mw(mockReq('GET', '/api/vault'), r7, next);
    expect(r7.statusCode).toBe(422);

    const r8 = mockRes();
    await mw(mockReq('DELETE', '/api/vault'), r8, next);
    expect(r8.statusCode).toBe(405);

    const plugin = vaultStorePlugin();
    const useDev = vi.fn();
    const usePrev = vi.fn();
    (plugin.configureServer as (s: unknown) => void)({ config: { root: tmp }, middlewares: { use: useDev } });
    (plugin.configurePreviewServer as (s: unknown) => void)({ config: { root: tmp }, middlewares: { use: usePrev } });
    expect(useDev).toHaveBeenCalledTimes(2);
    expect(usePrev).toHaveBeenCalledTimes(2);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
