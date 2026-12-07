/**
 * Characterisation suite, part 3: the script-tag entry (`src/auto.ts`) and
 * `window.shakuf`, plus storage that is unavailable from the first probe.
 *
 * Every test here loads a fresh module graph: `config.ts` captures
 * `document.currentScript` once, at evaluation, and `storage.ts` caches its
 * probe per page. `load()` stubs `currentScript` with a real `<script>` carrying
 * the `data-*` attributes, resets the module registry and imports `auto.ts`,
 * which is exactly what a browser does when it runs the classic script.
 *
 * Kept in its own file so the module churn cannot leak into the static-import
 * suites (Vitest isolates files).
 *
 * See characterisation.test.ts for the `CHANGES IN REBUILD` and `KNOWN ISSUE`
 * markers.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShakufApi } from '../src/auto.js';
import type { A11yWidget } from '../src/widget.js';
import { accent, announced, hostAttrs, isOpen, launcher, panel, placed, root, shadow, sk, STORAGE_KEY, toggle } from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

type WidgetModule = typeof import('../src/widget.js');

const graphs: WidgetModule[] = [];

/** Runs the script-tag entry as a browser would, with `attrs` on the tag (or no tag at all). */
async function load(attrs: Record<string, string> | null): Promise<WidgetModule> {
  let script: HTMLScriptElement | null = null;
  if (attrs) {
    script = document.createElement('script');
    script.src = 'https://cdn.example/shakuf.js';
    for (const [k, v] of Object.entries(attrs)) script.setAttribute(k, v);
    document.head.appendChild(script);
  }
  Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
  vi.resetModules();
  try {
    await import('../src/auto.js');
  } finally {
    delete (document as unknown as Record<string, unknown>).currentScript;
  }
  const mod = await import('../src/widget.js');
  graphs.push(mod);
  return mod;
}

/** The instance the script-tag entry mounted (the singleton of that graph). */
function instanceOf(mod: WidgetModule): A11yWidget {
  return mod.mount();
}


const warnings = (): string[] => vi.mocked(console.warn).mock.calls.map((c) => String(c[0]));

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('dir');
  document.body.innerHTML = HOST_PAGE;
  localStorage.clear();
  sessionStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  try {
    window.shakuf?.destroy();
  } catch {
    /* already gone */
  }
  for (const g of graphs.splice(0)) g.unmount();
  delete window.shakuf;
  for (const id of ['shakuf-root', 'shakuf-live', 'shakuf-host-styles']) document.getElementById(id)?.remove();
  document.head.querySelectorAll('script').forEach((s) => s.remove());
  document.body.innerHTML = '';
});

// ---------------------------------------------------------------------------
// data-* attributes (W-077, W-078, W-088, W-102 to W-115, W-133 to W-137)
// ---------------------------------------------------------------------------

describe('script tag: data-* attributes', () => {
  // CHANGES IN REBUILD: default accent #0b5fff → #007C80 (Q3); a new data-theme key (Q13.7); placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('a bare tag mounts with every default and says nothing', async () => {
    const mod = await load({});
    const w = instanceOf(mod);
    expect(warnings()).toEqual([]);
    expect(placed()).toBe('bottom-right 20px');
    expect(root().parentElement).toBe(document.body);
    expect(accent()).toBe('#007C80');
    expect(sk().hasAttribute('data-theme')).toBe(false);
    expect(launcher().hidden).toBe(false);
    expect(w.lang).toBe('he');
    w.open();
    expect(shadow().querySelector('.sk-missing')).not.toBeNull();
    expect(shadow().querySelector('.sk-by a')?.getAttribute('href')).toBe('https://shakuf.yuvalrahamim.com');
    expect(document.getElementById('shakuf-host-styles')!.textContent).not.toContain(':not(:is(');
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('every attribute, valid, is read and applied (values trimmed)', async () => {
    document.body.insertAdjacentHTML('beforeend', '<div id="app"></div>');
    const mod = await load({
      'data-position': ' top-start ',
      'data-offset': ' 32 ',
      'data-statement-url': '/a11y',
      'data-coordinator-name': ' דנה ',
      'data-coordinator-phone': '03-1234567',
      'data-coordinator-email': 'a11y@example.com',
      'data-accent': '#1E4FD8',
      'data-by-url': 'https://agency.example/',
      'data-by-name': 'Agency',
      'data-mount': '#app',
      'data-motion-exclude': '.marquee',
      'data-lang': 'en',
      'data-hidden': '',
    });
    const w = instanceOf(mod);
    expect(warnings()).toEqual([]);
    expect(placed()).toBe('top-start 32px');
    expect(root().parentElement).toBe(document.getElementById('app'));
    expect(accent()).toBe('#1E4FD8');
    expect(launcher().hidden).toBe(true);
    expect(w.lang).toBe('en');
    expect(root().dir).toBe('ltr');
    expect(document.getElementById('shakuf-host-styles')!.textContent).toContain(
      ':not(:is(.marquee)):not(:is(.marquee) *)',
    );
    w.open();
    const info = shadow().querySelectorAll('.sk-view')[4]!;
    expect(Array.from(info.querySelectorAll('.sk-ir')).map((r) => r.textContent)).toEqual([
      "This site's accessibility statement",
      'Accessibility coordinator: דנה',
      'Phone: 03-1234567',
      'Email: a11y@example.com',
    ]);
    // Relative URLs are resolved against the page and stored absolute.
    expect(info.querySelector('a')!.getAttribute('href')).toBe(new URL('/a11y', document.baseURI).href);
    const product = shadow().querySelector('.sk-by a')!;
    expect([product.textContent, product.getAttribute('href')]).toEqual(['Agency', 'https://agency.example/']);
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1); default accent #0b5fff → #007C80 (Q3)
  it.each([
    ['data-position', 'middle', '[shakuf] position ignored: middle'],
    ['data-offset', '-5', '[shakuf] offset ignored: -5'],
    ['data-offset', '201', '[shakuf] offset ignored: 201'],
    ['data-offset', '12px', '[shakuf] offset ignored: 12px'],
    ['data-accent', 'red', '[shakuf] accent ignored: red'],
    ['data-accent', '#12345', '[shakuf] accent ignored: #12345'],
    ['data-statement-url', 'javascript:alert(1)', '[shakuf] statement-url ignored: javascript:alert(1)'],
    ['data-by-url', 'vbscript:x', '[shakuf] by-url ignored: vbscript:x'],
    ['data-mount', '##', '[shakuf] data-mount is not a valid CSS selector: ##'],
    ['data-mount', '#missing', '[shakuf] data-mount matched no element: #missing. Falling back to <body>.'],
    ['data-motion-exclude', 'x} body{display:none', '[shakuf] data-motion-exclude may not contain braces: x} body{display:none'],
    ['data-motion-exclude', '[[', '[shakuf] data-motion-exclude is not a valid CSS selector: [['],
  ])('%s="%s" warns "%s" and falls back to the default', async (attr, value, message) => {
    const mod = await load({ [attr]: value });
    const w = instanceOf(mod);
    expect(warnings()).toEqual([message]);
    expect(placed()).toBe('bottom-right 20px');
    expect(root().parentElement).toBe(document.body);
    expect(accent()).toBe('#007C80');
    expect(document.getElementById('shakuf-host-styles')!.textContent).not.toContain(':not(:is(');
    w.open();
    expect(Array.from(shadow().querySelectorAll('a')).some((a) => /^(javascript|vbscript):/.test(a.getAttribute('href') ?? ''))).toBe(false);
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it.each(['bottom-right', 'bottom-left', 'top-right', 'top-left', 'bottom-start', 'bottom-end', 'top-start', 'top-end'])(
    'data-position="%s" is accepted',
    async (position) => {
      const mod = await load({ 'data-position': position });
      instanceOf(mod);
      expect(placed()).toBe(`${position} 20px`);
      expect(warnings()).toEqual([]);
    },
  );

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it.each([
    ['0', 0],
    ['200', 200],
    ['7.5', 7.5],
  ])('data-offset="%s" is accepted as %d', async (raw, n) => {
    const mod = await load({ 'data-offset': raw });
    instanceOf(mod);
    expect(placed()).toBe(`bottom-right ${n}px`);
    expect(warnings()).toEqual([]);
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1); default accent #0b5fff → #007C80 (Q3)
  it('empty and whitespace-only values count as absent, silently', async () => {
    const mod = await load({ 'data-position': '', 'data-accent': '   ', 'data-offset': '', 'data-lang': ' ' });
    const w = instanceOf(mod);
    expect(warnings()).toEqual([]);
    expect(placed()).toBe('bottom-right 20px');
    expect(accent()).toBe('#007C80');
  });

  it.each([
    ['', true],
    ['true', true],
    ['false', false],
    [' false ', false],
    ['FALSE', true],
    ['0', true],
    ['no', true],
  ])('data-hidden="%s" → hidden %s', async (value, hidden) => {
    await load({ 'data-hidden': value });
    expect(launcher().hidden).toBe(hidden);
    expect(window.shakuf!.hidden).toBe(hidden);
  });

  // NEW IN PHASE 8: data-z-index (principle 17, Phase 3 gate)
  it('data-z-index="1000" sets the host stacking level; a bad value warns once and keeps 2147483000', async () => {
    await load({ 'data-z-index': ' 1000 ' });
    expect(root().style.zIndex).toBe('1000');
    expect(warnings()).toEqual([]);
    window.shakuf!.destroy();
    await load({ 'data-z-index': 'top' });
    expect(root().style.zIndex).toBe('2147483000');
    expect(warnings()).toEqual(['[shakuf] z-index ignored: top']);
  });

  it('data-hidden absent → shown', async () => {
    await load({ 'data-position': 'top-left' });
    expect(launcher().hidden).toBe(false);
  });

  it.each([
    ['en', 'he', 'en'],
    ['EN-us', 'he', 'en'],
    ['he', 'en', 'he'],
    ['xx', 'en', 'en'],
  ])('data-lang="%s" on a <html lang="%s"> page → %s', async (value, page, expected) => {
    document.documentElement.lang = page;
    await load({ 'data-lang': value });
    expect(window.shakuf!.lang).toBe(expected);
    expect(warnings()).toEqual([]);
  });

  it('a recognised data-lang stops the widget following <html lang>; an unrecognised one does not', async () => {
    await load({ 'data-lang': 'he' });
    document.documentElement.lang = 'en';
    await settle();
    expect(window.shakuf!.lang).toBe('he');
    window.shakuf!.destroy();

    document.documentElement.lang = 'he';
    await load({ 'data-lang': 'xx' });
    document.documentElement.lang = 'en';
    await settle();
    expect(window.shakuf!.lang).toBe('en');
  });

  it('data-inline="#stage" renders the panel in the stage with no launcher (inline mode)', async () => {
    document.body.insertAdjacentHTML('beforeend', '<div id="stage"></div>');
    await load({ 'data-inline': ' #stage ' });
    expect(warnings()).toEqual([]);
    expect(root().parentElement).toBe(document.getElementById('stage'));
    expect(shadow().querySelector('.sk > button')).toBeNull();
    expect(panel()!.hidden).toBe(false);
  });

  it('there is no data-* for initialPrefs', async () => {
    await load({ 'data-initial-prefs': '{"contrast":1}' });
    expect(window.shakuf!.getPrefs()).toEqual({});
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1); default accent #0b5fff → #007C80 (Q3)
  it('no document.currentScript (module script, injected tag): one warning, every data-* ignored (W-088, W-133)', async () => {
    const stray = document.createElement('script');
    stray.src = 'https://cdn.example/shakuf.js';
    stray.setAttribute('data-position', 'top-left');
    stray.setAttribute('data-accent', '#123456');
    document.head.appendChild(stray);
    const mod = await load(null);
    expect(warnings()).toEqual([
      '[shakuf] document.currentScript is unavailable, so data-* options on the script tag are ignored. Load the widget with a classic <script defer> tag, or pass options to mount().',
    ]);
    instanceOf(mod);
    expect(placed()).toBe('bottom-right 20px');
    expect(accent()).toBe('#007C80');
  });

  it('the npm entry never warns about currentScript', async () => {
    Object.defineProperty(document, 'currentScript', { value: null, configurable: true });
    vi.resetModules();
    try {
      const npm = await import('../src/index.js');
      graphs.push(npm as unknown as WidgetModule);
      npm.mount();
    } finally {
      delete (document as unknown as Record<string, unknown>).currentScript;
    }
    expect(warnings()).toEqual([]);
    expect(window.shakuf).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Boot timing (W-090)
// ---------------------------------------------------------------------------

describe('script tag: boot', () => {
  it('while the document is loading, waits for DOMContentLoaded', async () => {
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true });
    try {
      await load({});
      expect(document.getElementById('shakuf-root')).toBeNull();
      expect(window.shakuf).toBeUndefined();
    } finally {
      delete (document as unknown as Record<string, unknown>).readyState;
    }
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(document.getElementById('shakuf-root')).not.toBeNull();
    expect(window.shakuf).toBeDefined();
  });

  it('otherwise mounts synchronously during the import', async () => {
    await load({});
    expect(document.getElementById('shakuf-root')).not.toBeNull();
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('a second copy of the script does not double-mount: it logs and leaves the first in charge (W-089, W-139)', async () => {
    await load({ 'data-position': 'top-left' });
    const first = window.shakuf!;
    await load({ 'data-position': 'bottom-right' });

    expect(document.querySelectorAll('#shakuf-root')).toHaveLength(1);
    expect(document.querySelectorAll('#shakuf-host-styles')).toHaveLength(1);
    const errors = vi.mocked(console.error).mock.calls;
    expect(errors).toHaveLength(1);
    expect(errors[0]![0]).toBe('[shakuf] mount failed:');
    expect((errors[0]![1] as Error).message).toBe('[shakuf] Widget already mounted on this page.');
    expect(window.shakuf).toBe(first);
    first.open();
    expect(isOpen()).toBe(true);
    expect(placed()).toBe('top-left 20px');
  });

  it('a failure inside mount() is logged, not thrown into the host page', async () => {
    const body = document.body;
    document.documentElement.removeChild(body);
    try {
      await expect(load({})).resolves.toBeDefined();
    } finally {
      document.documentElement.appendChild(body);
    }
    const errors = vi.mocked(console.error).mock.calls;
    expect(errors[0]![0]).toBe('[shakuf] mount failed:');
    expect((errors[0]![1] as Error).message).toMatch(/^\[shakuf\] mount\(\) called before <body> exists\./);
    expect(window.shakuf).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// window.shakuf (W-118, W-119)
// ---------------------------------------------------------------------------

describe('window.shakuf', () => {
  it('has exactly these members', async () => {
    await load({});
    expect(Object.keys(window.shakuf!).sort()).toEqual([
      'close',
      'destroy',
      'getPrefs',
      'hidden',
      'hide',
      'lang',
      'open',
      'reset',
      'setLanguage',
      'setPrefs',
      'show',
      'toggle',
    ]);
    expect(Object.getOwnPropertyDescriptor(window.shakuf, 'hidden')?.get).toBeTypeOf('function');
    expect(Object.getOwnPropertyDescriptor(window.shakuf, 'lang')?.get).toBeTypeOf('function');
  });

  it('open, close, toggle drive the panel and the launcher state', async () => {
    await load({});
    const api = window.shakuf!;
    api.open();
    expect(isOpen()).toBe(true);
    expect(launcher().getAttribute('aria-expanded')).toBe('true');
    api.close();
    expect(isOpen()).toBe(false);
    api.toggle();
    expect(isOpen()).toBe(true);
    api.toggle();
    expect(isOpen()).toBe(false);
  });

  it('hide, show and hidden', async () => {
    await load({});
    const api = window.shakuf!;
    api.open();
    api.hide();
    expect(api.hidden).toBe(true);
    expect(isOpen()).toBe(false);
    expect(launcher().hidden).toBe(true);
    api.show();
    expect(api.hidden).toBe(false);
  });

  it('setPrefs, getPrefs, reset', async () => {
    await load({});
    const api = window.shakuf!;
    api.setPrefs({ contrast: 2, lineHeight: 9, nope: 1 });
    expect(api.getPrefs()).toEqual({ contrast: 2, lineHeight: 2 });
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'invert', 'data-shakuf-line': '2' });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ contrast: 2, lineHeight: 2 });
    const copy = api.getPrefs();
    copy.contrast = 0;
    expect(api.getPrefs().contrast).toBe(2);
    api.reset();
    expect(api.getPrefs()).toEqual({});
    expect(hostAttrs()).toEqual({});
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('setLanguage and lang', async () => {
    await load({});
    const api = window.shakuf!;
    expect(api.lang).toBe('he');
    api.setLanguage('en');
    expect(api.lang).toBe('en');
    expect(launcher().getAttribute('aria-label')).toBe('Open accessibility menu');
    document.documentElement.lang = 'he';
    await settle();
    expect(api.lang).toBe('en'); // pinned
  });

  it('destroy removes every trace and deletes the global', async () => {
    await load({});
    window.shakuf!.setPrefs({ contrast: 1 });
    window.shakuf!.destroy();
    expect(window.shakuf).toBeUndefined();
    expect('shakuf' in window).toBe(false);
    expect(document.querySelector('[id^="shakuf"]')).toBeNull();
    expect(hostAttrs()).toEqual({});
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('shakuf:ready fires on document with the raw widget, before window.shakuf exists', async () => {
    let detail: unknown = null;
    let globalAtEvent: unknown = 'unset';
    const on = (e: Event): void => {
      detail = (e as CustomEvent).detail;
      globalAtEvent = window.shakuf;
    };
    document.addEventListener('shakuf:ready', on);
    const mod = await load({});
    document.removeEventListener('shakuf:ready', on);
    expect(globalAtEvent).toBeUndefined();
    expect(detail).toBe(instanceOf(mod));
    expect(detail).not.toBe(window.shakuf);
  });

  // KNOWN ISSUE: shakuf:ready's detail is the raw widget; its destroy() leaves window.shakuf in place, pointing at a dead instance (observation 13)
  it('destroying through the event detail leaves a stale window.shakuf', async () => {
    let detail: A11yWidget | null = null;
    const on = (e: Event): void => {
      detail = (e as CustomEvent<A11yWidget>).detail;
    };
    document.addEventListener('shakuf:ready', on);
    await load({});
    document.removeEventListener('shakuf:ready', on);
    detail!.destroy();
    expect(document.getElementById('shakuf-root')).toBeNull();
    expect(window.shakuf).toBeDefined();
    const stale: ShakufApi = window.shakuf!;
    stale.open(); // reopens the detached panel; nothing is on the page
    expect(document.getElementById('shakuf-root')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Storage unavailable from the first probe (W-080)
// ---------------------------------------------------------------------------

describe('storage unavailable', () => {
  // CHANGES IN REBUILD: announcement format "label — on" → "label: on" (Q8); 250 ms quiet wait (Q13.4)
  it('a throwing setItem fails the probe: stored prefs are not read, nothing is written, everything still works', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ contrast: 1 }));
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    await load({});
    const api = window.shakuf!;
    expect(api.getPrefs()).toEqual({});
    expect(hostAttrs()).toEqual({});

    api.open();
    toggle('גופן קריא').click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-font': 'readable' });
    expect(api.getPrefs()).toEqual({ readableFont: 1 });
    expect(await announced()).toBe('גופן קריא: פועל');
    expect(setItem.mock.calls.map((c) => c[0])).toEqual(['__a11y_probe__']); // the probe, once
    api.reset();
    expect(hostAttrs()).toEqual({});
    // The pre-existing value was never touched.
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{"contrast":1}');
  });

  it('localStorage itself throwing on access (blocked cookies): the widget still mounts and works', async () => {
    const desc =
      Object.getOwnPropertyDescriptor(window, 'localStorage') ??
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(window), 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
    try {
      await load({});
      const api = window.shakuf!;
      api.setPrefs({ lineHeight: 1 });
      expect(hostAttrs()).toEqual({ 'data-shakuf-line': '1' });
      api.open();
      expect(panel()).not.toBeNull();
      api.reset();
      expect(hostAttrs()).toEqual({});
      expect(vi.mocked(console.error)).not.toHaveBeenCalled();
    } finally {
      if (desc) Object.defineProperty(window, 'localStorage', desc);
      else delete (window as unknown as Record<string, unknown>).localStorage;
    }
  });
});

// ---------------------------------------------------------------------------
// The built IIFE (W-123), evaluated as the CDN file
// ---------------------------------------------------------------------------

describe('dist/shakuf.js', () => {
  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('runs as a classic script: mounts, sets window.shakuf, and declares the __A11yIL__ global', () => {
    const code = readFileSync(resolve(__dirname, '../dist/shakuf.js'), 'utf8');
    expect(code.startsWith('/*! Shakuf v')).toBe(true);
    const script = document.createElement('script');
    script.setAttribute('data-position', 'top-left');
    document.head.appendChild(script);
    Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
    try {
      (0, eval)(code);
    } finally {
      delete (document as unknown as Record<string, unknown>).currentScript;
    }
    expect(warnings()).toEqual([]);
    expect(document.querySelectorAll('#shakuf-root')).toHaveLength(1);
    // The built file shortens --sk-off, so only the attribute and the value are read here.
    expect(sk().getAttribute('data-pos')).toBe('top-left');
    expect(sk().getAttribute('style')).toMatch(/^--[a-z]+: 20px;$/);
    expect(Object.keys(window.shakuf!)).toHaveLength(12);
    // As a classic script this top-level `var` becomes a page global. Indirect eval of
    // strict code keeps it local, so the declaration is pinned from the source.
    expect(code).toMatch(/\n"use strict";var __A11yIL__=\(\(\)=>\{/);
  });
});
