import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [solid()],
  server: { port: 5173 },
  build: {
    target: 'es2022',
    // Vite 8 bundles with Rolldown, which replaced Rollup's `manualChunks`
    // object with `codeSplitting.groups`.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'solid-vendor',
              test: /node_modules[\\/](?:\.bun[\\/])?(?:solid-js|@solidjs[\\/+]|@tanstack[\\/+]solid-query)/,
            },
            { name: 'ui-vendor', test: /packages[\\/]ui[\\/]/ },
          ],
        },
      },
    },
  },
});
