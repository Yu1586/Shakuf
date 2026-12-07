/**
 * Phase 8 fixes (docs/redesign/after/phase8/fixes.md). Each block names the
 * finding it pins. jsdom has no layout, so rects and `elementFromPoint` are
 * faked where a fix depends on them; the real-browser numbers are in fixes.md.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeConfig } from '../src/config.js';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import { PANEL_STYLES } from '../src/ui/styles.js';
import { fakeVisibility, hideButton, launcher, panel, root, shadow, sk, tabs, toggle } from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

let w: A11yWidget;

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.body.innerHTML = HOST_PAGE;
  localStorage.clear();
  sessionStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  unmount();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  document.documentElement.style.scrollPaddingTop = '';
  delete (document as unknown as Record<string, unknown>).elementFromPoint;
});

const toast = (): HTMLElement | null => sk().querySelector<HTMLElement>(':scope > div');
const warnings = (): string[] => vi.mocked(console.warn).mock.calls.map((c) => String(c[0]));
const box = (x: number, y: number, wd: number, h: number): DOMRect => new DOMRect(x, y, wd, h);

/** Fakes layout: the card's rect, and one page element's rect, which may depend on the page's scroll. */
function layout(card: () => DOMRect, target: HTMLElement, rect: () => DOMRect): void {
  const real = Element.prototype.getBoundingClientRect;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this === panel()) return card();
    if (this === target) return rect();
    return real.call(this);
  });
}

/** A page that can scroll 2000 px, starting at `start`. */
function scrollablePage(start: number): HTMLElement {
  const sc = document.documentElement;
  Object.defineProperty(sc, 'scrollHeight', { value: 3000, configurable: true });
  Object.defineProperty(sc, 'clientHeight', { value: 800, configurable: true });
  sc.scrollTop = start;
  let top = start;
  Object.defineProperty(sc, 'scrollTop', { get: () => top, set: (v: number) => (top = v), configurable: true });
  return sc;
}

// ---------------------------------------------------------------------------

describe('site B1: focus-cover never scrolls an element under the host sticky header', () => {
  beforeEach(() => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1440);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(900);
  });

  it('a scroll that would put the element above the page scroll-padding-top is not made: the card flips', () => {
    const sc = scrollablePage(400);
    document.documentElement.style.scrollPaddingTop = '100px';
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    // The card is on the right, y 100–800; the link at y 500 is under it.
    const card = (): DOMRect => box(sk().hasAttribute('data-flip') ? 20 : 1040, 100, 380, 700);
    layout(card, a, () => box(1100, 500 - (sc.scrollTop - 400), 120, 24));
    // Overlap is r.bottom - card.top + 8 = 524 - 100 + 8 = 432: the link would end at y 68, under a 100 px band.
    a.focus();
    expect(sc.scrollTop).toBe(400);
    expect(sk().hasAttribute('data-flip')).toBe(true);
  });

  it('a scroll that a fixed or sticky host bar would cover is undone (elementFromPoint), and the card flips', () => {
    const sc = scrollablePage(400);
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    const bar = document.querySelector<HTMLElement>('header')!;
    const card = (): DOMRect => box(sk().hasAttribute('data-flip') ? 20 : 1040, 500, 380, 300);
    const rect = (): DOMRect => box(1100, 600 - (sc.scrollTop - 400), 120, 24);
    layout(card, a, rect);
    // The overlap is 624 - 500 + 8 = 132 px, so the scroll would put the link at y 468, where the host's bar is.
    (document as unknown as { elementFromPoint: (x: number, y: number) => Element | null }).elementFromPoint = (
      _x: number,
      y: number,
    ) => (y < 480 ? bar : a);
    a.focus();
    expect(sc.scrollTop).toBe(400);
    expect(sk().hasAttribute('data-flip')).toBe(true);
  });

  it('an element that takes focus off screen is checked again after the browser scroll settles', () => {
    vi.useFakeTimers();
    try {
      w = mount();
      w.open();
      const a = document.querySelector<HTMLElement>('main a')!;
      // A full-width field: below the fold at focusin, then the host's smooth
      // focus scroll brings it to y 680, under the top-left card (y 88–808).
      let y = 911;
      const card = (): DOMRect =>
        sk().getAttribute('data-fold') === 'all' ? box(0, 0, 0, 0) : box(sk().hasAttribute('data-flip') ? 1040 : 20, 88, 380, sk().hasAttribute('data-fold') ? 64 : 720);
      layout(card, a, () => box(82, y, 1338, 21));
      a.focus();
      expect(sk().hasAttribute('data-flip')).toBe(false); // nothing to cover yet
      y = 680;
      document.dispatchEvent(new Event('scroll'));
      vi.advanceTimersByTime(60);
      document.dispatchEvent(new Event('scroll'));
      expect(sk().hasAttribute('data-fold')).toBe(false); // still scrolling
      vi.advanceTimersByTime(120);
      // Settled: scrolling cannot clear a field this low, the flip cannot clear a full-width one, the fold does.
      expect(sk().getAttribute('data-fold')).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('a scroll that leaves the element visible is kept', () => {
    const sc = scrollablePage(400);
    document.documentElement.style.scrollPaddingTop = '100px';
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    const card = (): DOMRect => box(1040, 500, 380, 300);
    layout(card, a, () => box(1100, 600 - (sc.scrollTop - 400), 120, 24));
    (document as unknown as { elementFromPoint: () => Element | null }).elementFromPoint = () => a;
    a.focus();
    // r.bottom - card.top + 8 = 624 - 500 + 8 = 132: the link moves up to y 468, clear of the card and the band.
    expect(sc.scrollTop).toBe(532);
    expect(sk().hasAttribute('data-flip')).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe('site B2: the phone sheet closes when any page element takes focus', () => {
  it('focus that wraps through the browser UI (no relatedTarget) and lands on the page closes the sheet', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(320);
    fakeVisibility();
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    expect(panel()!.hidden).toBe(false);
    // The browser chrome took focus: focus really leaves the panel with no
    // relatedTarget, and the sheet stays open...
    expect(panel()!.contains(shadow().activeElement)).toBe(true);
    (shadow().activeElement as HTMLElement).blur();
    expect(document.activeElement).toBe(document.body);
    expect(panel()!.hidden).toBe(false);
    // ...and focus coming back onto a page link closes it. Focus moves from
    // <body>, so no focusout from the panel can do this: only focus-cover's
    // focusin (onSheet) closes the sheet.
    document.querySelector<HTMLElement>('main a')!.focus();
    expect(panel()!.hidden).toBe(true);
    expect(launcher().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(document.querySelector('main a'));
  });

  it('focus moving inside the sheet keeps it open', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(320);
    w = mount();
    w.open();
    await settle();
    tabs()[1]!.focus();
    expect(panel()!.hidden).toBe(false);
  });

  it('a jump from a navigation list on the phone sheet leaves focus on the target, not the launcher', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(320);
    fakeVisibility();
    Element.prototype.scrollIntoView ??= function () {};
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const nav = Array.from(shadow().querySelectorAll<HTMLButtonElement>('.sk-nav')).find(
      (x) => x.querySelector('span')?.textContent === 'רשימת כותרות',
    )!;
    nav.click();
    const list = shadow().getElementById(nav.getAttribute('aria-controls')!)!;
    list.querySelectorAll<HTMLButtonElement>('.sk-item')[1]!.click();
    expect(panel()!.hidden).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('h2'));
    vi.unstubAllGlobals();
  });

  it('wider than 480 px, a page element taking focus keeps the card open (non-modal)', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280);
    w = mount();
    w.open();
    document.querySelector<HTMLElement>('main button')!.focus();
    expect(panel()!.hidden).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe('widget B1 / site B3: the phone sheet keeps a usable height on short screens', () => {
  const sheetRule = (): string => {
    const css = PANEL_STYLES.replace(/\/\*[\s\S]*?\*\//g, '');
    return /@media \(max-width: 480px\) \{([^@]*)\}/.exec(css)![1]!;
  };
  /** Evaluates the sheet's max-block-size formula for a viewport height, as the browser would. */
  const sheet = (h: number): number => Math.max(Math.min(0.7 * h, h - 250), Math.min(h - 16, 300));

  it('below 400 px tall the sheet header and tabs scroll with the card (not sticky)', () => {
    const css = PANEL_STYLES.replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = /@media \(max-width: 480px\) and \(max-height: 400px\) \{([^@]*)\}/.exec(css)?.[1] ?? '';
    expect(rule).toMatch(/\.sk\[data-pos\] \.sk-head, \.sk\[data-pos\] \.sk-tabs \{ position: static; \}/);
    expect(rule).toContain('scroll-padding-block: 8px');
  });

  it('the dvh rule has a floor of min(100dvh - 16px, 300px), with the vh fallback first', () => {
    expect(sheetRule()).toContain('max-block-size: max(min(70vh, calc(100vh - 250px)), min(calc(100vh - 16px), 300px));');
    expect(sheetRule()).toContain('max-block-size: max(min(70dvh, calc(100dvh - 250px)), min(calc(100dvh - 16px), 300px));');
  });

  it('400% zoom sizes get a usable sheet; ordinary phones still keep 250 px of page', () => {
    // widget.md B1 / site.md B3: 6, 0, 0, 20 and 0 px before.
    expect([256, 225, 192, 270, 180].map(sheet)).toEqual([240, 209, 176, 254, 164]);
    // 320×568 and 390×844 are unchanged: 318 and 590 px, so 250 and 254 px of page.
    expect(sheet(568)).toBe(318);
    expect(sheet(844)).toBeCloseTo(590.8);
  });
});

// ---------------------------------------------------------------------------

describe('widget B2: the hide toast closes when focus moves to the page', () => {
  it('focus on a page element closes the toast and keeps the button hidden', () => {
    w = mount();
    w.open();
    hideButton().click();
    expect(toast()).not.toBeNull();
    document.querySelector<HTMLElement>('footer')!.tabIndex = 0;
    document.querySelector<HTMLElement>('footer')!.focus();
    expect(toast()).toBeNull();
    expect(launcher().hidden).toBe(true);
    expect(sessionStorage.getItem('shakuf:hidden:v1')).toBe('1');
    // The listener is gone with the toast.
    document.querySelector<HTMLElement>('main a')!.focus();
    expect(launcher().hidden).toBe(true);
  });

  it('focus on the toast own undo does not close it', () => {
    w = mount();
    w.open();
    hideButton().click();
    const undo = toast()!.querySelector('button')!;
    expect(shadow().activeElement).toBe(undo);
    undo.blur();
    undo.focus();
    expect(toast()).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------

describe('widget S1: a large offset cannot push the card off-screen', () => {
  it('the card width leaves the inline offset plus 16 px', () => {
    expect(PANEL_STYLES).toMatch(/\.sk-panel \{[^}]*inline-size: min\(380px, calc\(100vw - var\(--sk-pi\) - 16px\)\)/);
    // 481 px wide, offset 200: 265 px wide, ending at x 465.
    const width = Math.min(380, 481 - 200 - 16);
    expect(200 + width).toBeLessThanOrEqual(481);
  });
});

describe('widget S2: no second banner landmark', () => {
  it('the panel header is a div, and the panel has no header element', () => {
    w = mount();
    w.open();
    expect(panel()!.querySelector('header')).toBeNull();
    expect(panel()!.querySelector('.sk-head')!.tagName).toBe('DIV');
  });
});

describe('widget S3: the "באתר" tab panel is a Tab stop when it has nothing focusable', () => {
  const body = (): HTMLElement => shadow().querySelector<HTMLElement>('[role=tabpanel]')!;

  it('no details set: tabindex 0 on the tab panel while "באתר" is selected, removed on other tabs', () => {
    w = mount();
    w.open();
    expect(body().hasAttribute('tabindex')).toBe(false);
    tabs()[4]!.click();
    expect(body().getAttribute('tabindex')).toBe('0');
    expect(body().querySelector('.sk-missing')).not.toBeNull();
    tabs()[0]!.click();
    expect(body().hasAttribute('tabindex')).toBe(false);
  });

  it('with a statement link, the tab panel is not a Tab stop', () => {
    w = mount({ statementUrl: 'https://example.com/a11y' });
    w.open();
    tabs()[4]!.click();
    expect(body().hasAttribute('tabindex')).toBe(false);
  });
});

describe('widget S4: the live region exists before its first message', () => {
  it('created empty at the first change, filled only after the 250 ms quiet', () => {
    vi.useFakeTimers();
    try {
      w = mount();
      w.open();
      expect(document.getElementById('shakuf-live')).toBeNull();
      toggle('גופן קריא').click();
      const live = document.getElementById('shakuf-live');
      expect(live).not.toBeNull();
      expect(live!.textContent).toBe('');
      vi.advanceTimersByTime(300);
      expect(live!.textContent).toBe('גופן קריא: פועל');
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---------------------------------------------------------------------------

describe('z-index option (principle 17): data-z-index and mount({ zIndex })', () => {
  it('defaults to 2147483000', () => {
    w = mount();
    expect(root().style.zIndex).toBe('2147483000');
  });

  it('mount({ zIndex }) sets the host stacking level, number or numeric string', () => {
    w = mount({ zIndex: 1000 });
    expect(root().style.zIndex).toBe('1000');
    unmount();
    w = mount({ zIndex: '0' as unknown as number });
    expect(root().style.zIndex).toBe('0');
    expect(warnings()).toEqual([]);
  });

  it.each([['-1'], ['1.5'], ['auto'], ['2147483648'], ['99999999999'], ['1e3']])(
    'rejects %s with one warning and keeps the default',
    (bad) => {
      expect(normalizeConfig({ zIndex: bad }).zIndex).toBe(2147483000);
      expect(warnings()).toEqual([`[shakuf] z-index ignored: ${bad}`]);
    },
  );

  it('accepts the CSS maximum', () => {
    expect(normalizeConfig({ zIndex: '2147483647' }).zIndex).toBe(2147483647);
  });

  it('inline mode: the panel host stays in the flow; the ruler host takes the z-index', () => {
    const stage = document.createElement('div');
    stage.id = 'stage';
    document.body.appendChild(stage);
    w = mount({ inline: '#stage', zIndex: 50 });
    expect(root().style.zIndex).toBe('');
    expect(document.getElementById('shakuf-ruler')!.style.zIndex).toBe('50');
  });
});

describe('nits', () => {
  it('N7: one heading, landmark or link reads in the singular', () => {
    document.body.innerHTML = '<main><h1>כותרת</h1><a href="/">קישור</a></main>';
    fakeVisibility();
    w = mount();
    w.open();
    const counts = Array.from(shadow().querySelectorAll('.sk-nav .sk-count')).map((c) => c.textContent);
    expect(counts).toEqual(['כותרת אחת בעמוד', 'אזור אחד בעמוד', 'קישור אחד בעמוד']);
  });

  it('N1: in forced colours a stepper or footer button at its limit is GrayText', () => {
    expect(PANEL_STYLES).toContain('.sk-btn[aria-disabled=true], .sk-fbtn[aria-disabled=true] { color: GrayText; border-color: GrayText; }');
  });

  it('N4: the attribution links are at least 44 px wide', () => {
    expect(PANEL_STYLES).toMatch(/\.sk-by a \{[^}]*min-inline-size: 44px/);
  });
});
