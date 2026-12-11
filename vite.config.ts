/// <reference types="vitest/config" />
import { crx } from '@crxjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { buildManifest, DEFAULT_WEBSITE_URL } from './manifest.config.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const manifest = buildManifest(env.VITE_WEBSITE_URL || DEFAULT_WEBSITE_URL);
  return {
    plugins: [react(), tailwindcss(), crx({ manifest })],
    server: {
      port: 5174,
      strictPort: true,
      cors: { origin: [/chrome-extension:\/\//] },
    },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
