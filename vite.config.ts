import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vaultStorePlugin } from './vite-vault-plugin.ts';
import { htmlPartialsPlugin } from './vite-html-partials.ts';

// GitHub Pages serves the site from /<repo>/, so the workflow sets BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), htmlPartialsPlugin(), vaultStorePlugin()],
  server: { open: true },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
