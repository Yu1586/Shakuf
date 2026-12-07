/**
 * The build's source rewrites (tsup.config.ts): the host stylesheet is
 * minified on the way into dist/, and that must not change what it does.
 * Run `npm run build` first; this reads dist/index.js. The quote-aware
 * collapse itself is tested in build-config.test.ts, in a node environment
 * (tsup does not load under jsdom).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildHostStyles } from '../src/host/host-styles.js';

const DIST = resolve(__dirname, '../dist');

/** Comments out, whitespace collapsed the same way on both sides. */
const normal = (css: string): string =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/ ?([{};,>]) ?/g, '$1')
    .replace(/: /g, ':')
    .replace(/ !/g, '!')
    .replace(/;}/g, '}')
    .trim();

/** Every quoted string in the CSS outside comments (the cursor rules carry SVG data URIs). */
const quoted = (css: string): string[] => css.replace(/\/\*[\s\S]*?\*\//g, '').match(/"[^"]*"|'[^']*'/g) ?? [];

describe('host stylesheet: dist matches source', () => {
  beforeEach(() => {
    document.body.innerHTML = '<main><p>x</p></main>';
  });
  afterEach(() => {
    document.getElementById('shakuf-host-styles')?.remove();
    document.getElementById('shakuf-root')?.remove();
  });

  it.each([null, '.marquee, [data-keep]'])('motionExclude %s: same rules, quoted strings byte for byte', async (exclude) => {
    expect(existsSync(resolve(DIST, 'index.js')), 'run npm run build first').toBe(true);
    const dist = (await import(resolve(DIST, 'index.js'))) as typeof import('../src/index.js');
    const w = dist.mount({ motionExclude: exclude });
    const built = document.getElementById('shakuf-host-styles')!.textContent!;
    w.destroy();

    const source = buildHostStyles(exclude);
    expect(built.length).toBeLessThan(source.length);
    expect(normal(built)).toBe(normal(source));
    expect(quoted(built)).toEqual(quoted(source));
    expect(quoted(source).length).toBeGreaterThan(0);
  });
});

describe('dist/ is one file', () => {
  it('has no .css file and no sk- names left in the IIFE', () => {
    expect(readdirSync(DIST).filter((f) => f.endsWith('.css'))).toEqual([]);
    expect(readFileSync(resolve(DIST, 'shakuf.js'), 'utf8')).not.toMatch(/(--)?\bsk-[a-z]/);
  });
});
