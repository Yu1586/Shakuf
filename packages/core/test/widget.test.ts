import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getFeatures, maxLevel } from '../src/features/index.js';
import { PANEL_STYLES } from '../src/ui/styles.js';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import { HOST_PAGE, settle, snapshotDom } from './helpers.js';

const STORAGE_KEY = 'shakuf:prefs:v1';

function shadowOf(): ShadowRoot {
  const root = document.getElementById('shakuf-root');
  if (!root?.shadowRoot) throw new Error('widget not mounted');
  return root.shadowRoot;
}

function allAtMax(): Record<string, number> {
  return Object.fromEntries(getFeatures().map((f) => [f.id, maxLevel(f)]));
}

/**
 * jsdom has no layout, so computed font sizes come back empty and the scaler
 * would skip every element. Give it a size so the reversibility check covers
 * the inline writes the scaler really makes in a browser.
 */
function fakeFontSizes(): void {
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const cs = real(el, pseudo);
    if (cs.fontSize) return cs;
    return new Proxy(cs, {
      get: (target, prop) =>
        prop === 'fontSize' ? '16px' : Reflect.get(target, prop, target) as unknown,
    });
  });
}

/** jsdom reports every box as 0×0, which the focus trap reads as hidden. */
function fakeVisibility(): void {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(10);
}

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('dir');
  document.body.innerHTML = HOST_PAGE;
  localStorage.clear();
});

afterEach(() => {
  unmount();
  document.body.innerHTML = '';
});

describe('reversible in one click (PLAN §4)', () => {
  it('every feature at max, then reset, leaves the page as it was', () => {
    fakeFontSizes();
    const before = snapshotDom();

    const w = mount();
    w.setPrefs(allAtMax());

    // Proves the test is not vacuous: the page really was changed.
    const during = snapshotDom();
    expect(during).not.toBe(before);
    expect(document.documentElement.getAttribute('data-shakuf-contrast')).toBe('mono');
    expect(document.querySelector('p')?.style.getPropertyPriority('font-size')).toBe('important');
    expect(document.querySelector('video')?.autoplay).toBe(false);

    w.reset();

    const host = document.getElementById('shakuf-root');
    host?.remove();
    const announcer = Array.from(document.body.children).filter((e) => e.id.startsWith('shakuf'));
    for (const e of announcer) e.remove();
    document.getElementById('shakuf-host-styles')?.remove();
    expect(snapshotDom()).toBe(before);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(document.querySelector('video')?.autoplay).toBe(true);
  });

  it('destroy removes every trace', () => {
    fakeFontSizes();
    const before = snapshotDom();

    const w = mount();
    w.setPrefs(allAtMax());
    w.open();
    w.destroy();

    expect(snapshotDom()).toBe(before);
    expect(document.querySelector('[id^="shakuf"]')).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('never writes ARIA, roles or alt onto the host page', () => {
    // Our own elements (the shadow host and the light-DOM live region) are
    // allowed their own roles; everything else must be untouched.
    const semantics = (): string =>
      Array.from(document.querySelectorAll('body *'))
        .filter((e) => !e.closest('#shakuf-root') && !e.id.startsWith('shakuf'))
        .flatMap((e) =>
          Array.from(e.attributes)
            .filter((a) => a.name.startsWith('aria-') || a.name === 'role' || a.name === 'alt')
            .map((a) => `${e.tagName}.${a.name}=${a.value}`),
        )
        .join('|');
    const before = semantics();
    const w = mount();
    w.setPrefs(allAtMax());
    expect(semantics()).toBe(before);
  });

  it('high contrast keeps links yellow (the 0.2.1 specificity bug)', () => {
    const w = mount();
    w.setPrefs({ contrast: 1 });
    const link = document.querySelector<HTMLAnchorElement>('main p a')!;
    const para = link.closest('p')!;
    expect(getComputedStyle(link).color).toBe('rgb(255, 230, 0)');
    expect(getComputedStyle(para).color).not.toBe('rgb(255, 230, 0)');
  });
});

describe('mount', () => {
  it('a second mount() returns the same instance and injects nothing', () => {
    const a = mount();
    const b = mount();
    expect(b).toBe(a);
    expect(document.querySelectorAll('#shakuf-root')).toHaveLength(1);
    expect(document.querySelectorAll('#shakuf-host-styles')).toHaveLength(1);
  });

  it('refuses to mount beside another copy of the script', () => {
    const other = document.createElement('div');
    other.id = 'shakuf-root';
    document.body.appendChild(other);
    expect(() => mount()).toThrow(/already mounted/);
    other.remove();
  });

  it('mounts again after destroy()', () => {
    const a = mount();
    a.destroy();
    const b = mount();
    expect(b).not.toBe(a);
    expect(document.getElementById('shakuf-root')).not.toBeNull();
  });

  it('dispatches shakuf:ready with the instance', () => {
    let got: A11yWidget | null = null;
    const on = (e: Event): void => {
      got = (e as CustomEvent<A11yWidget>).detail;
    };
    document.addEventListener('shakuf:ready', on);
    const w = mount();
    document.removeEventListener('shakuf:ready', on);
    expect(got).toBe(w);
  });

  it('makes no network requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const beacon = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });

    const w = mount();
    w.open();
    w.setPrefs(allAtMax());
    w.reset();
    await settle();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrSpy).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });
});

describe('language', () => {
  // The groups are tabs since the rebuild (design-system §7.6).
  const groupTitles = (): string[] =>
    Array.from(shadowOf().querySelectorAll('[role=tab]')).map((h) => h.textContent ?? '');

  it('lang="en" renders English group titles', () => {
    document.documentElement.lang = 'en';
    const w = mount();
    w.open();
    expect(groupTitles()).toEqual(['Text', 'Colour', 'Motion', 'Navigation', 'Site']);
    expect(shadowOf().querySelector('.sk-panel')?.getAttribute('dir')).toBe('ltr');
  });

  it('follows <html lang> at runtime, including an open panel', async () => {
    const w = mount();
    w.open();
    expect(groupTitles()[0]).not.toBe('Text');

    document.documentElement.lang = 'en-US';
    await settle();

    expect(groupTitles()[0]).toBe('Text');
    expect(shadowOf().querySelector('.sk-panel')?.hasAttribute('hidden')).toBe(false);
    expect(shadowOf().querySelector('.sk-launch')?.getAttribute('lang')).toBe('en');
  });

  it('setLanguage() pins and stops following the document', async () => {
    const w = mount();
    w.setLanguage('en');
    w.open();
    document.documentElement.lang = 'he';
    await settle();
    expect(groupTitles()[0]).toBe('Text');
  });
});

describe('focus', () => {
  it('Escape closes the panel and returns focus to the launcher', async () => {
    fakeVisibility();
    const w = mount();
    const launcher = shadowOf().querySelector<HTMLButtonElement>('.sk-launch')!;
    launcher.focus();
    launcher.click();
    await settle();

    const panel = shadowOf().querySelector<HTMLElement>('.sk-panel')!;
    expect(panel.hidden).toBe(false);
    expect(launcher.getAttribute('aria-expanded')).toBe('true');
    // Focus goes to the title on open (Q13.10).
    const title = panel.querySelector('h2')!;
    expect(shadowOf().activeElement).toBe(title);

    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    expect(panel.hidden).toBe(true);
    expect(launcher.getAttribute('aria-expanded')).toBe('false');
    expect(shadowOf().activeElement).toBe(launcher);
    w.close();
  });

  it('the panel is non-modal: Tab and Shift+Tab are never caught, and focus may leave it open', async () => {
    fakeVisibility();
    const w = mount();
    w.open();
    await settle();

    const panel = shadowOf().querySelector<HTMLElement>('.sk-panel')!;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea'),
    );
    const first = items[0]!;
    const last = items[items.length - 1]!;
    for (const [el, shiftKey] of [[last, false], [first, true]] as const) {
      el.focus();
      const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, composed: true, cancelable: true });
      el.dispatchEvent(e);
      expect(e.defaultPrevented).toBe(false);
      expect(shadowOf().activeElement).toBe(el);
    }
    // A page control can take focus while the panel stays open.
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    expect(document.activeElement).toBe(hostBtn);
    expect(panel.hidden).toBe(false);
    w.close();
  });
});

describe('panel rendering', () => {
  /**
   * An unsized inline SVG renders at 300×150 or fills its container. 0.4.0
   * shipped a 184px navigation chevron because `.sk-nav svg` had no rule; the
   * fix was one line of CSS. jsdom cannot measure, so this checks the rule
   * exists: every SVG in the panel must sit under a class that has an
   * `.<class> svg { width…; height… }` rule.
   */
  it('every icon has a sizing rule', () => {
    const w = mount();
    w.open();
    const sizes = /\b(inline-size|width)\s*:[^;]*;[^}]*\b(block-size|height)\s*:/;
    // One base rule sizes every icon in the widget; a few icons override it.
    expect(PANEL_STYLES).toMatch(/:where\(\.sk\) :where\(svg\) \{[^}]*inline-size: 18px; block-size: 18px;/);
    const sized = new Set<string>();
    for (const m of PANEL_STYLES.matchAll(/\.([\w-]+)\s+svg\s*\{([^}]*)\}/g)) {
      if (sizes.test(m[2]!)) sized.add(m[1]!);
    }
    expect([...sized].sort()).toEqual(['sk-chip', 'sk-launch', 'sk-opt']);
    const svgs = Array.from(shadowOf().querySelectorAll('svg'));
    expect(svgs.length).toBeGreaterThan(2);
    // Every one sits inside the .sk wrapper the base rule targets.
    expect(svgs.every((svg) => svg.closest('.sk'))).toBe(true);
    // The header mark is 22 px (design-system §7.4).
    expect(PANEL_STYLES).toMatch(/\.sk-mark \{[^}]*inline-size: 22px; block-size: 22px;/);
  });

  it('always shows the disclaimer', () => {
    const w = mount({ byName: null, byUrl: null });
    w.open();
    const text = shadowOf().querySelector('.sk-panel')?.textContent ?? '';
    expect(text).toMatch(/5568/);
  });

  it('has no axe violations in the open panel', async () => {
    fakeVisibility();
    const w = mount({ statementUrl: 'https://example.com/a11y' });
    w.open();
    await settle();
    const results = await axe.run(document, {
      // jsdom has no layout or rendering: these need a browser and are covered
      // by the axe sweep on the live pages, not here.
      rules: {
        'color-contrast': { enabled: false },
        'target-size': { enabled: false },
        region: { enabled: false },
      },
    });
    const ours = results.violations.filter((v) =>
      v.nodes.some((n) => JSON.stringify(n.target).includes('shakuf')),
    );
    expect(ours.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
});

describe('persistence', () => {
  it('stores only non-zero levels, and restores them on the next mount', () => {
    const w = mount();
    w.setPrefs({ textSize: 2, contrast: 0, bogus: 3 });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ textSize: 2 });
    w.destroy();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lineHeight: 2, contrast: 9 }));
    const again = mount();
    // Out-of-range levels are clamped to the feature's max, not dropped.
    expect(again.getPrefs()).toEqual({ lineHeight: 2, contrast: 3 });
  });

  it('initialPrefs seeds an empty store but never overrides it', () => {
    mount({ initialPrefs: { lineHeight: 1 } }).destroy();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull(); // destroy resets

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ wordSpacing: 2 }));
    const w = mount({ initialPrefs: { lineHeight: 1 } });
    expect(w.getPrefs()).toEqual({ wordSpacing: 2 });
  });

  it('survives storage that throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const w = mount();
    expect(() => w.setPrefs({ lineHeight: 1 })).not.toThrow();
    expect(w.getPrefs()).toEqual({ lineHeight: 1 });
  });
});
