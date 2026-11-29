import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Single Vite build for the whole MsmeBooks website.
// Every page folder (home, about-us, pricing, ...) is imported from src/pages/*
// and lazy-loaded, so each page only downloads its own code and styles.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      'motion/react': path.resolve(__dirname, 'src/shims/motion-react.tsx'),
      motion: path.resolve(__dirname, 'src/shims/motion-react.tsx'),
      'framer-motion': path.resolve(__dirname, 'src/shims/motion-react.tsx'),
      '@vis.gl/react-google-maps': path.resolve(__dirname, 'src/shims/react-google-maps.tsx'),
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      sourcemap: false,
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
