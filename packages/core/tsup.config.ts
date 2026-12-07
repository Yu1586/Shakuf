import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform as cssTransform } from 'lightningcss';
import { defineConfig } from 'tsup';

/**
 * Build for the widget: one IIFE for the script tag (`dist/shakuf.js`, the file
 * the size budget measures) and one ESM entry for bundlers (`dist/index.js`).
 *
 * One esbuild plugin, `shakufSource`, rewrites three things on the way in.
 * It is a single plugin with a single onLoad because esbuild runs only the
 * first matching onLoad for a file.
 *
 *  1. `ui/styles.ts`: the panel CSS is a template literal (never a `.css`
 *     import, which tsup would extract to a second file and break the one-file
 *     rule, H8). It is minified here with lightningcss for the widget's browser
 *     floor, Safari 14.1, Chrome 88 and Firefox 85. The targets matter: without
 *     them lightningcss rewrites `max-width` media queries to range syntax,
 *     which Safari before 16.4 ignores, and drops the `vh` fallback before `dvh`.
 *
 *  2. `host/host-styles.ts`: the stylesheet injected into the host page. Its
 *     CSS comments are stripped (they encode legal positions as rules and are
 *     worth keeping in the source, not in every visitor's download), and the
 *     whitespace in its template literals is collapsed. That collapse is
 *     quote-aware: the large-cursor rules carry SVG data URIs inside quotes,
 *     and those are left byte for byte. test/build.test.ts compares the
 *     stylesheet the built file injects with the one the source injects.
 *
 *  3. Every `sk-*` class and `--sk-*` custom property, in the CSS and in the
 *     TypeScript that uses it, becomes a one- or two-letter name. The map is
 *     built once, deterministically, from the source (most used first, then
 *     alphabetical), so the same source always gives the same output. The root
 *     wrapper class `sk` is left alone. A name built at runtime would escape
 *     this, so `onSuccess` fails the build if any `sk-` name survives in
 *     `dist/shakuf.js`.
 *
 * `onSuccess`, on both builds, also fails the build if `dist/` contains a
 * `.css` file.
 *
 * tsconfig.json deliberately leaves this file out (see its `//include`), so the
 * esbuild plugin shape below is typed by hand.
 */

const SRC = fileURLToPath(new URL('./src', import.meta.url));
const DIST = fileURLToPath(new URL('./dist', import.meta.url));

const version = (maj: number, min = 0): number => (maj << 16) | (min << 8);
/** The widget's browser floor (decision log, 2026-12-07 "Size spike"). */
const CSS_TARGETS = { safari: version(14, 1), chrome: version(88), firefox: version(85) };

// ---- 3. Short names ---------------------------------------------------------

const SK_NAME = /(--)?\bsk-([a-z][a-z0-9-]*)/g;

function listSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? listSources(join(dir, d.name)) : d.name.endsWith('.ts') ? [join(dir, d.name)] : [],
  );
}

function buildShortMap(): Map<string, string> {
  const counts = new Map<string, number>();
  for (const file of listSources(SRC)) {
    for (const m of readFileSync(file, 'utf8').matchAll(SK_NAME)) {
      counts.set(m[2]!, (counts.get(m[2]!) ?? 0) + 1);
    }
  }
  const names = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || (a < b ? -1 : 1));
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const map = new Map<string, string>();
  let n = 0;
  for (const name of names) {
    let short: string;
    do {
      short = n < 26 ? letters[n]! : letters[Math.floor(n / 26) - 1]! + letters[n % 26]!;
      n++;
    } while (short === 'sk'); // the root wrapper's own class
    map.set(name, short);
  }
  return map;
}

const SHORT = buildShortMap();
const shorten = (src: string): string =>
  src.replace(SK_NAME, (whole, dash: string | undefined, name: string) => {
    const short = SHORT.get(name);
    return short ? `${dash ?? ''}${short}` : whole;
  });

// ---- 1. Panel CSS -----------------------------------------------------------

const PANEL_CSS = /(PANEL_STYLES = )\/\* css \*\/ `([^`]*)`/;

function minifyPanelCss(src: string): string {
  const m = PANEL_CSS.exec(src);
  if (!m) throw new Error('ui/styles.ts: PANEL_STYLES template literal not found');
  if (m[2]!.includes('${')) throw new Error('ui/styles.ts: PANEL_STYLES must not interpolate');
  const css = cssTransform({ filename: 'panel.css', code: Buffer.from(m[2]!), minify: true, targets: CSS_TARGETS })
    .code.toString();
  return src.replace(PANEL_CSS, (_all, head: string) => `${head}${JSON.stringify(css)}`);
}

// ---- 2. Host CSS ------------------------------------------------------------

/**
 * Collapses CSS whitespace inside one template literal's raw text. Quoted
 * strings and `${…}` expressions are copied exactly; in the CSS between them,
 * runs of whitespace become one space, and the space next to `{ } ; ,` (never
 * significant there) goes. Exported for test/build.test.ts.
 */
export function collapseCssTemplate(raw: string): string {
  const plain = (css: string): string =>
    css.replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1').replace(/;}/g, '}').replace(/: /g, ':').replace(/ !/g, '!');
  let out = '';
  let from = 0;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]!;
    let end = -1;
    if (c === '"' || c === "'") end = raw.indexOf(c, i + 1);
    else if (c === '$' && raw[i + 1] === '{') end = raw.indexOf('}', i);
    else continue;
    if (end < 0) throw new Error(`host-styles.ts: unterminated ${c} in CSS`);
    out += plain(raw.slice(from, i)) + raw.slice(i, end + 1);
    from = i = end + 1;
    i--;
  }
  return (out + plain(raw.slice(from))).trim();
}

function minifyHostStyles(src: string): string {
  // CSS comments live inside template literals, so the JS minifier cannot see
  // them. Every one sits on its own between rules and none appears inside the
  // data URIs (checked when this strip was first added, 2026-10-10). Whole-line
  // JS comments go too, because some of them quote backticks, which would throw
  // the template scan below out of step.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  return code.replace(/`([^`]*)`/g, (_m, body: string) => '`' + collapseCssTemplate(body) + '`');
}

// ---- The plugin -------------------------------------------------------------

interface OnLoadResult {
  contents: string;
  loader: 'ts';
}

const shakufSource = {
  name: 'shakuf-source',
  setup(build: {
    onLoad(options: { filter: RegExp }, callback: (args: { path: string }) => Promise<OnLoadResult>): void;
  }) {
    build.onLoad({ filter: /[\\/]src[\\/].*\.ts$/ }, async (args) => {
      let contents = await readFile(args.path, 'utf8');
      if (/[\\/]ui[\\/]styles\.ts$/.test(args.path)) contents = minifyPanelCss(contents);
      if (/[\\/]host[\\/]host-styles\.ts$/.test(args.path)) contents = minifyHostStyles(contents);
      return { contents: shorten(contents), loader: 'ts' };
    });
  },
};

/** Fails the build on a `.css` file in `dist/`, or an `sk-` name the shortener missed. */
async function checkDist(): Promise<void> {
  const css = readdirSync(DIST).filter((f) => f.endsWith('.css'));
  if (css.length) throw new Error(`dist/ must not contain CSS (the widget is one file): ${css.join(', ')}`);
  const bundle = join(DIST, 'shakuf.js');
  if (!existsSync(bundle)) return; // the other build has not written it yet; its own check runs then
  const left = readFileSync(bundle, 'utf8').match(/(--)?\bsk-[a-z][a-z0-9-]*/g);
  if (left) throw new Error(`dist/shakuf.js still has sk- names: ${[...new Set(left)].join(', ')}`);
}

/**
 * Licence and disclaimer banner, kept by the minifier because it opens with /*!.
 *
 * Self-hosters are told to download dist/shakuf.js and serve it themselves, so
 * that file is the most-copied artefact this project produces. The disclaimer
 * sentence matches NOTICE; the version is read from package.json so it can
 * never drift.
 */
const { version: pkgVersion } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};
const BANNER = {
  js:
    `/*! Shakuf v${pkgVersion} | Apache-2.0 | (c) 2026 Yuval Rahamim | https://shakuf.yuvalrahamim.com\n` +
    ' * Adjusts display only. Does not ensure conformance with SI 5568 and does not replace making a site accessible. */',
};

export default defineConfig([
  // Script-tag build. This is the ~90% install path (WordPress, Wix, plain HTML).
  // Self-executing, no globals leaked beyond a single namespaced key.
  {
    entry: { shakuf: 'src/auto.ts' },
    format: ['iife'],
    globalName: '__A11yIL__',
    target: 'es2019',
    minify: true,
    sourcemap: true,
    clean: true,
    dts: false,
    outExtension: () => ({ js: '.js' }),
    esbuildPlugins: [shakufSource],
    banner: BANNER,
    onSuccess: checkDist,
  },
  // npm build, for bundlers (React/Vue wrappers in phase 2).
  {
    entry: { index: 'src/index.ts' },
    format: ['esm'],
    target: 'es2019',
    minify: false,
    sourcemap: true,
    clean: false,
    dts: true,
    esbuildPlugins: [shakufSource],
    banner: BANNER,
    onSuccess: checkDist,
  },
]);
