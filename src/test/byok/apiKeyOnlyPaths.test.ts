import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  if (f === 'test' || f === 'node_modules') return [];
  return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
});
const files = [...walk('src'), ...readdirSync('.').filter((f) => /^vite.*\.ts$/.test(f))];
const matches = (re: RegExp) => files.filter((f) => f !== 'src/lib/ai/byok.ts' && re.test(readFileSync(f, 'utf8')));

describe('every AI path is an API key, a local server or on-device AI', () => {
  it('scans real source files', () => expect(files.length).toBeGreaterThan(200));
  it('has no local CLI bridge file or route', () => {
    expect(existsSync('vite-ai-cli.ts')).toBe(false);
    expect(matches(/\/api\/ai-cli|createAiCliMiddleware|callLocalCliBridge|runLocalAiCli/)).toEqual([]);
  });
  it('never starts a child process or shell from app or dev-server code', () => {
    expect(matches(/child_process|execFile|execSync|\bspawn\(|(?<![.\w])exec\(/)).toEqual([]);
  });
  it('never offers a CLI or logged-in-app engine', () => {
    expect(matches(/['"`]cli:|Local CLI|claude -p|codex exec|gemini -p/i)).toEqual([]);
  });
  it('lint script and package scripts do not mention the bridge', () => {
    expect(readFileSync('package.json', 'utf8')).not.toMatch(/vite-ai-cli/);
  });
});
