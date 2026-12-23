import type { Plugin } from 'vite';
import { createVaultMiddleware, DEFAULT_VAULT_RELATIVE_PATH } from './vite-vault-handlers.ts';
import { createUserMiddleware } from './vite-user-handlers.ts';

export { createVaultMiddleware, DEFAULT_VAULT_RELATIVE_PATH };

export function vaultStorePlugin(): Plugin {
  return {
    name: 'digital-supervisor-vault-store',
    configureServer(server) {
      server.middlewares.use(createUserMiddleware(server.config.root));
      server.middlewares.use(createVaultMiddleware(server.config.root));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createUserMiddleware(server.config.root));
      server.middlewares.use(createVaultMiddleware(server.config.root));
    },
  };
}
