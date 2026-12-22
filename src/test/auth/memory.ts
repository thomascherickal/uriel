import { vi } from 'vitest';
import { requireSignIn } from '../../lib/accounts/session';

function request(result: unknown) {
  const req = { result, onsuccess: null as null | (() => void) };
  queueMicrotask(() => req.onsuccess?.());
  return req;
}

/** A small in-memory IndexedDB: enough for get, put, delete and getAllKeys. */
export function fakeIdb(stores = new Map<string, Map<string, unknown>>()) {
  return {
    open(name: string) {
      const data = stores.get(name) ?? new Map<string, unknown>();
      stores.set(name, data);
      const store = {
        get: (k: string) => request(data.get(k)),
        put: (v: unknown, k: string) => request(data.set(k, v)),
        delete: (k: string) => request(data.delete(k)),
        getAllKeys: () => request([...data.keys()]),
      };
      const db = {
        objectStoreNames: { contains: () => false },
        createObjectStore: () => store,
        transaction: () => {
          const tx = { objectStore: () => store, oncomplete: null as null | (() => void) };
          queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.()));
          return tx;
        },
      };
      const req = { result: db, onupgradeneeded: null as null | (() => void), onsuccess: null as null | (() => void) };
      queueMicrotask(() => { req.onupgradeneeded?.(); req.onsuccess?.(); });
      return req;
    },
  };
}

const json = (body: string, status = 200) => new Response(body, { status, headers: { 'content-type': 'application/json' } });

/** The local server's /api/users and /api/vault routes, kept in a Map. */
export function fakeServer(files = new Map<string, string>()) {
  const fetch = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/users') return json(JSON.stringify([...new Set([...files.keys()].filter((k) => k.startsWith('/api/users/')).map((k) => k.split('/')[3]))]));
    if (init?.method === 'PUT') { files.set(url, String(init.body)); return json('{}'); }
    if (init?.method === 'DELETE') { files.delete(url); return json('{}'); }
    if (url === '/api/vault') {
      const raw = files.get(url);
      return json(JSON.stringify({ exists: true, empty: !raw, path: 'store/vault.dsv', envelope: raw ? JSON.parse(raw) : null }));
    }
    const found = files.get(url);
    return found ? json(found) : json('{}', 404);
  });
  return { files, fetch };
}

export function useFakeDevice() {
  const server = fakeServer();
  const stores = new Map<string, Map<string, unknown>>();
  vi.stubGlobal('fetch', server.fetch);
  vi.stubGlobal('indexedDB', fakeIdb(stores));
  return { ...server, stores };
}

export function resetDevice() {
  requireSignIn(false);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
}
