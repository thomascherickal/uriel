import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const exec = vi.hoisted(() => ({ execFile: vi.fn() }));
vi.mock('node:child_process', () => ({ execFile: exec.execFile }));
import { createAiCliMiddleware, runLocalAiCli } from '../../../vite-ai-cli';

type Cb = (err: Error | null, stdout: string, stderr: string) => void;
function reply(err: Error | null, stdout = '', stderr = '') {
  exec.execFile.mockImplementationOnce((_b: string, _a: string[], _o: unknown, cb: Cb) => cb(err, stdout, stderr));
}
async function post(body: string, method = 'POST', url = '/api/ai-cli') {
  const req = Object.assign(new EventEmitter(), { url, method }) as unknown as IncomingMessage;
  let out = '';
  const res = { statusCode: 0, setHeader: vi.fn(), end: (c: string) => { out = c; } } as unknown as ServerResponse;
  const next = vi.fn();
  const done = createAiCliMiddleware()(req, res, next);
  req.emit('data', Buffer.from(body));
  req.emit('end');
  await done;
  return { status: res.statusCode, body: out ? JSON.parse(out) : null, next };
}

beforeEach(() => exec.execFile.mockReset());

describe('local AI CLI bridge', () => {
  it('runs each CLI with its own arguments and trims output', async () => {
    reply(null, ' hi \n'); expect(await runLocalAiCli('claude', 'q')).toBe('hi');
    reply(null, ''); expect(await runLocalAiCli('gemini', 'q')).toBe('No response from local CLI.');
    reply(null, 'x'); await runLocalAiCli('codex', 'q');
    expect(exec.execFile.mock.calls.map((c) => [c[0], c[1]])).toEqual([['claude', ['-p', 'q']], ['gemini', ['-p', 'q']], ['codex', ['exec', 'q']]]);
  });

  it('rejects with stderr, or the error message when stderr is empty', async () => {
    reply(new Error('boom'), '', ' bad flag ');
    await expect(runLocalAiCli('claude', 'q')).rejects.toThrow('bad flag');
    reply(new Error('boom'), '', '');
    await expect(runLocalAiCli('claude', 'q')).rejects.toThrow('boom');
  });

  it('routes only /api/ai-cli POSTs and validates input', async () => {
    expect((await post('{}', 'POST', '/other')).next).toHaveBeenCalled();
    const noUrl = Object.assign(new EventEmitter(), { method: 'POST' }) as unknown as IncomingMessage;
    const next = vi.fn();
    await createAiCliMiddleware()(noUrl, {} as ServerResponse, next);
    expect(next).toHaveBeenCalled();
    expect((await post('{}', 'GET')).status).toBe(405);
    expect((await post('{"cli":"vim","prompt":"x"}')).status).toBe(400);
    expect((await post('{"prompt":"x"}')).status).toBe(400);
    expect((await post('{"cli":"claude","prompt":"  "}')).status).toBe(400);
    expect((await post('{"cli":"claude"}')).status).toBe(400);
  });

  it('returns the CLI answer, or a 502 on failure', async () => {
    reply(null, 'answer');
    expect((await post('{"cli":"claude","prompt":"hi"}')).body).toMatchObject({ mode: 'local-cli', summary: 'answer', providerName: 'claude CLI (Local)' });
    reply(new Error('missing'), '', '');
    expect((await post('{"cli":"codex","prompt":"hi"}'))).toMatchObject({ status: 502, body: { error: 'missing' } });
    expect((await post('{bad json'))).toMatchObject({ status: 502 });
    exec.execFile.mockImplementationOnce(() => { throw 'odd'; });
    expect((await post('{"cli":"gemini","prompt":"hi"}')).body.error).toBe('Local CLI failed.');
  });
});
