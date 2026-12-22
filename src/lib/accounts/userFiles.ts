import { invoke, isTauri } from '@tauri-apps/api/core';
import { listIndexedDbKeys, readIndexedDbText, writeIndexedDbText } from './browserFiles';

export type UserFile = 'account.json' | 'vault.dsv';
const url = (id: string, file: UserFile) => `/api/users/${id}/${file}`;
const key = (id: string, file: UserFile) => `users/${id}/${file}`;

/** The file on disk, where the desktop app or the local server offers one. */
async function readDisk(id: string, file: UserFile): Promise<string | null> {
  try {
    if (isTauri()) return (await invoke<string>('read_user_file', { id, file })) || null;
    const res = await fetch(url(id, file));
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
    return await res.text();
  } catch { return null; }
}

async function writeDisk(id: string, file: UserFile, contents: string): Promise<boolean> {
  try {
    if (isTauri()) { await invoke('write_user_file', { id, file, contents }); return true; }
    const res = await fetch(url(id, file), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: contents });
    return res.ok && Boolean(res.headers.get('content-type')?.includes('application/json'));
  } catch { return false; }
}

export async function readUserFile(id: string, file: UserFile): Promise<string | null> {
  return (await readDisk(id, file)) ?? (await readIndexedDbText(key(id, file)).catch(() => null));
}

/** Saves to disk and to the browser's own storage; fails only when neither works. */
export async function writeUserFile(id: string, file: UserFile, contents: string): Promise<void> {
  const onDisk = await writeDisk(id, file, contents);
  const inBrowser = await writeIndexedDbText(key(id, file), contents).then(() => true, () => false);
  if (!onDisk && !inBrowser) throw new Error('Could not save your encrypted data on this device.');
}

/** Ids of every user on this device, on disk or in the browser. */
export async function listUsers(): Promise<string[]> {
  let onDisk: string[] = [];
  try {
    if (isTauri()) onDisk = await invoke<string[]>('list_users');
    else {
      const res = await fetch('/api/users');
      if (res.ok) onDisk = (await res.json()) as string[];
    }
  } catch { /* no local server: the browser list below decides */ }
  const inBrowser = (await listIndexedDbKeys().catch(() => [])).filter((k) => k.startsWith('users/')).map((k) => k.split('/')[1]);
  return [...new Set([...onDisk, ...inBrowser])];
}

export const hasUsers = async () => (await listUsers()).length > 0;
