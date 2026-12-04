import { defineConfig } from 'vitest/config';

/**
 * Unit and DOM tests for the widget.
 *
 * jsdom computes no layout: nothing here can say how tall the panel is, whether
 * the TextScaler's measurements are right on real content, or where an icon
 * actually paints. Those stay browser checks, and no test in this folder should
 * pretend to cover them. What jsdom can check is structure, state and the
 * invariants PLAN.md §4 turns into code rules: reversible in one click, no
 * network, no ARIA written onto the host page.
 */
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
    restoreMocks: true,
  },
});
