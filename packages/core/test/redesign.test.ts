/**
 * Behaviour the Phase 6 rebuild added (design-system.md §7, §11; decision log
 * 2026-12-07): layer chips, reset with undo, hide for this visit, the Escape
 * order and where focus lands, data-theme, the motion bridge, focus-cover and
 * the phone sheet closing when focus leaves it. Placement, tabs and the 250 ms
 * announcement wait are covered in the characterisation suites.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import {
  announced,
  choices,
  fakeVisibility,
  hideButton,
  hostAttrs,
  keydown,
  launcher,
  panel,
  resetButton,
  shadow,
  sk,
  stepper,
  tabs,
  toggle,
  undoButton,
} from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

let w: A11yWidget;
const HIDDEN_KEY = 'shakuf:hidden:v1';

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('data-motion');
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
});

const chips = (): HTMLButtonElement[] =>
  Array.from(shadow().querySelectorAll<HTMLButtonElement>('.sk-layer button.sk-chip'));
const toast = (): HTMLElement | null => sk().querySelector<HTMLElement>(':scope > div');

// ---------------------------------------------------------------------------

describe('your layer: removable chips (§7.5, Q7)', () => {
  it('empty: "אין שינויים" and the hint, no chips', () => {
    w = mount();
    w.open();
    const layer = shadow().querySelector('.sk-layer')!;
    expect(layer.querySelector('h3')!.textContent).toBe('השכבה שלך');
    expect(layer.querySelector('.sk-n')!.textContent).toBe('אין שינויים');
    expect(layer.querySelector<HTMLElement>('.sk-empty')!.hidden).toBe(false);
    expect(chips()).toEqual([]);
  });

  it('a chip per change: stepper "name · value", the contrast option alone, a toggle by name', () => {
    w = mount();
    w.open();
    stepper('גודל טקסט').up.click();
    choices('ניגודיות')[1]!.click();
    expect(shadow().querySelector('.sk-n')!.textContent).toBe('2 שינויים');
    expect(chips().map((c) => c.textContent)).toEqual(['גודל טקסט · מוגדל', 'ניגודיות גבוהה']);
    expect(chips().map((c) => c.getAttribute('aria-label'))).toEqual([
      'הסרה: גודל טקסט, מוגדל',
      'הסרה: ניגודיות גבוהה',
    ]);
  });

  it('more than two: "עוד n" expands and collapses, with aria-expanded', () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    toggle('הדגשת קישורים').click();
    toggle('סרגל קריאה').click();
    const more = (): HTMLButtonElement => shadow().querySelector<HTMLButtonElement>('.sk-more')!;
    expect(chips().filter((c) => !c.classList.contains('sk-more'))).toHaveLength(2);
    expect([more().textContent, more().getAttribute('aria-expanded')]).toEqual(['עוד 1', 'false']);
    more().click();
    expect(chips().filter((c) => !c.classList.contains('sk-more'))).toHaveLength(3);
    expect([more().textContent, more().getAttribute('aria-expanded')]).toEqual(['פחות', 'true']);
    expect(shadow().activeElement).toBe(more());
  });

  it('pressing a chip turns that change off, announces it, and focus moves to the next chip, else the count', async () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    toggle('הדגשת קישורים').click();
    chips()[0]!.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-links': '1' });
    expect(toggle('גופן קריא').getAttribute('aria-pressed')).toBe('false');
    expect(await announced()).toBe('גופן קריא: כבוי');
    expect(shadow().activeElement).toBe(chips()[0]);
    chips()[0]!.click();
    expect(chips()).toEqual([]);
    expect(shadow().activeElement).toBe(shadow().querySelector('.sk-n'));
  });
});

// ---------------------------------------------------------------------------

describe('reset with undo (Q13.1, Q13.8)', () => {
  it('focus: reset → "ביטול האיפוס"; undo → reset', () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    resetButton().focus();
    resetButton().click();
    expect(shadow().activeElement).toBe(undoButton());
    expect(undoButton().textContent).toBe('ביטול האיפוס');
    undoButton().click();
    expect(shadow().activeElement).toBe(resetButton());
    expect(hostAttrs()).toEqual({ 'data-shakuf-font': 'readable' });
  });

  it('any other change drops the undo', () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    resetButton().click();
    toggle('הדגשת קישורים').click();
    expect(undoButton().hidden).toBe(true);
    expect(resetButton().hidden).toBe(false);
  });

  it('the API reset() cannot be undone', () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    w.reset();
    expect(undoButton().hidden).toBe(true);
    expect(hostAttrs()).toEqual({});
  });
});

// ---------------------------------------------------------------------------

describe('hide for this visit (Q10, §7.13)', () => {
  it('hides the launcher, writes the session key, shows a toast with undo and focuses it', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    expect(hideButton().textContent).toBe('הסתרת הכפתור');
    hideButton().click();
    expect(sessionStorage.getItem(HIDDEN_KEY)).toBe('1');
    expect(launcher().hidden).toBe(true);
    expect(w.hidden).toBe(true);
    expect(panel()!.hidden).toBe(true);
    expect(toast()!.querySelector('p')!.textContent).toBe('הכפתור הוסתר עד סוף הביקור.');
    const undo = toast()!.querySelector('button')!;
    expect(undo.textContent).toBe('ביטול');
    expect(shadow().activeElement).toBe(undo);
    expect(await announced()).toBe('הכפתור הוסתר עד סוף הביקור.');
  });

  it('the toast undo shows the launcher again, clears the key, announces and focuses the launcher', async () => {
    w = mount();
    w.open();
    hideButton().click();
    toast()!.querySelector('button')!.click();
    expect(toast()).toBeNull();
    expect(launcher().hidden).toBe(false);
    expect(sessionStorage.getItem(HIDDEN_KEY)).toBeNull();
    expect(shadow().activeElement).toBe(launcher());
    expect(await announced()).toBe('הכפתור מוצג שוב.');
  });

  it('a press outside the widget closes the toast and leaves the launcher hidden', () => {
    w = mount();
    w.open();
    hideButton().click();
    document.querySelector('main')!.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect(toast()).toBeNull();
    expect(launcher().hidden).toBe(true);
  });

  it('precedence: the session key hides on the next mount; host show() wins and clears it; host hide() never writes it', () => {
    sessionStorage.setItem(HIDDEN_KEY, '1');
    w = mount();
    expect(launcher().hidden).toBe(true);
    w.show();
    expect(launcher().hidden).toBe(false);
    expect(sessionStorage.getItem(HIDDEN_KEY)).toBeNull();
    w.hide();
    expect(sessionStorage.getItem(HIDDEN_KEY)).toBeNull();
    unmount();
    w = mount();
    expect(launcher().hidden).toBe(false);
  });

  it('precedence: data-hidden / hidden: true hides whatever the session says; a later show() shows', () => {
    w = mount({ hidden: true });
    expect(launcher().hidden).toBe(true);
    w.show();
    expect(launcher().hidden).toBe(false);
  });

  it('a session store that throws still hides for the visit, in memory', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    w = mount();
    w.open();
    hideButton().click();
    expect(launcher().hidden).toBe(true);
  });
});

// ---------------------------------------------------------------------------

describe('Escape order and where focus lands (Q13.5, §7.3)', () => {
  beforeEach(() => fakeVisibility());

  it('toast first: Escape closes it and returns focus to the page control that opened the panel', async () => {
    w = mount();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    w.open();
    await settle();
    hideButton().click();
    const undo = toast()!.querySelector('button')!;
    const e = keydown(undo, 'Escape');
    expect(e.defaultPrevented).toBe(true);
    expect(toast()).toBeNull();
    expect(document.activeElement).toBe(hostBtn);
    expect(launcher().hidden).toBe(true);
  });

  it('toast opened from the launcher: Escape closes it and focus goes back to the document', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    hideButton().click();
    keydown(toast()!.querySelector('button')!, 'Escape');
    expect(toast()).toBeNull();
    expect(shadow().activeElement).toBeNull();
  });

  it('then an open list, then the panel', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    tabs()[3]!.click();
    const nav = shadow().querySelector<HTMLButtonElement>('.sk-nav')!;
    nav.click();
    nav.focus();
    keydown(nav, 'Escape');
    expect(nav.getAttribute('aria-expanded')).toBe('false');
    expect(panel()!.hidden).toBe(false);
    keydown(nav, 'Escape');
    expect(panel()!.hidden).toBe(true);
    expect(shadow().activeElement).toBe(launcher());
  });

  it('an Escape the widget handles never reaches the host page; one it does not handle does', async () => {
    const onDoc = vi.fn();
    const onHost = vi.fn();
    document.addEventListener('keydown', onDoc);
    w = mount();
    document.getElementById('shakuf-root')!.addEventListener('keydown', onHost);
    launcher().focus();
    launcher().click();
    await settle();
    // toast, list and panel: each consumed
    tabs()[3]!.click();
    const nav = shadow().querySelector<HTMLButtonElement>('.sk-nav')!;
    nav.click();
    keydown(nav, 'Escape'); // list
    keydown(nav, 'Escape'); // panel
    w.open();
    hideButton().click();
    keydown(toast()!.querySelector('button')!, 'Escape'); // toast
    expect(onDoc).not.toHaveBeenCalled();
    expect(onHost).not.toHaveBeenCalled();
    // Nothing open: the page gets it.
    w.show();
    launcher().focus();
    keydown(launcher(), 'Escape');
    expect(onDoc).toHaveBeenCalledTimes(1);
    document.removeEventListener('keydown', onDoc);
  });

  it('Escape with nothing open is left to the page', () => {
    w = mount();
    launcher().focus();
    const e = keydown(launcher(), 'Escape');
    expect(e.defaultPrevented).toBe(false);
  });

  it('close does not pull focus back when the visitor has moved onto the page', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    w.close();
    expect(document.activeElement).toBe(hostBtn);
  });
});

// ---------------------------------------------------------------------------

describe('data-theme (Q13.7)', () => {
  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['auto', null],
  ] as const)('theme "%s" → data-theme %s, silently', (theme, attr) => {
    w = mount({ theme });
    expect(sk().getAttribute('data-theme')).toBe(attr);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it.each(['Dark', 'blue', '1'])('theme "%s" warns and follows the OS', (theme) => {
    w = mount({ theme: theme as 'dark' });
    expect(sk().hasAttribute('data-theme')).toBe(false);
    expect(vi.mocked(console.warn).mock.calls.map((c) => String(c[0]))).toEqual([`[shakuf] theme ignored: ${theme}`]);
  });

  it('the stylesheet carries both themes: OS dark, and the forced attribute', async () => {
    const { PANEL_STYLES } = await import('../src/ui/styles.js');
    expect(PANEL_STYLES).toContain('@media (prefers-color-scheme: dark)');
    expect(PANEL_STYLES).toMatch(/\.sk:not\(\[data-theme=light\]\)/);
    expect(PANEL_STYLES).toContain('.sk[data-theme=dark]');
  });
});

// ---------------------------------------------------------------------------

describe('motion bridge (§5, F14)', () => {
  it('.sk gets data-motion=off while stop-motion is on', () => {
    w = mount();
    w.open();
    expect(sk().hasAttribute('data-motion')).toBe(false);
    toggle('עצירת אנימציות').click();
    expect(sk().getAttribute('data-motion')).toBe('off');
    toggle('עצירת אנימציות').click();
    expect(sk().hasAttribute('data-motion')).toBe(false);
  });

  it('and while the page has html[data-motion="paused"], even with the language pinned', async () => {
    w = mount({ lang: 'he' });
    document.documentElement.setAttribute('data-motion', 'paused');
    await settle();
    expect(sk().getAttribute('data-motion')).toBe('off');
    document.documentElement.removeAttribute('data-motion');
    await settle();
    expect(sk().hasAttribute('data-motion')).toBe(false);
  });

  it('a stored stop-motion applies on mount', () => {
    w = mount({ initialPrefs: { stopMotion: 1 } });
    expect(sk().getAttribute('data-motion')).toBe('off');
  });
});

// ---------------------------------------------------------------------------

describe('focus-cover (Q5, WCAG 2.2 SC 2.4.11)', () => {
  /** Fakes layout: the card's rect, and one page element's rect, which data-* can move. */
  function layout(card: () => DOMRect, target: HTMLElement, rect: () => DOMRect): void {
    const real = Element.prototype.getBoundingClientRect;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this === panel()) return card();
      if (this === target) return rect();
      return real.call(this);
    });
  }
  const box = (x: number, y: number, wd: number, h: number): DOMRect => new DOMRect(x, y, wd, h);

  beforeEach(() => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
  });

  it('nothing happens when the focused page element is clear of the card', async () => {
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    layout(() => box(880, 100, 380, 600), a, () => box(10, 10, 100, 20));
    a.focus();
    expect(sk().hasAttribute('data-flip')).toBe(false);
    expect(sk().hasAttribute('data-fold')).toBe(false);
  });

  it('flips when scrolling cannot clear it; folds when the flip does not; hides the card when the fold does not', () => {
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    // The card is on the right unless flipped; folded it is its 64 px header.
    const card = (): DOMRect => {
      const left = sk().hasAttribute('data-flip') ? 20 : 880;
      if (sk().getAttribute('data-fold') === 'all') return box(0, 0, 0, 0);
      return box(left, 100, 380, sk().hasAttribute('data-fold') ? 64 : 600);
    };
    // A wide element (a whole-width bar) in the middle: no flip clears it, the fold does.
    let at = box(0, 300, 1280, 40);
    layout(card, a, () => at);
    a.focus();
    expect(sk().hasAttribute('data-flip')).toBe(true);
    expect(sk().getAttribute('data-fold')).toBe('');

    // Under the header too: step 3, the card hides until focus comes back.
    at = box(0, 120, 1280, 20);
    a.blur();
    a.focus();
    expect(sk().getAttribute('data-fold')).toBe('all');

    // Focus back in the widget (the launcher stays; the hidden card cannot take focus): the card returns.
    launcher().focus();
    expect(shadow().activeElement).toBe(launcher());
    expect(sk().hasAttribute('data-flip')).toBe(false);
    expect(sk().hasAttribute('data-fold')).toBe(false);
  });

  it('a narrow element on the card side: the flip alone clears it', () => {
    w = mount();
    w.open();
    const a = document.querySelector<HTMLElement>('main a')!;
    const card = (): DOMRect => box(sk().hasAttribute('data-flip') ? 20 : 880, 100, 380, 600);
    layout(card, a, () => box(1000, 300, 100, 20));
    a.focus();
    expect(sk().hasAttribute('data-flip')).toBe(true);
    expect(sk().hasAttribute('data-fold')).toBe(false);
  });

  it('closing the panel clears the flags and stops watching', () => {
    w = mount();
    w.open();
    sk().setAttribute('data-flip', '');
    w.close();
    expect(sk().hasAttribute('data-flip')).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe('phone sheet (Q5.4)', () => {
  it('at 480 px or less, focus leaving the sheet for the page closes it and stays on the page', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(390);
    fakeVisibility();
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    panel()!.dispatchEvent(new FocusEvent('focusout', { relatedTarget: hostBtn, bubbles: true, composed: true }));
    expect(panel()!.hidden).toBe(true);
    expect(launcher().getAttribute('aria-expanded')).toBe('false');
  });

  it('wider than 480 px, focus leaving the card keeps it open (non-modal)', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280);
    w = mount();
    w.open();
    await settle();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    panel()!.dispatchEvent(new FocusEvent('focusout', { relatedTarget: hostBtn, bubbles: true, composed: true }));
    expect(panel()!.hidden).toBe(false);
  });

  it('data-fit=pin only when the card can be 580 px tall', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280);
    const h = vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    w = mount();
    w.open();
    expect(sk().getAttribute('data-fit')).toBe('pin');
    w.close();
    h.mockReturnValue(600);
    w.open();
    expect(sk().hasAttribute('data-fit')).toBe(false);
  });
});
