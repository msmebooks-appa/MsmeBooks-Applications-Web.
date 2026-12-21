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
      '@brand': path.resolve(__dirname, 'src/shell/BrandAssets.tsx'),
      '@footer': path.resolve(__dirname, 'src/shell/GlobalFooter.tsx'),
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'recharts',
      'd3',
      'jspdf',
      'canvas-confetti',
      'i18next',
      'react-i18next',
      'qrcode',
      'jsqr',
      'jszip',
      'libphonenumber-js',
      '@google/genai',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
    ],
    esbuildOptions: {
      sourcemap: false,
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Keep Vite's preload & CJS interop helpers in vendor-react (always loaded)
          // so Rollup never hoists them into heavy on-demand chunks like vendor-pdf!
          if (
            id.includes('vite/preload-helper') ||
            id.includes('commonjsHelpers') ||
            id.includes('modulepreload-polyfill')
          ) {
            return 'vendor-react';
          }
          if (!id.includes('node_modules')) return;
          if (
            id.includes('react-dom') ||
            id.includes('/react/') ||
            id.includes('\\react\\') ||
            id.includes('scheduler')
          ) {
            return 'vendor-react';
          }
          if (id.includes('lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('recharts') || id.includes('d3-') || id.includes('/d3/') || id.includes('\\d3\\')) {
            return 'vendor-charts';
          }
          if (id.includes('firebase') || id.includes('@firebase')) {
            return 'vendor-firebase';
          }
          if (id.includes('jspdf') || id.includes('html2canvas') || id.includes('canvg')) {
            return 'vendor-pdf';
          }
          if (id.includes('@google/genai')) {
            return 'vendor-genai';
          }
          if (id.includes('i18next')) {
            return 'vendor-i18n';
          }
        },
      },
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
