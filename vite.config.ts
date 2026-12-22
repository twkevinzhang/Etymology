import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { etymonData } from './scripts/data-plugin.ts';

// `base: './'` keeps the build portable: it works from any sub-path (GitHub Pages included).
export default defineConfig({
  base: './',
  plugins: [react(), etymonData()],
  build: {
    chunkSizeWarningLimit: 2000,
    // Small font files would otherwise be packed into the CSS, which every visitor waits for.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
});
