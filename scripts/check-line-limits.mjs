import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 100;
const EXTENSIONS = new Set(['.js', '.mjs', '.ts', '.tsx', '.css']);
const IGNORE_DIRS = new Set(['node_modules', 'dist', 'coverage', '.git', 'target', 'gen']);

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, results);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

const root = process.cwd();
const files = walk(root);
const violations = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/).length;
  if (lines > MAX_LINES) {
    violations.push({ file: path.relative(root, file), lines });
  }
}

if (violations.length > 0) {
  console.error(`Line limit (> ${MAX_LINES}) exceeded in ${violations.length} file(s):`);
  for (const v of violations.sort((a, b) => b.lines - a.lines)) {
    console.error(`  ${String(v.lines).padStart(4)} lines  ${v.file}`);
  }
  process.exit(1);
}

const testFilesCount = files.filter((f) => /[\\/]src[\\/]test[\\/]|\.(test|spec)\.[cm]?[jt]sx?$/.test(f)).length;
console.log(`OK: All ${files.length} JS/TS/TSX/CSS files (including ${testFilesCount} test files) are <= ${MAX_LINES} lines.`);
