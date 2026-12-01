import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vaultStorePlugin } from './vite-vault-plugin.ts';
import { htmlPartialsPlugin } from './vite-html-partials.ts';

export default defineConfig({
  plugins: [react(), htmlPartialsPlugin(), vaultStorePlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
