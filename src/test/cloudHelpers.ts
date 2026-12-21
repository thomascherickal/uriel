import cloudWorker, { type Env } from '../../cloud/worker';

export const AUTH_KEY = 'k'.repeat(40);
export const BASE = 'https://sync.uriel.app';

export function makeEnv(): { env: Env; store: Map<string, string> } {
  const store = new Map<string, string>();
  const env: Env = {
    URIEL_KV: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } },
  };
  return { env, store };
}

export function authed(path: string, init: RequestInit = {}, email = 'me@uriel.app', key = AUTH_KEY): Request {
  return new Request(`${BASE}${path}`, { ...init, headers: { 'x-uriel-email': email, authorization: `Bearer ${key}`, ...init.headers } });
}

export async function call(env: Env, req: Request): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await cloudWorker.fetch(req, env);
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}
