import { defineConfig } from 'vite';

// Minimal: bundle `index.mjs`, which pulls in `consumer-a`, which imports
// `registerStyles` from `@emotion/utils@^1.4`. Under Yarn PnP with a duplicate
// `@emotion/utils@0.11` also in the tree (via consumer-b), Rolldown mis-resolves
// consumer-a's import to the 0.11 copy -> MISSING_EXPORT registerStyles.
export default defineConfig({
  build: {
    minify: false,
    rollupOptions: {
      input: 'index.mjs',
      // keep output readable
      output: { entryFileNames: 'out.js' },
    },
  },
});
