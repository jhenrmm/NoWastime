import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(process.cwd(), 'src/youtube.ts'),
      output: {
        format: 'iife',
        entryFileNames: 'youtube.js',
      },
    },
  },
});
