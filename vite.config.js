import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5188, strictPort: true },
  build: { target: 'esnext', chunkSizeWarningLimit: 2500 },
  // One copy of the pattern library, or patterns from different packages stop
  // recognizing each other.
  resolve: { dedupe: ['@strudel/core', '@strudel/pattern', 'superdough', '@codemirror/state', '@codemirror/view'] },
});
