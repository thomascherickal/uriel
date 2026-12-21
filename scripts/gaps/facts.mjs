// Loads live counts from the TypeScript data catalogs through Vite's SSR loader.
import { createServer } from 'vite';

export async function loadFacts() {
  const server = await createServer({ configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false } });
  try {
    const ai = await server.ssrLoadModule('/src/data/presets/aiDefaults.ts');
    const mcp = await server.ssrLoadModule('/src/data/mcpCatalog.ts');
    const roles = await server.ssrLoadModule('/src/data/presets/catalog/index.ts');
    const providers = ai.createDefaultAiProviders();
    const connectors = mcp.createDefaultMcpConnectors();
    return {
      providers,
      aiCount: providers.length,
      mcpCount: connectors.length,
      connectors,
      roleCount: roles.ALL_250_ROLE_PRESETS.length,
      roleCategoryCount: new Set(roles.ALL_250_ROLE_PRESETS.map((r) => r.category)).size,
    };
  } finally {
    await server.close();
  }
}
