import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const INCLUDE_RE = /<!--\s*@include\s+([^\s]+)\s*-->/g;

export function resolveHtmlIncludes(html: string, rootDir: string): string {
  return html.replace(INCLUDE_RE, (_match, relPath: string) => {
    const absPath = path.resolve(rootDir, relPath);
    return fs.readFileSync(absPath, 'utf8').trim();
  });
}

export function htmlPartialsPlugin(rootDir?: string): Plugin {
  let resolvedRoot = rootDir ?? process.cwd();
  return {
    name: 'digital-supervisor-html-partials',
    configResolved(config) {
      if (!rootDir) resolvedRoot = config.root;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return resolveHtmlIncludes(html, resolvedRoot);
      },
    },
  };
}
