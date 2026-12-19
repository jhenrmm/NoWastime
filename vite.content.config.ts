import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const contentScripts = ['youtube', 'instagram'];

export default defineConfig(({ mode }) => {
  if (!contentScripts.includes(mode)) {
    throw new Error(`Unknown content script: ${mode}`);
  }

  return {
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(process.cwd(), `src/${mode}.ts`),
        output: {
          format: 'iife',
          entryFileNames: `${mode}.js`,
        },
      },
    },
  };
});
