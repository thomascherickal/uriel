import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { createVaultMiddleware, vaultStorePlugin } from '../../vite-vault-plugin';

function createMockRes() {
  let body = '';
  const headers: Record<string, string> = {};
  const res = {
    statusCode: 200,
    setHeader: (k: string, v: string) => {
      headers[k] = v;
    },
    end: (chunk?: string) => {
      if (chunk) body += chunk;
    },
    getBody: () => body,
    headers,
  };
  return res as unknown as ServerResponse & { getBody: () => string; headers: Record<string, string> };
}

function createMockReq(method: string, url: string, payload?: string): IncomingMessage {
  const ee = new EventEmitter() as IncomingMessage;
  ee.method = method;
  ee.url = url;
  if (payload !== undefined) {
    queueMicrotask(() => {
      ee.emit('data', Buffer.from(payload, 'utf8'));
      ee.emit('end');
    });
  }
  return ee;
}

describe('vite-vault-plugin', () => {
  it('handles GET, PUT, empty file, corrupt file, invalid method, and passthrough', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-vault-test-'));
    const mw = createVaultMiddleware(tmpRoot);
    const next = vi.fn();

    // Passthrough non-/api/vault
    await mw(createMockReq('GET', '/index.html'), createMockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);

    // GET when vault.dsv does not exist yet
    const res1 = createMockRes();
    await mw(createMockReq('GET', '/api/vault'), res1, next);
    expect(JSON.parse(res1.getBody())).toMatchObject({ exists: false, empty: true, envelope: null });

    // GET when vault.dsv is 0 bytes
    fs.writeFileSync(path.join(tmpRoot, 'store', 'vault.dsv'), '', 'utf8');
    const res2 = createMockRes();
    await mw(createMockReq('GET', '/api/vault'), res2, next);
    expect(JSON.parse(res2.getBody())).toMatchObject({ exists: true, empty: true, envelope: null });

    // PUT valid DSV-VAULT-V1
    const env = {
      format: 'DSV-VAULT-V1',
      salt: 's',
      iv: 'i',
      iterations: 310000,
      ciphertext: 'c',
      savedAt: '2026-12-01T16:00:00.000Z',
      ownerEmail: 'thomascherickal@gmail.com',
    };
    const res3 = createMockRes();
    await mw(createMockReq('PUT', '/api/vault', JSON.stringify(env)), res3, next);
    expect(res3.statusCode).toBe(200);
    expect(JSON.parse(res3.getBody()).saved).toBe(true);

    // GET valid vault.dsv
    const res4 = createMockRes();
    await mw(createMockReq('GET', '/api/vault'), res4, next);
    expect(JSON.parse(res4.getBody()).envelope).toEqual(env);

    // PUT invalid schema
    const res5 = createMockRes();
    await mw(createMockReq('PUT', '/api/vault', JSON.stringify({ format: 'WRONG' })), res5, next);
    expect(res5.statusCode).toBe(400);

    // PUT malformed JSON
    const res6 = createMockRes();
    await mw(createMockReq('PUT', '/api/vault', '{bad'), res6, next);
    expect(res6.statusCode).toBe(400);

    // GET corrupt file on disk
    fs.writeFileSync(path.join(tmpRoot, 'store', 'vault.dsv'), '{corrupt', 'utf8');
    const res7 = createMockRes();
    await mw(createMockReq('GET', '/api/vault'), res7, next);
    expect(res7.statusCode).toBe(422);

    // Unsupported method
    const res8 = createMockRes();
    await mw(createMockReq('DELETE', '/api/vault'), res8, next);
    expect(res8.statusCode).toBe(405);

    // Plugin hooks registration
    const plugin = vaultStorePlugin();
    const useDev = vi.fn();
    const usePreview = vi.fn();
    (plugin.configureServer as (s: unknown) => void)({
      config: { root: tmpRoot },
      middlewares: { use: useDev },
    });
    (plugin.configurePreviewServer as (s: unknown) => void)({
      config: { root: tmpRoot },
      middlewares: { use: usePreview },
    });
    expect(useDev).toHaveBeenCalledTimes(1);
    expect(usePreview).toHaveBeenCalledTimes(1);

    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });
});
