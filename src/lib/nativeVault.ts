import { invoke, isTauri } from '@tauri-apps/api/core';
import type { VaultEnvelope } from '../types';
import type { StoreVaultReadResult } from './vaultStore';

/** True inside the installed desktop or Android app, which has real files instead of a dev server. */
export const isNativeApp = () => isTauri();

export async function readNativeVault(parse: (raw: string) => VaultEnvelope): Promise<StoreVaultReadResult> {
  const [path, raw] = await invoke<[string, string]>('read_vault');
  const empty = !raw.trim();
  return { exists: !empty, empty, path, envelope: empty ? null : parse(raw) };
}

export async function writeNativeVault(envelope: VaultEnvelope): Promise<boolean> {
  await invoke('write_vault', { contents: JSON.stringify(envelope, null, 2) });
  return true;
}

function saveLink(event: MouseEvent) {
  const link = event.target as HTMLAnchorElement;
  if (!link.matches?.('a[download]') || !link.href.startsWith('blob:')) return;
  event.preventDefault();
  const name = link.download;
  // Read now: the caller releases the blob address right after clicking.
  void fetch(link.href)
    .then((res) => res.text())
    .then((contents) => invoke<string>('export_file', { name, contents }))
    .then((path) => window.alert(`Saved to ${path}`))
    .catch((err: unknown) => window.alert(`Could not save ${name}: ${String(err)}`));
}

/** App windows ignore download links, so save what they point to as a real file instead. */
export function installNativeDownloads(): () => void {
  document.addEventListener('click', saveLink, true);
  return () => document.removeEventListener('click', saveLink, true);
}
