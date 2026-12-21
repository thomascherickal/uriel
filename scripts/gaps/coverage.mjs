// Measures coverage across ALL source files (not only the gated include list).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function measureFullCoverage(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uriel-gaps-'));
  const args = [
    'vitest', 'run', '--coverage', '--coverage.reporter=json-summary', `--coverage.reportsDirectory=${dir}`,
    '--coverage.include=src/**/*.{ts,tsx}', '--coverage.include=cloud/**/*.ts', '--coverage.include=vite-*.ts',
    '--coverage.exclude=src/test/**', '--coverage.exclude=src/types/**', '--coverage.exclude=src/main.tsx',
    '--coverage.thresholds.lines=0', '--coverage.thresholds.functions=0',
    '--coverage.thresholds.branches=0', '--coverage.thresholds.statements=0',
  ];
  let testsFailed = false;
  try {
    execFileSync('npx', args, { cwd: root, stdio: 'pipe', maxBuffer: 64 * 1024 * 1024 });
  } catch {
    testsFailed = true;
  }
  const summaryFile = path.join(dir, 'coverage-summary.json');
  const summary = fs.existsSync(summaryFile) ? JSON.parse(fs.readFileSync(summaryFile, 'utf8')) : {};
  fs.rmSync(dir, { recursive: true, force: true });
  const files = Object.entries(summary)
    .filter(([file]) => file !== 'total')
    .map(([file, m]) => ({ file: path.relative(root, file), lines: m.lines.pct, branches: m.branches.pct, functions: m.functions.pct }))
    .filter((f) => f.lines < 100 || f.branches < 100 || f.functions < 100)
    .sort((a, b) => a.lines - b.lines);
  return { testsFailed, total: summary.total?.lines?.pct ?? 0, files };
}
