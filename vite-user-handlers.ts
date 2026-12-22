import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const ROUTE = /^\/api\/users\/([0-9a-f]{32})\/(account\.json|vault\.dsv)$/;
const ALLOWED = new Set<unknown>(['URIEL-ACCOUNT-V1', 'URIEL-VAULT-V3']);

function reply(res: ServerResponse, status: number, body: string) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(body);
}

function save(file: string, req: IncomingMessage, res: ServerResponse): Promise<void> {
  return new Promise((done) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      try {
        // Only encrypted vaults and wrapped keys are ever written here.
        if (!ALLOWED.has(JSON.parse(body).format)) throw new Error('not encrypted');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, body, 'utf8');
        reply(res, 200, '{"saved":true}');
      } catch {
        reply(res, 400, '{"error":"Only encrypted Uriel files are accepted."}');
      }
      done();
    });
  });
}

/** One folder per user under store/users/: account.json and vault.dsv. */
export function createUserMiddleware(rootDir: string) {
  const users = path.join(rootDir, 'store', 'users');
  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    if (req.url === '/api/users') {
      reply(res, 200, JSON.stringify(fs.existsSync(users) ? fs.readdirSync(users) : []));
      return;
    }
    const match = ROUTE.exec(req.url ?? '');
    if (!match) return next();
    const file = path.join(users, match[1], match[2]);
    if (req.method === 'PUT') return save(file, req, res);
    if (fs.existsSync(file)) return reply(res, 200, fs.readFileSync(file, 'utf8'));
    reply(res, 404, '{"error":"Not found"}');
  };
}
