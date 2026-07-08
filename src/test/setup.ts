import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

/**
 * Test environment setup (parameters/04_testing.md — Test Isolation &
 * Deterministic Behavior).
 *
 * - Registers jest-dom matchers (`toBeInTheDocument`, `toHaveTextContent`, …)
 *   as vitest assertions.
 * - Tears down rendered components after every test. @testing-library/react's
 *   automatic cleanup hooks onto a global `afterEach`, which is unavailable
 *   with `globals: false`; registering it here keeps every component test
 *   isolated without per-file boilerplate.
 * - Polyfills DOM APIs that jsdom does not implement but that production
 *   components call (e.g. `Element.scrollIntoView`), so behavior tests never
 *   throw on missing platform APIs.
 */

afterEach(() => {
  cleanup();
});

// jsdom does not implement scrollIntoView; AIAssistantView calls it on a ref.
// Provide a deterministic no-op so tests remain behavior-focused and stable.
if (
  typeof Element !== 'undefined' &&
  typeof Element.prototype.scrollIntoView !== 'function'
) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}
