import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { createAiCliMiddleware } from '../../../vite-ai-cli';
import { createThomasDefaultState } from '../../data/presets';
import { createVaultActionHandlers } from '../../hooks/useVaultActions';
import type { AuthRecord } from '../../types';

function mockReq(method: string, url: string, body = ''): IncomingMessage {
  const s = Readable.from(body ? [Buffer.from(body)] : []) as unknown as IncomingMessage;
  s.method = method;
  s.url = url;
  return s;
}

function mockRes() {
  let out = '';
  const res = {
    statusCode: 200,
    setHeader: vi.fn(),
    end: vi.fn((chunk?: string) => { out = chunk ?? ''; }),
    body: () => JSON.parse(out),
  };
  return res as unknown as ServerResponse & { body: () => Record<string, unknown> };
}

describe('Functional Tests — Local AI CLI Bridge & Reset Persistence', () => {
  it('validates routes, HTTP methods, and request payloads on /api/ai-cli', async () => {
    const mw = createAiCliMiddleware();
    const next = vi.fn();
    await mw(mockReq('GET', '/other'), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);

    const r405 = mockRes();
    await mw(mockReq('GET', '/api/ai-cli'), r405, next);
    expect(r405.statusCode).toBe(405);

    const r400 = mockRes();
    await mw(mockReq('POST', '/api/ai-cli', JSON.stringify({ cli: 'unknown', prompt: '' })), r400, next);
    expect(r400.statusCode).toBe(400);

    const rBadJson = mockRes();
    await mw(mockReq('POST', '/api/ai-cli', '{invalid'), rBadJson, next);
    expect(rBadJson.statusCode).toBe(502);
  });

  it('resets slice state to defaults and flashes confirmation status', async () => {
    const state = createThomasDefaultState();
    const mutated = {
      ...state,
      focusSessions: [{ id: 'f1', targetType: 'project' as const, targetId: 'p1', targetLabel: 'Deep work', startedAt: '', completedAt: '', durationMinutes: 25, distractions: 0 }],
    };
    let latest = mutated;
    const setState = vi.fn((updater) => {
      latest = typeof updater === 'function' ? updater(latest) : updater;
    });
    const flashStatus = vi.fn();
    const handlers = createVaultActionHandlers({
      account: { email: 'me@uriel.local' } as AuthRecord, legacyPassword: null, state: mutated, setState, setLastSavedAt: vi.fn(), flashStatus,
    });
    await handlers.resetSlice('focus');
    expect(latest.focusSessions).toHaveLength(0);
    expect(flashStatus).toHaveBeenCalledWith('Reset focus to defaults');
  });
});
