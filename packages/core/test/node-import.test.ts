// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Importing the npm entry must not touch the DOM.
 *
 * 0.3.x threw a ReferenceError at evaluation under SSR and Node test runners,
 * because config.ts read `document.currentScript` at module top level. Both the
 * source and the built file are checked: the build is what people install.
 */
describe('npm entry outside a browser', () => {
  it('source imports cleanly', async () => {
    expect(typeof document).toBe('undefined');
    const mod = await import('../src/index.js');
    expect(typeof mod.mount).toBe('function');
    expect(typeof mod.unmount).toBe('function');
  });

  const dist = fileURLToPath(new URL('../dist/index.js', import.meta.url));

  it.runIf(existsSync(dist))('dist/index.js imports cleanly', async () => {
    const mod = (await import(/* @vite-ignore */ pathToFileURL(dist).href)) as Record<
      string,
      unknown
    >;
    expect(typeof mod['mount']).toBe('function');
  });
});
