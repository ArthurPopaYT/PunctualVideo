import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    // three.js + post-processing + the baked Arad OSM data live in one lazily-imported chunk
    // (~270 kB gzip) loaded only for the DroneScrollHero section; the main bundle stays ~95 kB gzip.
    chunkSizeWarningLimit: 1000,
  },
});
