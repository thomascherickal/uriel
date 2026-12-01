import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vaultStorePlugin } from './vite-vault-plugin.ts';

export default defineConfig({
  plugins: [react(), vaultStorePlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
