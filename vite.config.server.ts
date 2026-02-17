import build from '@hono/vite-build/cloudflare-pages';
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  plugins: [
    build({
      entry: 'src/server/index.ts',
      outputDir: 'dist',
    }),
  ],
});
