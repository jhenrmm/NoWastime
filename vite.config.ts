import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(process.cwd(), 'popup.html'),
        youtube: resolve(process.cwd(), 'src/youtube.ts'),
      },
      output: {
        entryFileNames: '[name].js',
      },
    },
  },
});
