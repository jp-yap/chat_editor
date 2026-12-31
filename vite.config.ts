import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const isStandalone = process.env.STANDALONE === '1';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: false,
  },
  ...(isStandalone
    ? {
        base: './',
        build: {
          outDir: 'dist-standalone',
          cssCodeSplit: false,
          assetsInlineLimit: 100_000_000,
          rollupOptions: {
            output: {
              format: 'iife',
              inlineDynamicImports: true,
              entryFileNames: 'bundle.js',
              assetFileNames: 'bundle.[ext]',
            },
          },
        },
      }
    : {}),
});
