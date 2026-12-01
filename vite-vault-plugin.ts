import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

export const DEFAULT_VAULT_RELATIVE_PATH = 'store/vault.dsv';

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function createVaultMiddleware(rootDir: string) {
  const storeDir = path.join(rootDir, 'store');
  const vaultFile = path.join(storeDir, 'vault.dsv');

  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void
  ): Promise<void> => {
    if (!req.url || !req.url.startsWith('/api/vault')) {
      next();
      return;
    }

    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'GET') {
      try {
        fs.mkdirSync(storeDir, { recursive: true });
        if (!fs.existsSync(vaultFile)) {
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              exists: false,
              empty: true,
              path: DEFAULT_VAULT_RELATIVE_PATH,
              envelope: null,
            })
          );
          return;
        }
        const raw = fs.readFileSync(vaultFile, 'utf8').trim();
        if (!raw) {
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              exists: true,
              empty: true,
              path: DEFAULT_VAULT_RELATIVE_PATH,
              envelope: null,
            })
          );
          return;
        }
        const parsed = JSON.parse(raw);
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            exists: true,
            empty: false,
            path: DEFAULT_VAULT_RELATIVE_PATH,
            envelope: parsed,
          })
        );
      } catch {
        res.statusCode = 422;
        res.end(
          JSON.stringify({
            error: 'store/vault.dsv contains invalid JSON. Save a fresh vault to repair it.',
          })
        );
      }
      return;
    }

    if (req.method === 'PUT') {
      try {
        const body = (await readBody(req)).trim();
        const parsed = JSON.parse(body);
        if (!parsed || parsed.format !== 'DSV-VAULT-V1') {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid DSV-VAULT-V1 envelope.' }));
          return;
        }
        fs.mkdirSync(storeDir, { recursive: true });
        fs.writeFileSync(vaultFile, JSON.stringify(parsed, null, 2), 'utf8');
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            saved: true,
            path: DEFAULT_VAULT_RELATIVE_PATH,
            savedAt: parsed.savedAt,
          })
        );
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Malformed JSON body.' }));
      }
      return;
    }

    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
  };
}

export function vaultStorePlugin(): Plugin {
  return {
    name: 'digital-supervisor-vault-store',
    configureServer(server) {
      server.middlewares.use(createVaultMiddleware(server.config.root));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createVaultMiddleware(server.config.root));
    },
  };
}
