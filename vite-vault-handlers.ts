import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { isSkeletonVault, seedVaultFromSkeleton } from './vite-vault-skeleton';

export const DEFAULT_VAULT_RELATIVE_PATH = 'store/vault.dsv';
const VAULT_FORMATS = new Set<unknown>(['URIEL-VAULT-V2', 'DSV-VAULT-V1']);

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function ensureDefaultVaultFile(storeDir: string, vaultFile: string): boolean {
  return seedVaultFromSkeleton(storeDir, vaultFile);
}

export function handleVaultGet(storeDir: string, vaultFile: string, res: ServerResponse): void {
  try {
    const createdDefault = ensureDefaultVaultFile(storeDir, vaultFile);
    const raw = fs.readFileSync(vaultFile, 'utf8').trim();
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!raw || isSkeletonVault(parsed)) {
      res.statusCode = 200;
      res.end(JSON.stringify({ exists: true, empty: true, createdDefault, path: DEFAULT_VAULT_RELATIVE_PATH, envelope: null }));
      return;
    }
    res.statusCode = 200;
    res.end(JSON.stringify({ exists: true, empty: false, createdDefault: false, path: DEFAULT_VAULT_RELATIVE_PATH, envelope: parsed }));
  } catch {
    res.statusCode = 422;
    res.end(JSON.stringify({ error: 'store/vault.dsv contains invalid JSON. Save a fresh vault to repair it.' }));
  }
}

export async function handleVaultPut(
  storeDir: string,
  vaultFile: string,
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const body = (await readBody(req)).trim();
    const parsed = JSON.parse(body);
    if (!parsed || !VAULT_FORMATS.has(parsed.format)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid vault: expected URIEL-VAULT-V2 (or legacy DSV-VAULT-V1).' }));
      return;
    }
    fs.mkdirSync(storeDir, { recursive: true });
    fs.writeFileSync(vaultFile, JSON.stringify(parsed, null, 2), 'utf8');
    res.statusCode = 200;
    res.end(JSON.stringify({ saved: true, path: DEFAULT_VAULT_RELATIVE_PATH, savedAt: parsed.savedAt }));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Malformed JSON body.' }));
  }
}

export function createVaultMiddleware(rootDir: string) {
  const storeDir = path.join(rootDir, 'store');
  const vaultFile = path.join(storeDir, 'vault.dsv');
  ensureDefaultVaultFile(storeDir, vaultFile);
  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    if (!req.url || !req.url.startsWith('/api/vault')) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'GET') {
      handleVaultGet(storeDir, vaultFile, res);
      return;
    }
    if (req.method === 'DELETE') {
      // Used once the old unencrypted vault has been moved into a user's encrypted folder.
      fs.rmSync(vaultFile, { force: true });
      res.end(JSON.stringify({ deleted: true }));
      return;
    }
    if (req.method === 'PUT') {
      await handleVaultPut(storeDir, vaultFile, req, res);
      return;
    }
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
  };
}
