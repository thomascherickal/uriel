import { execFile } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type LocalCliId = 'claude' | 'gemini' | 'codex';

const CLI_ARGS: Record<LocalCliId, { bin: string; args: (prompt: string) => string[] }> = {
  claude: { bin: 'claude', args: (prompt) => ['-p', prompt] },
  gemini: { bin: 'gemini', args: (prompt) => ['-p', prompt] },
  codex: { bin: 'codex', args: (prompt) => ['exec', prompt] },
};

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function runLocalAiCli(cli: LocalCliId, prompt: string): Promise<string> {
  const spec = CLI_ARGS[cli];
  return new Promise((resolve, reject) => {
    execFile(spec.bin, spec.args(prompt), { timeout: 30_000, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) { reject(new Error(stderr?.trim() || err.message)); return; }
      resolve(stdout.trim() || 'No response from local CLI.');
    });
  });
}

export function createAiCliMiddleware() {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    if (!req.url || !req.url.startsWith('/api/ai-cli')) { next(); return; }
    res.setHeader('Content-Type', 'application/json');
    if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ error: 'Method not allowed' })); return; }
    try {
      const parsed = JSON.parse((await readBody(req)).trim()) as { cli?: string; prompt?: string };
      const cli = parsed.cli as LocalCliId;
      if (!cli || !(cli in CLI_ARGS) || !parsed.prompt?.trim()) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid cli or empty prompt.' }));
        return;
      }
      const summary = await runLocalAiCli(cli, parsed.prompt.trim());
      res.statusCode = 200;
      res.end(JSON.stringify({ providerName: `${cli} CLI (Local)`, mode: 'local-cli', generatedAt: new Date().toISOString(), summary }));
    } catch (error) {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Local CLI failed.' }));
    }
  };
}
