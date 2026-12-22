import type { VaultEnvelope } from '../../types';
import { parseVaultEnvelope } from '../vaultStore';
import { sealIfProtected } from '../accounts/sealed';

export async function saveVaultToDisk(
  envelope: VaultEnvelope,
  suggestedName = 'digital-supervisor-vault.dsv'
): Promise<{ method: 'fs-access' | 'download'; fileName: string }> {
  const serialized = JSON.stringify(await sealIfProtected(envelope), null, 2);
  const win = window as unknown as {
    showSaveFilePicker?: (opts: unknown) => Promise<{
      name: string;
      createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>;
    }>;
  };
  if (typeof win.showSaveFilePicker === 'function') {
    const handle = await win.showSaveFilePicker({
      suggestedName,
      types: [{ description: 'Uriel Vault (.dsv)', accept: { 'application/json': ['.dsv'] } }],
    });
    const writable = await handle.createWritable();
    await writable.write(serialized);
    await writable.close();
    return { method: 'fs-access', fileName: handle.name };
  }
  const blob = new Blob([serialized], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { method: 'download', fileName: suggestedName };
}

export async function loadVaultFromDisk(): Promise<VaultEnvelope> {
  const win = window as unknown as {
    showOpenFilePicker?: (opts: unknown) => Promise<Array<{ getFile: () => Promise<File> }>>;
  };
  if (typeof win.showOpenFilePicker === 'function') {
    const [handle] = await win.showOpenFilePicker({
      multiple: false,
      types: [{ description: 'Uriel Vault (.dsv)', accept: { 'application/json': ['.dsv', '.json'] } }],
    });
    const file = await handle.getFile();
    return parseVaultEnvelope(await file.text());
  }
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.dsv,.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }
      try {
        resolve(parseVaultEnvelope(await file.text()));
      } catch (err) {
        reject(err);
      }
    };
    input.click();
  });
}
