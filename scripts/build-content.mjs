import { resolve } from 'node:path';
import { build } from 'vite';

const contentScripts = ['youtube', 'instagram'];

for (const name of contentScripts) {
  await build({
    configFile: false,
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(process.cwd(), `src/${name}.ts`),
        output: {
          format: 'iife',
          entryFileNames: `${name}.js`,
        },
      },
    },
  });
}
