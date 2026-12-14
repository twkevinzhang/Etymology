import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { etymonData } from './scripts/data-plugin.ts';

// `base: './'` keeps the build portable: it works from any sub-path (GitHub Pages included).
export default defineConfig({
  base: './',
  plugins: [react(), etymonData()],
  build: { chunkSizeWarningLimit: 2000 },
});
