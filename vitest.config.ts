import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Component tests (React in jsdom). The rule tests run on Node's own runner: npm run test:search.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.tsx'],
  },
});
