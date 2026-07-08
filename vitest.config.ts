import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Dedicated Vitest configuration. Kept separate from vite.config.ts so the
// production build/dev server config (including its CSP nonce logic) is never
// touched by the test layer. The `@` path alias is mirrored here so source
// modules resolve identically under test.
//
// No Vite plugins are registered: Vitest transforms `.tsx` through esbuild,
// which honors `tsconfig.json` (`jsx: "react-jsx"`), so JSX compiles without
// @vitejs/plugin-react. Omitting the plugin also avoids a TypeScript friction
// between the project-level Vite types and the Vite copy bundled by Vitest.

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    // Components render into a DOM, so a global jsdom environment keeps every
    // test file uniform regardless of whether it exercises the DOM.
    environment: 'jsdom',
    // Explicit imports from 'vitest' are used everywhere (no globals) so the
    // existing `tsc --noEmit` lint step type-checks tests without extra
    // tsconfig gymnastics.
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'server/**/*.{test,spec}.ts'],
    // No CSS processing in tests — we assert behavior, not styling.
    css: false,
    // Clear mock call/return state between tests for isolation.
    clearMocks: true,
  },
});
