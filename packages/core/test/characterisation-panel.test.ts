/**
 * Characterisation suite, part 2: launcher, focus, navigation lists, site info,
 * footer, persistence, the `mount()` API, language and direction, isolation.
 *
 * See the header of characterisation.test.ts for the `CHANGES IN REBUILD` and
 * `KNOWN ISSUE` markers. Expected strings are literals, never `t()`.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as npmEntry from '../src/index.js';
import { PANEL_STYLES } from '../src/ui/styles.js';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import {
  accent,
  announced,
  closeButton,
  fakeFontSizes,
  fakeVisibility,
  hideButton,
  hostAttrs,
  isOpen,
  keydown,
  launcher,
  panel,
  pressed,
  choices,
  resetButton,
  root,
  scrollCalls,
  setReducedMotion,
  placed,
  shadow,
  sk,
  stepper,
  stored,
  STORAGE_KEY,
  stubScrolling,
  tabs,
  toggle,
  views,
} from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

let w: A11yWidget;

beforeAll(() => stubScrolling());

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('dir');
  document.body.innerHTML = HOST_PAGE;
  localStorage.clear();
  sessionStorage.clear();
  scrollCalls.length = 0;
  setReducedMotion(false);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  unmount();
  document.body.innerHTML = '';
});

// ---------------------------------------------------------------------------
// Launcher position and offset (W-031, W-032, W-036, W-058)
// ---------------------------------------------------------------------------

/**
 * Which physical corner `data-pos` resolves to, given the host's dir. jsdom has
 * no layout, so this reads the attribute and checks the stylesheet carries the
 * edge rule it relies on.
 */
function resolvedCorner(): string {
  const pos = sk().getAttribute('data-pos')!;
  const [v, h] = pos.split('-') as [string, string];
  const rtl = root().dir === 'rtl';
  const prop = h === 'start' || h === 'end' ? `inset-inline-${h}` : h;
  expect(PANEL_STYLES).toContain(`.sk[data-pos$=${h}] .sk-launch, .sk[data-pos$=${h}] .sk-toast { ${prop}: var(--sk-off); }`);
  expect(PANEL_STYLES).toContain(`.sk[data-pos^=${v}] .sk-launch, .sk[data-pos^=${v}] .sk-toast { ${v}: var(--sk-off); }`);
  const side = h === 'start' ? (rtl ? 'right' : 'left') : h === 'end' ? (rtl ? 'left' : 'right') : h;
  return `${v}-${side}`;
}

const POSITIONS = [
  // position, resolved in Hebrew (rtl), resolved in English (ltr)
  ['bottom-right', 'bottom-right', 'bottom-right'],
  ['bottom-left', 'bottom-left', 'bottom-left'],
  ['top-right', 'top-right', 'top-right'],
  ['top-left', 'top-left', 'top-left'],
  ['bottom-start', 'bottom-right', 'bottom-left'],
  ['bottom-end', 'bottom-left', 'bottom-right'],
  ['top-start', 'top-right', 'top-left'],
  ['top-end', 'top-left', 'top-right'],
] as const;

describe('launcher position', () => {
  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it.each(POSITIONS)('%s: writes data-pos; resolves to %s in RTL and %s in LTR', (position, rtl, ltr) => {
    w = mount({ position });
    expect(placed()).toBe(`${position} 20px`);
    expect(launcher().getAttribute('style')).toBeNull();
    expect(root().dir).toBe('rtl');
    expect(resolvedCorner()).toBe(rtl);
    unmount();

    document.documentElement.lang = 'en';
    w = mount({ position });
    expect(root().dir).toBe('ltr');
    expect(resolvedCorner()).toBe(ltr);
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('a logical position swaps sides on a runtime language switch with nothing re-written', async () => {
    w = mount({ position: 'bottom-start' });
    const before = sk().getAttribute('style');
    expect(resolvedCorner()).toBe('bottom-right');
    document.documentElement.lang = 'en';
    await settle();
    expect(sk().getAttribute('style')).toBe(before);
    expect(sk().getAttribute('data-pos')).toBe('bottom-start');
    expect(resolvedCorner()).toBe('bottom-left');
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it.each([0, 20, 200])('offset %i: written once as --sk-off; the panel sits 68 px further in', (offset) => {
    w = mount({ offset });
    expect(placed()).toBe(`bottom-right ${offset}px`);
    w.open();
    expect(panel()!.getAttribute('style')).toBeNull();
    expect(PANEL_STYLES).toContain('--sk-pb: calc(var(--sk-off) + 68px);');
    expect(PANEL_STYLES).toContain('.sk[data-pos^=bottom] .sk-panel { bottom: var(--sk-pb); }');
    expect(PANEL_STYLES).toContain('max-block-size: min(720px, calc(100vh - 2 * var(--sk-off) - 68px));');
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1)
  it('top positions put the panel below the launcher, logical ones on the same inline side', () => {
    w = mount({ position: 'top-end', offset: 10 });
    expect(placed()).toBe('top-end 10px');
    expect(PANEL_STYLES).toContain('.sk[data-pos^=top] .sk-panel { top: var(--sk-pb); }');
    expect(PANEL_STYLES).toContain('.sk[data-pos$=end] .sk-panel { inset-inline-end: var(--sk-pi); }');
  });
});

// ---------------------------------------------------------------------------
// Launcher button, open and close (W-034, W-036, W-038, W-071, W-072, W-094 to W-097, W-101)
// ---------------------------------------------------------------------------

describe('launcher button', () => {
  it('Hebrew: a plain button with the open label, flipped to the close label while open', () => {
    w = mount();
    const l = launcher();
    expect(l.tagName).toBe('BUTTON');
    expect(l.type).toBe('button');
    expect(l.getAttribute('aria-label')).toBe('פתיחת תפריט נגישות');
    expect(l.getAttribute('aria-expanded')).toBe('false');
    expect(l.getAttribute('lang')).toBe('he');
    expect(l.textContent).toBe('');
    for (const a of ['title', 'aria-controls', 'aria-haspopup']) expect(l.hasAttribute(a)).toBe(false);
    expect(l.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

    l.click();
    expect(isOpen()).toBe(true);
    expect(l.getAttribute('aria-expanded')).toBe('true');
    expect(l.getAttribute('aria-label')).toBe('סגירת תפריט נגישות');

    l.click();
    expect(isOpen()).toBe(false);
    expect(l.getAttribute('aria-expanded')).toBe('false');
    expect(l.getAttribute('aria-label')).toBe('פתיחת תפריט נגישות');
  });

  it('English labels', () => {
    document.documentElement.lang = 'en';
    w = mount();
    expect(launcher().getAttribute('aria-label')).toBe('Open accessibility menu');
    expect(launcher().getAttribute('lang')).toBe('en');
    w.open();
    expect(launcher().getAttribute('aria-label')).toBe('Close accessibility menu');
  });

  it('open() twice is a no-op; close() when closed is a no-op', () => {
    w = mount();
    w.close();
    expect(panel()).toBeNull();
    w.open();
    w.open();
    expect(shadow().querySelectorAll('.sk-panel')).toHaveLength(1);
    expect(isOpen()).toBe(true);
  });

  // CHANGES IN REBUILD: Close becomes a labelled text button with ✕ and the word (design-system §7.4)
  it('header: the mark, an h2 title and a labelled close button with ✕ and the word', () => {
    w = mount();
    w.open();
    const p = panel()!;
    // CHANGES IN PHASE 8: a div, so the page gets no second banner landmark (widget S2).
    expect(p.querySelector('header')).toBeNull();
    const head = p.querySelector<HTMLElement>('.sk-head')!;
    expect(head.tagName).toBe('DIV');
    expect(head.firstElementChild!.tagName.toLowerCase()).toBe('svg');
    expect(head.firstElementChild!.getAttribute('aria-hidden')).toBe('true');
    const title = head.querySelector('h2')!;
    expect(title.textContent).toBe('תפריט נגישות');
    expect(closeButton().hasAttribute('aria-label')).toBe(false);
    expect(closeButton().textContent).toBe('סגירה');
    expect(closeButton().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    unmount();
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    expect(panel()!.querySelector('h2')!.textContent).toBe('Accessibility menu');
    expect(closeButton().textContent).toBe('Close');
  });

  // CHANGES IN REBUILD: focus trap → non-modal; role="region" with no aria-modal (design-system §7.3)
  it('the panel is a non-modal region labelled by its title', () => {
    w = mount();
    w.open();
    const p = panel()!;
    expect(p.tagName).toBe('SECTION');
    expect(p.getAttribute('role')).toBe('region');
    expect(p.hasAttribute('aria-modal')).toBe(false);
    expect(shadow().getElementById(p.getAttribute('aria-labelledby')!)?.textContent).toBe('תפריט נגישות');
  });
});

describe('focus: where it goes on open and where it returns', () => {
  beforeEach(() => fakeVisibility());

  // CHANGES IN REBUILD: focus goes to the panel title on open, not the panel container (Q13.10)
  it('opened from the launcher: focus moves to the panel title', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const title = panel()!.querySelector('h2')!;
    expect(title.getAttribute('tabindex')).toBe('-1');
    expect(shadow().activeElement).toBe(title);
  });

  it('the X button closes and returns focus to the launcher', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    closeButton().focus();
    closeButton().click();
    expect(isOpen()).toBe(false);
    expect(shadow().activeElement).toBe(launcher());
  });

  // CHANGES IN REBUILD: focus trap → non-modal; Escape is no longer a FocusTrap capture-phase handler that swallows the event (design-system §7.3)
  it('Escape from a control inside the panel closes it, is consumed, and returns focus', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const t = toggle('גופן קריא');
    t.focus();
    const onDoc = vi.fn();
    document.addEventListener('keydown', onDoc);
    const e = keydown(t, 'Escape');
    document.removeEventListener('keydown', onDoc);
    expect(e.defaultPrevented).toBe(true);
    expect(onDoc).not.toHaveBeenCalled(); // consumed, as in 0.4.2
    expect(isOpen()).toBe(false);
    expect(shadow().activeElement).toBe(launcher());
  });

  it('Escape with focus on the launcher also closes the open panel (W-094)', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    launcher().focus();
    keydown(launcher(), 'Escape');
    expect(isOpen()).toBe(false);
  });

  // CHANGES IN REBUILD: focus trap → non-modal; focus leaving the panel and focus-cover rules replace this (design-system §7.3, Q5)
  // Rebuild: kept on purpose. The panel is non-modal, so Escape on the host page and page clicks belong to the host (§7.3).
  it('Escape on the host page and clicks outside do not close it (W-101)', async () => {
    w = mount();
    w.open();
    await settle();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    keydown(hostBtn, 'Escape');
    expect(isOpen()).toBe(true);
    document.body.click();
    hostBtn.click();
    expect(isOpen()).toBe(true);
  });

  // CHANGES IN REBUILD: focus goes to the panel title on open, not the panel container (Q13.10)
  it('opened by API from a host-page control: close returns focus to that control (W-097)', async () => {
    w = mount();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    w.open();
    await settle();
    expect(shadow().activeElement).toBe(panel()!.querySelector('h2'));
    w.close();
    expect(document.activeElement).toBe(hostBtn);
    expect(shadow().activeElement).toBeNull();
  });

  it('if the element that had focus is gone, close does not move focus', async () => {
    w = mount();
    const hostBtn = document.querySelector<HTMLButtonElement>('main button')!;
    hostBtn.focus();
    w.open();
    await settle();
    hostBtn.remove();
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    w.close();
    expect(isOpen()).toBe(false);
    expect(focus).not.toHaveBeenCalled(); // not even the launcher fallback
  });

  // CHANGES IN REBUILD: focus trap → non-modal; Tab can leave the panel (design-system §7.3)
  it('Tab from the last control is not caught: the panel is non-modal', async () => {
    w = mount();
    w.open();
    await settle();
    const items = Array.from(panel()!.querySelectorAll<HTMLElement>('a[href], button'));
    const last = items[items.length - 1]!;
    last.focus();
    const e = keydown(last, 'Tab');
    expect(e.defaultPrevented).toBe(false);
    expect(shadow().activeElement).toBe(last);
    expect(isOpen()).toBe(true);
  });

  // CHANGES IN REBUILD: jump chips → tabs with a roving tabindex and arrow keys (design-system §7.6)
  it('tabs: one Tab stop; ← is next in RTL, → previous; Home and End go to the ends (W-100)', async () => {
    w = mount();
    w.open();
    await settle();
    const ts = tabs();
    expect(ts.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1', '-1']);
    ts[0]!.focus();
    const steps: Array<[string, number]> = [['ArrowLeft', 1], ['ArrowLeft', 2], ['ArrowRight', 1], ['End', 4], ['ArrowLeft', 0], ['Home', 0]];
    for (const [key, to] of steps) {
      const e = keydown(shadow().activeElement!, key);
      expect(e.defaultPrevented).toBe(true);
      expect(shadow().activeElement).toBe(tabs()[to]);
      expect(tabs()[to]!.getAttribute('aria-selected')).toBe('true');
      expect(tabs().filter((t) => t.getAttribute('tabindex') === '0')).toEqual([tabs()[to]]);
    }
  });

  it('every panel control is a native <button type="button"> or a link, so Enter and Space work natively (W-093)', () => {
    w = mount({ statementUrl: 'https://example.com/a11y', coordinatorPhone: '03-1234567', coordinatorEmail: 'a@b.co' });
    w.open();
    const kinds = new Set(
      Array.from(panel()!.querySelectorAll<HTMLElement>('button, a, [tabindex]:not([tabindex="-1"]), input, select, textarea')).map(
        (e) => (e.tagName === 'BUTTON' ? `button:${(e as HTMLButtonElement).type}` : e.tagName === 'A' && e.hasAttribute('href') ? 'a[href]' : e.tagName),
      ),
    );
    expect([...kinds].sort()).toEqual(['a[href]', 'button:button']);
  });
});

// ---------------------------------------------------------------------------
// Section chips (W-039, W-073, W-098)
// ---------------------------------------------------------------------------

describe('section chips', () => {
  // CHANGES IN REBUILD: jump chips → tabs plus layer chips (design-system §7.5–7.6, Q7)
  it('five tabs in group order; each shows its own view, the others hidden', () => {
    w = mount();
    w.open();
    const list = shadow().querySelector('[role=tablist]')!;
    expect(list.getAttribute('aria-label')).toBe('קבוצות הגדרות');
    expect(tabs().map((c) => c.textContent)).toEqual(['טקסט', 'צבע', 'תנועה', 'ניווט', 'באתר']);
    expect(tabs().every((t) => t.getAttribute('role') === 'tab' && t.type === 'button')).toBe(true);
    tabs().forEach((tab, i) => {
      tab.click();
      expect(tab.getAttribute('aria-selected')).toBe('true');
      expect(views().map((v) => v.hidden)).toEqual([0, 1, 2, 3, 4].map((j) => j !== i));
      expect(shadow().getElementById(tab.getAttribute('aria-controls')!)!.getAttribute('role')).toBe('tabpanel');
    });
    expect(document.documentElement.scrollTop).toBe(0);
  });

  // CHANGES IN REBUILD: jump chips → tabs plus layer chips (design-system §7.6, Q7)
  it('English tab labels', () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    expect(shadow().querySelector('[role=tablist]')!.getAttribute('aria-label')).toBe('Setting groups');
    expect(tabs().map((c) => c.textContent)).toEqual(['Text', 'Colour', 'Motion', 'Navigation', 'Site']);
  });
});

// ---------------------------------------------------------------------------
// Navigation lists (W-041 to W-048, W-066, W-074, W-099, W-131)
// ---------------------------------------------------------------------------

function navBtn(label: string): HTMLButtonElement {
  const b = Array.from(shadow().querySelectorAll<HTMLButtonElement>('.sk-nav')).find(
    (x) => x.querySelector('span')?.textContent === label,
  );
  if (!b) throw new Error(`no nav button ${label}`);
  return b;
}
function navCount(label: string): string {
  return navBtn(label).querySelector('.sk-count')!.textContent ?? '';
}
function navList(label: string): HTMLUListElement {
  return shadow().getElementById(navBtn(label).getAttribute('aria-controls')!) as HTMLUListElement;
}
function navItems(label: string): string[] {
  return Array.from(navList(label).querySelectorAll('li')).map((li) => li.textContent ?? '');
}

describe('navigation lists', () => {
  beforeEach(() => fakeVisibility());

  it('section: heading, hint, three buttons with counts read on open (Hebrew)', () => {
    w = mount();
    w.open();
    const nav = views()[3]!;
    // The group's title is its tab now (design-system §7.6).
    expect(tabs()[3]!.textContent).toBe('ניווט');
    expect(nav.querySelector('.sk-hint')?.textContent).toBe('בחירת פריט תדלג אליו בעמוד');
    expect(Array.from(nav.querySelectorAll('.sk-nav')).map((b) => b.textContent)).toEqual([
      'רשימת כותרות2 כותרות בעמוד',
      'רשימת אזורים4 אזורים בעמוד',
      'רשימת קישורים3 קישורים בעמוד',
    ]);
    for (const b of Array.from(nav.querySelectorAll('.sk-nav'))) {
      expect(b.getAttribute('aria-expanded')).toBe('false');
      expect(shadow().getElementById(b.getAttribute('aria-controls')!)!.hidden).toBe(true);
      expect(b.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('expanding lists the page items; headings are indented by level', () => {
    w = mount();
    w.open();
    navBtn('רשימת כותרות').click();
    expect(navBtn('רשימת כותרות').getAttribute('aria-expanded')).toBe('true');
    expect(navList('רשימת כותרות').hidden).toBe(false);
    expect(navItems('רשימת כותרות')).toEqual(['חנות לדוגמה', 'כותרת משנה']);
    expect(
      Array.from(navList('רשימת כותרות').querySelectorAll<HTMLElement>('.sk-item')).map((b) =>
        b.style.getPropertyValue('padding-inline-start'),
      ),
    ).toEqual(['10px', '22px']);

    navBtn('רשימת אזורים').click();
    expect(navItems('רשימת אזורים')).toEqual(['כותרת עליונה', 'ניווט — ראשי', 'תוכן ראשי', 'כותרת תחתונה']);
    navBtn('רשימת קישורים').click();
    expect(navItems('רשימת קישורים')).toEqual(['בית', 'אודות', 'לכאן']);
    expect(navList('רשימת קישורים').querySelector<HTMLElement>('.sk-item')!.hasAttribute('style')).toBe(false);

    navBtn('רשימת כותרות').click(); // collapse
    expect(navBtn('רשימת כותרות').getAttribute('aria-expanded')).toBe('false');
    expect(navList('רשימת כותרות').hidden).toBe(true);
  });

  it('English names and counts', () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    expect(Array.from(shadow().querySelectorAll('.sk-nav')).map((b) => b.textContent)).toEqual([
      'Headings list2 headings on this page',
      'Landmarks list4 landmarks on this page',
      'Links list3 links on this page',
    ]);
    expect(shadow().querySelector('.sk-hint')?.textContent).toBe('Choosing an item jumps to it on the page');
    navBtn('Landmarks list').click();
    expect(navItems('Landmarks list')).toEqual(['Header', 'Navigation — ראשי', 'Main content', 'Footer']);
  });

  it('choosing an item closes the panel, focuses the target with a temporary tabindex, scrolls and announces', async () => {
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    navBtn('רשימת כותרות').click();
    const h2 = document.querySelector('h2')!;
    const item = Array.from(navList('רשימת כותרות').querySelectorAll<HTMLButtonElement>('.sk-item'))[1]!;
    item.click();

    expect(isOpen()).toBe(false);
    expect(launcher().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(h2);
    expect(h2.getAttribute('tabindex')).toBe('-1');
    expect(scrollCalls).toEqual([{ block: 'center', behavior: 'smooth' }]);
    expect(await announced()).toBe('מעבר אל כותרת משנה');

    h2.blur();
    expect(h2.hasAttribute('tabindex')).toBe(false);
  });

  it('English jump announcement; even a natively focusable link gets the temporary tabindex', async () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    navBtn('Links list').click();
    const link = document.querySelector<HTMLAnchorElement>('a[href="/x"]')!;
    Array.from(navList('Links list').querySelectorAll<HTMLButtonElement>('.sk-item'))[2]!.click();
    expect(document.activeElement).toBe(link);
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(await announced()).toBe('Jumped to לכאן');
  });

  it('jump scroll is instant when stop-motion is on or the OS asks for reduced motion (W-027)', () => {
    w = mount();
    w.open();
    toggle('עצירת אנימציות').click();
    navBtn('רשימת כותרות').click();
    navList('רשימת כותרות').querySelector<HTMLButtonElement>('.sk-item')!.click();
    toggle('עצירת אנימציות'); // still rendered
    w.reset();
    setReducedMotion(true);
    w.open();
    navList('רשימת כותרות').querySelector<HTMLButtonElement>('.sk-item')!.click();
    expect(scrollCalls).toEqual([
      { block: 'center', behavior: 'auto' },
      { block: 'center', behavior: 'auto' },
    ]);
  });

  it('a temporary tabindex still on a target at destroy() is swept (W-131)', () => {
    w = mount();
    w.open();
    navBtn('רשימת כותרות').click();
    navList('רשימת כותרות').querySelector<HTMLButtonElement>('.sk-item')!.click();
    const h1 = document.querySelector('h1')!;
    expect(h1.getAttribute('tabindex')).toBe('-1');
    unmount();
    expect(h1.hasAttribute('tabindex')).toBe(false);
  });

  // CHANGES IN REBUILD: Escape closes an open list before the panel (Q13.5)
  it('Escape with a list expanded closes the list first, focus on its button; a second Escape closes the panel', async () => {
    w = mount();
    w.open();
    await settle();
    tabs()[3]!.click();
    navBtn('רשימת כותרות').click();
    const first = navList('רשימת כותרות').querySelector('button')!;
    first.focus();
    const e = keydown(first, 'Escape');
    expect(e.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(navBtn('רשימת כותרות').getAttribute('aria-expanded')).toBe('false');
    expect(shadow().activeElement).toBe(navBtn('רשימת כותרות'));
    keydown(navBtn('רשימת כותרות'), 'Escape');
    expect(isOpen()).toBe(false);
  });

  // KNOWN ISSUE: an expanded list is not refreshed on reopen or on a control press, so its items go stale while its count is fresh (observation 20)
  // CHANGES IN PHASE 8: an expanded list is refilled on every sync, so it matches its count on reopen (widget N6, was KNOWN ISSUE observation 20)
  it('counts refresh on every sync; an expanded list is refilled too', () => {
    w = mount();
    w.open();
    navBtn('רשימת כותרות').click();
    const h3 = document.createElement('h3');
    h3.textContent = 'חדשה';
    document.querySelector('main')!.appendChild(h3);
    toggle('גופן קריא').click(); // any press syncs
    expect(navCount('רשימת כותרות')).toBe('3 כותרות בעמוד');
    expect(navItems('רשימת כותרות')).toEqual(['חנות לדוגמה', 'כותרת משנה', 'חדשה']);
    h3.remove();
    w.close();
    w.open();
    expect(navCount('רשימת כותרות')).toBe('2 כותרות בעמוד');
    expect(navItems('רשימת כותרות')).toEqual(['חנות לדוגמה', 'כותרת משנה']);
  });

  it('empty page: zero counts and the empty message (W-046)', () => {
    document.body.innerHTML = '<p>טקסט בלבד</p>';
    w = mount();
    w.open();
    expect(navCount('רשימת כותרות')).toBe('0 כותרות בעמוד');
    expect(navCount('רשימת אזורים')).toBe('0 אזורים בעמוד');
    expect(navCount('רשימת קישורים')).toBe('0 קישורים בעמוד');
    navBtn('רשימת כותרות').click();
    expect(navList('רשימת כותרות').querySelector('.sk-none')?.textContent).toBe('לא נמצאו פריטים בעמוד זה');
    expect(navList('רשימת כותרות').querySelectorAll('button')).toHaveLength(0);
    unmount();
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    navBtn('Links list').click();
    expect(navCount('Links list')).toBe('0 links on this page');
    expect(navItems('Links list')).toEqual(['No items found on this page']);
  });

  it('labels: aria-label first, whitespace collapsed, cut at 80 characters, role=heading levels (W-043)', () => {
    const long = 'א'.repeat(85);
    document.body.innerHTML = `
      <h1 aria-label="שם נגיש">טקסט גלוי</h1>
      <h2>  רווחים
        רבים  </h2>
      <h3>${long}</h3>
      <div role="heading" aria-level="4">כותרת ARIA</div>
      <div role="heading">ללא רמה</div>
      <h4>   </h4>`;
    w = mount();
    w.open();
    navBtn('רשימת כותרות').click();
    const items = Array.from(navList('רשימת כותרות').querySelectorAll<HTMLElement>('.sk-item'));
    expect(items.map((b) => b.textContent)).toEqual([
      'שם נגיש',
      'רווחים רבים',
      `${'א'.repeat(80)}…`,
      'כותרת ARIA',
      'ללא רמה',
    ]);
    expect(items.map((b) => b.style.getPropertyValue('padding-inline-start'))).toEqual([
      '10px',
      '22px',
      '34px',
      '46px',
      '22px',
    ]);
  });

  it('landmarks: implicit and explicit roles, own-property names, nested header/footer skipped (W-044)', () => {
    document.body.innerHTML = `
      <header>ראש</header>
      <aside>צד</aside>
      <form aria-label="חיפוש באתר"></form>
      <form></form>
      <section aria-label="מבצעים"></section>
      <section></section>
      <div role="search"></div>
      <nav role="constructor"></nav>
      <article><header>ראש פנימי</header><footer>תחתית פנימית</footer></article>
      <footer>תחתית</footer>`;
    w = mount();
    w.open();
    navBtn('רשימת אזורים').click();
    expect(navItems('רשימת אזורים')).toEqual([
      'כותרת עליונה',
      'תוכן משלים',
      'טופס — חיפוש באתר',
      'אזור — מבצעים',
      'חיפוש',
      'אזור',
      'כותרת תחתונה',
    ]);
  });

  // KNOWN ISSUE: a landmark named by aria-labelledby is listed with the bare role name (observation 24)
  it('aria-labelledby names are not resolved', () => {
    document.body.innerHTML = '<span id="n">מבצעי החודש</span><section aria-labelledby="n"></section>';
    w = mount();
    w.open();
    navBtn('רשימת אזורים').click();
    expect(navItems('רשימת אזורים')).toEqual(['אזור']);
  });

  it('visibility filter: hidden, aria-hidden on the element, no box and the widget itself are skipped (W-047)', () => {
    vi.mocked(Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')!.get!).mockImplementation(
      function (this: HTMLElement) {
        return this.hasAttribute('data-nobox') ? 0 : 10;
      },
    );
    document.body.innerHTML = `
      <h2>גלויה</h2>
      <h2 hidden>מוסתרת</h2>
      <h2 aria-hidden="true">aria-hidden</h2>
      <h2 data-nobox>בלי תיבה</h2>
      <a href="/a">קישור</a><a>בלי href</a><a href="/b"></a>`;
    w = mount();
    w.open();
    expect(navCount('רשימת כותרות')).toBe('כותרת אחת בעמוד');
    expect(navCount('רשימת קישורים')).toBe('קישור אחד בעמוד');
    // The panel's own h2/h3 and links are inside #shakuf-root's shadow root and never counted.
  });

  // KNOWN ISSUE: aria-hidden is checked on the element only, so items inside an aria-hidden container are listed (observation 23)
  it('items inside an aria-hidden ancestor are listed', () => {
    document.body.innerHTML = '<div aria-hidden="true"><h2>בתוך מוסתר</h2><a href="/z">קישור מוסתר</a></div>';
    w = mount();
    w.open();
    navBtn('רשימת כותרות').click();
    expect(navItems('רשימת כותרות')).toEqual(['בתוך מוסתר']);
    expect(navCount('רשימת קישורים')).toBe('קישור אחד בעמוד');
  });
});

// ---------------------------------------------------------------------------
// Site accessibility section (W-049 to W-051, W-106 to W-108)
// ---------------------------------------------------------------------------

const infoSection = (): Element => views()[4]!;
const infoRows = (): string[] => Array.from(infoSection().querySelectorAll('.sk-ir')).map((r) => r.textContent ?? '');

describe('site accessibility section', () => {
  // CHANGES IN REBUILD: infoMissing's first sentence becomes impersonal (Q8)
  it('nothing configured: the missing-details notice, Hebrew', () => {
    w = mount();
    w.open();
    expect(tabs()[4]!.textContent).toBe('באתר');
    expect(infoRows()).toEqual([]);
    expect(infoSection().querySelector('.sk-missing')?.textContent).toBe(
      'פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה. הדין הישראלי מחייב אתרים רבים לפרסם הצהרת נגישות ולמנות רכז נגישות.',
    );
  });

  // CHANGES IN REBUILD: infoMissing's first sentence becomes impersonal (Q8)
  it('nothing configured: the missing-details notice, English', () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    expect(tabs()[4]!.textContent).toBe('Site');
    expect(infoSection().querySelector('.sk-missing')?.textContent).toBe(
      'No accessibility statement or coordinator details are set on this site. Israeli law requires many websites to publish an accessibility statement and appoint an accessibility coordinator.',
    );
  });

  it('a rejected statement URL counts as absent', () => {
    w = mount({ statementUrl: 'javascript:alert(1)' });
    w.open();
    expect(infoRows()).toEqual([]);
    expect(infoSection().querySelector('.sk-missing')).not.toBeNull();
  });

  it('all four configured: rows in order, links, no notice (Hebrew)', () => {
    w = mount({
      statementUrl: 'https://example.com/a11y',
      coordinatorName: '  דנה כהן ',
      coordinatorPhone: '03-1234567',
      coordinatorEmail: 'a11y@example.com',
    });
    w.open();
    expect(infoRows()).toEqual([
      'הצהרת הנגישות של האתר',
      'רכז נגישות: דנה כהן',
      'טלפון: 03-1234567',
      'דוא״ל: a11y@example.com',
    ]);
    const links = Array.from(infoSection().querySelectorAll('a'));
    expect(links.map((a) => [a.getAttribute('href'), a.getAttribute('target')])).toEqual([
      ['https://example.com/a11y', null],
      ['tel:+97231234567', null],
      ['mailto:a11y@example.com', null],
    ]);
    expect(infoSection().querySelector('.sk-missing')).toBeNull();
  });

  it('English row labels', () => {
    document.documentElement.lang = 'en';
    w = mount({ statementUrl: 'https://example.com/a11y', coordinatorName: 'Dana', coordinatorPhone: '050-1234567', coordinatorEmail: 'a@b.co' });
    w.open();
    expect(infoRows()).toEqual([
      "This site's accessibility statement",
      'Accessibility coordinator: Dana',
      'Phone: 050-1234567',
      'Email: a@b.co',
    ]);
    expect(infoSection().querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe('tel:+972501234567');
  });

  it('any one value suppresses the notice; an undialable phone is shown as text (W-050)', () => {
    w = mount({ coordinatorPhone: '*6050' });
    w.open();
    expect(infoRows()).toEqual(['טלפון: *6050']);
    expect(infoSection().querySelector('a')).toBeNull();
    expect(infoSection().querySelector('.sk-missing')).toBeNull();
  });

  // KNOWN ISSUE: coordinatorEmail is not validated and goes straight into mailto: (observation 28)
  it('the email is used verbatim in mailto:', () => {
    w = mount({ coordinatorEmail: 'x@y.co?subject=hi&body=there' });
    w.open();
    expect(infoSection().querySelector('a')?.getAttribute('href')).toBe('mailto:x@y.co?subject=hi&body=there');
  });
});

// ---------------------------------------------------------------------------
// Footer: disclaimer and attribution (W-053, W-054, W-109, W-110)
// ---------------------------------------------------------------------------

describe('footer', () => {
  it('Hebrew disclaimer and attribution', () => {
    w = mount();
    w.open();
    const d = shadow().querySelector('.sk-foot .sk-disc')!;
    expect(d.querySelector('strong')?.textContent).toBe('כלי זה מתאים תצוגה בלבד');
    expect(d.textContent).toBe('כלי זה מתאים תצוגה בלבד ואינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.');
    const by = shadow().querySelector('.sk-foot .sk-by')!;
    expect(by.textContent).toBe('תוסף שקוף נבנה בהתנדבות על ידי יובל רחמים');
    expect(
      Array.from(by.querySelectorAll('a')).map((a) => [
        a.textContent,
        a.getAttribute('href'),
        a.getAttribute('target'),
        a.getAttribute('rel'),
        a.getAttribute('aria-label'),
      ]),
    ).toEqual([
      ['שקוף', 'https://shakuf.yuvalrahamim.com', '_blank', 'noopener noreferrer', 'שקוף — נפתח בכרטיסייה חדשה'],
      ['יובל רחמים', 'https://yuvalrahamim.com/', '_blank', 'noopener noreferrer', 'יובל רחמים — נפתח בכרטיסייה חדשה'],
    ]);
  });

  it('English disclaimer and transliterated attribution', () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    expect(shadow().querySelector('.sk-disc')!.textContent).toBe(
      'This tool adjusts display only and does not ensure conformance with SI 5568 or substitute for making this site accessible.',
    );
    const by = shadow().querySelector('.sk-by')!;
    expect(by.textContent).toBe('Shakuf built as a volunteer project by Yuval Rahamim');
    expect(Array.from(by.querySelectorAll('a')).map((a) => a.getAttribute('aria-label'))).toEqual([
      'Shakuf — opens in a new tab',
      'Yuval Rahamim — opens in a new tab',
    ]);
  });

  it('byName and byUrl replace the product link only; the author link is fixed', () => {
    w = mount({ byName: 'סוכנות דוגמה', byUrl: 'https://agency.example/' });
    w.open();
    const [product, author] = Array.from(shadow().querySelectorAll('.sk-by a'));
    expect(product!.textContent).toBe('סוכנות דוגמה');
    expect(product!.getAttribute('href')).toBe('https://agency.example/');
    expect(product!.getAttribute('aria-label')).toBe('סוכנות דוגמה — נפתח בכרטיסייה חדשה');
    expect(author!.getAttribute('href')).toBe('https://yuvalrahamim.com/');
    expect(shadow().querySelector('.sk-by')!.textContent).toBe('תוסף סוכנות דוגמה נבנה בהתנדבות על ידי יובל רחמים');
  });
});

// ---------------------------------------------------------------------------
// Persistence (W-080, W-081, W-121)
// ---------------------------------------------------------------------------

describe('persistence', () => {
  it('a reload restores every clicked preference, applied and shown, silently', async () => {
    w = mount();
    w.open();
    stepper('מרווח שורות').up.click();
    choices('ניגודיות')[2]!.click();
    toggle('הדגשת קישורים').click();
    const saved = localStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(saved!)).toEqual({ lineHeight: 1, contrast: 2, highlightLinks: 1 });

    // A reload: the old page goes away (destroy also clears storage), the new one boots with the stored value.
    unmount();
    expect(hostAttrs()).toEqual({});
    document.getElementById('shakuf-live')?.remove();
    localStorage.setItem(STORAGE_KEY, saved!);

    w = mount();
    expect(hostAttrs()).toEqual({
      'data-shakuf-contrast': 'invert',
      'data-shakuf-line': '1',
      'data-shakuf-links': '1',
    });
    expect(w.getPrefs()).toEqual({ lineHeight: 1, contrast: 2, highlightLinks: 1 });
    w.open();
    expect(stepper('מרווח שורות').value.textContent).toBe('מוגדל');
    expect(pressed(choices('ניגודיות'))).toEqual([false, false, true, false]);
    expect(toggle('הדגשת קישורים').getAttribute('aria-pressed')).toBe('true');
    await settle();
    expect(document.getElementById('shakuf-live')).toBeNull();
  });

  it('garbage in storage: bad JSON loads as nothing, bad values are dropped, high levels clamped', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    w = mount();
    expect(w.getPrefs()).toEqual({});
    unmount();

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ textSize: 2.5, lineHeight: -1, wordSpacing: '2', contrast: 7, bogus: 1, readableFont: 11 }),
    );
    w = mount();
    expect(w.getPrefs()).toEqual({ contrast: 3 });
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'mono' });
    // Boot does not rewrite storage.
    expect(stored()).toEqual({ textSize: 2.5, lineHeight: -1, wordSpacing: '2', contrast: 7, bogus: 1, readableFont: 11 });
  });

  it('initialPrefs: applied and saved when storage is empty, ignored otherwise (W-081)', () => {
    w = mount({ initialPrefs: { wordSpacing: 2, contrast: 9, nope: 1 } });
    expect(w.getPrefs()).toEqual({ wordSpacing: 2, contrast: 3 });
    expect(stored()).toEqual({ wordSpacing: 2, contrast: 3 });
  });

  it('the only storage written is the one localStorage key; nothing in sessionStorage or cookies', () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    w.hide();
    w.show();
    expect(Object.keys(localStorage)).toEqual([STORAGE_KEY]);
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
  });
});

// ---------------------------------------------------------------------------
// The npm API: mount() and the instance (W-116, W-117, W-120, W-035, W-087, W-090)
// ---------------------------------------------------------------------------

describe('npm entry and the instance API', () => {
  it('index exports exactly A11yWidget, mount and unmount', () => {
    expect(Object.keys(npmEntry).sort()).toEqual(['A11yWidget', 'mount', 'unmount']);
    expect(npmEntry.mount).toBe(mount);
  });

  it('the instance exposes the same members as window.shakuf', () => {
    w = npmEntry.mount();
    for (const m of ['open', 'close', 'toggle', 'hide', 'show', 'reset', 'getPrefs', 'setPrefs', 'setLanguage', 'destroy']) {
      expect(typeof (w as unknown as Record<string, unknown>)[m]).toBe('function');
    }
    expect(w.hidden).toBe(false);
    expect(w.lang).toBe('he');
  });

  // CHANGES IN REBUILD: placement moves from inline insets to data-pos + --sk-off on .sk (design-system §7.1); default accent #0b5fff → #007C80 (Q3)
  it('a second mount() returns the first instance and ignores its config', () => {
    w = mount({ position: 'top-left' });
    const again = mount({ position: 'bottom-right', accent: '#123456' });
    expect(again).toBe(w);
    expect(placed()).toBe('top-left 20px');
    expect(accent()).toBe('#007C80');
  });

  it('mount() before <body> throws and injects nothing (W-090, W-141)', () => {
    const body = document.body;
    document.documentElement.removeChild(body);
    try {
      expect(() => mount()).toThrow(
        '[shakuf] mount() called before <body> exists. Call it after DOMContentLoaded, or load the script with defer.',
      );
      expect(document.getElementById('shakuf-host-styles')).toBeNull();
    } finally {
      document.documentElement.appendChild(body);
    }
  });

  it('a stray #shakuf-root makes mount() throw the exact message (W-140)', () => {
    const other = document.createElement('div');
    other.id = 'shakuf-root';
    document.body.appendChild(other);
    expect(() => mount()).toThrow('[shakuf] Widget already mounted on this page.');
    other.remove();
  });

  it('toggle() opens and closes', () => {
    w = mount();
    w.toggle();
    expect(isOpen()).toBe(true);
    w.toggle();
    expect(isOpen()).toBe(false);
  });

  it('hide() closes the panel and hides the launcher, keeping prefs; open() still works while hidden; show() restores', () => {
    w = mount();
    w.setPrefs({ contrast: 1 });
    w.open();
    w.hide();
    expect(isOpen()).toBe(false);
    expect(launcher().hidden).toBe(true);
    expect(w.hidden).toBe(true);
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'high' });
    w.hide(); // idempotent
    w.open();
    expect(isOpen()).toBe(true);
    w.show();
    expect(launcher().hidden).toBe(false);
    expect(w.hidden).toBe(false);
  });

  it('hidden: true starts with the launcher hidden; only a boolean true counts via mount()', () => {
    w = mount({ hidden: true });
    expect(launcher().hidden).toBe(true);
    unmount();
    w = mount({ hidden: 'true' as unknown as boolean });
    expect(launcher().hidden).toBe(false);
  });

  // KNOWN ISSUE: hide() returns focus to the launcher and then hides it, leaving focus on a hidden element (observation 17)
  it('hide() with the panel open from the launcher: focus lands on the launcher, which is then hidden', async () => {
    fakeVisibility();
    w = mount();
    launcher().focus();
    launcher().click();
    await settle();
    const order: string[] = [];
    const l = launcher();
    l.addEventListener('focus', () => order.push(`focus hidden=${l.hidden}`));
    w.hide();
    order.push(`after hidden=${l.hidden}`);
    expect(order).toEqual(['focus hidden=false', 'after hidden=true']);
    expect(shadow().activeElement).toBe(l);
  });

  // CHANGES IN REBUILD: hide-for-visit adds sessionStorage 'shakuf:hidden:v1' and a toast; host show()/hide() still win (Q10, design-system §7.13)
  it('hide() is not persisted; the visitor hide is, for the visit; show() clears it', () => {
    w = mount();
    w.hide();
    expect(sessionStorage.length).toBe(0);
    unmount();
    w = mount();
    expect(launcher().hidden).toBe(false);

    w.open();
    hideButton().click();
    expect(sessionStorage.getItem('shakuf:hidden:v1')).toBe('1');
    expect(launcher().hidden).toBe(true);
    unmount();
    w = mount();
    expect(launcher().hidden).toBe(true);
    expect(w.hidden).toBe(true);
    w.show();
    expect(sessionStorage.getItem('shakuf:hidden:v1')).toBeNull();
    expect(launcher().hidden).toBe(false);
  });

  it('setPrefs() replaces wholesale; unknown ids dropped; non-integers dropped; levels clamped', () => {
    w = mount();
    w.setPrefs({ lineHeight: 1 });
    w.setPrefs({ wordSpacing: 2, bogus: 1, textAlign: 0.5, contrast: 5 });
    expect(w.getPrefs()).toEqual({ wordSpacing: 2, contrast: 3 });
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'mono', 'data-shakuf-word': '2' });
    expect(stored()).toEqual({ wordSpacing: 2, contrast: 3 });
    w.setPrefs('nonsense');
    expect(w.getPrefs()).toEqual({});
    expect(stored()).toBeNull();
  });

  it('getPrefs() returns a copy', () => {
    w = mount();
    w.setPrefs({ lineHeight: 1 });
    const p = w.getPrefs();
    p.lineHeight = 2;
    expect(w.getPrefs()).toEqual({ lineHeight: 1 });
  });

  it('mount option: host and live region go into the matched element (W-086)', async () => {
    document.body.insertAdjacentHTML('beforeend', '<div id="app"></div>');
    w = mount({ mount: '#app' });
    const app = document.getElementById('app')!;
    expect(root().parentElement).toBe(app);
    w.open();
    toggle('גופן קריא').click();
    await announced();
    expect(document.getElementById('shakuf-live')!.parentElement).toBe(app);
  });

  // KNOWN ISSUE: the warning names "data-mount" even when the value came from mount() (observation 11)
  it.each([
    ['##', '[shakuf] data-mount is not a valid CSS selector: ##'],
    ['#nothing', '[shakuf] data-mount matched no element: #nothing. Falling back to <body>.'],
  ])('mount option %s: warns and falls back to <body>', (sel, msg) => {
    w = mount({ mount: sel });
    expect(root().parentElement).toBe(document.body);
    expect(vi.mocked(console.warn).mock.calls.map((c) => c[0])).toEqual([msg]);
  });
});

// ---------------------------------------------------------------------------
// Language and direction (W-055 to W-058, W-085)
// ---------------------------------------------------------------------------

describe('language and direction', () => {
  it('Hebrew: dir="rtl" and lang="he" on the host, the panel, the launcher and the live region', async () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    await announced();
    const live = document.getElementById('shakuf-live')!;
    expect([root().dir, root().getAttribute('lang')]).toEqual(['rtl', null]);
    expect([panel()!.dir, panel()!.lang]).toEqual(['rtl', 'he']);
    expect(launcher().lang).toBe('he');
    expect([live.dir, live.lang]).toEqual(['rtl', 'he']);
    // The widget never writes dir on the host page.
    expect(document.documentElement.hasAttribute('dir')).toBe(false);
  });

  it('English: dir="ltr" everywhere the widget writes it', async () => {
    document.documentElement.lang = 'en';
    w = mount();
    w.open();
    toggle('Readable font').click();
    await announced();
    const live = document.getElementById('shakuf-live')!;
    expect(root().dir).toBe('ltr');
    expect([panel()!.dir, panel()!.lang]).toEqual(['ltr', 'en']);
    expect([live.dir, live.lang]).toEqual(['ltr', 'en']);
    expect(document.documentElement.hasAttribute('dir')).toBe(false);
  });

  it.each([
    ['en-GB', 'en'],
    ['HE-il', 'he'],
    ['ar', 'he'],
    ['', 'he'],
    ['fr', 'he'],
  ])('<html lang="%s"> resolves to %s', (lang, expected) => {
    document.documentElement.lang = lang;
    w = mount();
    expect(w.lang).toBe(expected);
  });

  it('<html dir> is ignored: an English page marked dir="rtl" still gets an LTR panel', () => {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'rtl';
    w = mount();
    expect(root().dir).toBe('ltr');
  });

  it('a runtime switch re-tags the live region and rebuilds the panel; dir changes alone are not watched', async () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    await announced();
    document.documentElement.lang = 'en';
    await settle();
    const live = document.getElementById('shakuf-live')!;
    expect([live.lang, live.dir]).toEqual(['en', 'ltr']);
    expect(root().dir).toBe('ltr');
    expect(toggle('Readable font').getAttribute('aria-pressed')).toBe('true');
    document.documentElement.dir = 'rtl';
    await settle();
    expect(root().dir).toBe('ltr');
  });

  it('the lang option pins the language and the document is no longer followed', async () => {
    w = mount({ lang: 'en' });
    expect(w.lang).toBe('en');
    document.documentElement.lang = 'en';
    await settle();
    document.documentElement.lang = 'he';
    await settle();
    expect(w.lang).toBe('en');
    expect(root().dir).toBe('ltr');
  });

  it('an unrecognised lang option falls back to the document and keeps following it', async () => {
    w = mount({ lang: 'de' });
    expect(w.lang).toBe('he');
    document.documentElement.lang = 'en';
    await settle();
    expect(w.lang).toBe('en');
  });

  it('setLanguage() with an unknown tag is ignored', () => {
    w = mount();
    w.setLanguage('xx');
    expect(w.lang).toBe('he');
    w.setLanguage('en-US');
    expect(w.lang).toBe('en');
  });
});

// ---------------------------------------------------------------------------
// Isolation: what is in the shadow root and what is in the light DOM (W-030, W-059, W-124 to W-126)
// ---------------------------------------------------------------------------

describe('isolation', () => {
  // CHANGES IN REBUILD: the shadow root gains the .sk wrapper; panel classes become sk-* (design-system §8)
  it('the shadow root is open and holds the style, the .sk wrapper (launcher, panel) and ruler; none of it is in the light DOM', () => {
    w = mount();
    expect(root().shadowRoot?.mode).toBe('open');
    w.open();
    toggle('סרגל קריאה').click();
    expect(Array.from(shadow().children).map((c) => `${c.tagName}.${c.className}`)).toEqual([
      'STYLE.',
      'DIV.sk',
      'DIV.a11y-reading-guide',
    ]);
    expect(Array.from(sk().children).map((c) => `${c.tagName}.${c.className}`)).toEqual([
      'BUTTON.sk-launch',
      'SECTION.sk-panel',
    ]);
    expect(root().children).toHaveLength(0);
    expect(document.querySelector('.sk, .sk-panel, .sk-launch, .a11y-reading-guide')).toBeNull();
  });

  it('the light DOM gains exactly the host div, the host stylesheet and, on the first announcement, the live region', async () => {
    const bodyBefore = Array.from(document.body.children);
    const headBefore = Array.from(document.head.children);
    w = mount();
    const added = (): string[] => [
      ...Array.from(document.head.children).filter((c) => !headBefore.includes(c)),
      ...Array.from(document.body.children).filter((c) => !bodyBefore.includes(c)),
    ].map((c) => `${c.tagName}#${c.id}`);
    expect(added()).toEqual(['STYLE#shakuf-host-styles', 'DIV#shakuf-root']);
    w.open();
    toggle('גופן קריא').click();
    await announced();
    expect(added()).toEqual(['STYLE#shakuf-host-styles', 'DIV#shakuf-root', 'DIV#shakuf-live']);
    expect(document.body.lastElementChild?.id).toBe('shakuf-live');
  });

  it('the live region: light DOM, status role, polite, atomic, visually hidden by inline clip styles', async () => {
    w = mount();
    w.open();
    toggle('גופן קריא').click();
    await announced();
    const live = document.getElementById('shakuf-live')!;
    expect(live.closest('#shakuf-root')).toBeNull();
    expect(live.getAttribute('role')).toBe('status');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.getAttribute('aria-atomic')).toBe('true');
    const s = live.style;
    expect([s.position, s.width, s.height, s.margin, s.padding, s.overflow, s.whiteSpace, s.border]).toEqual([
      'absolute',
      '1px',
      '1px',
      '-1px',
      '0px',
      'hidden',
      'nowrap',
      '0px',
    ]);
    expect(s.getPropertyValue('clip')).toMatch(/^rect\(0(px)? 0(px)? 0(px)? 0(px)?\)$/);
  });

  // CHANGES IN REBUILD: default accent #0b5fff → #007C80 (Q3); host box also gets inline !important display/opacity/visibility (Q15)
  it('the host div: fixed, top z-index, and display, opacity and visibility pinned !important; no accent on it', () => {
    w = mount();
    const s = root().style;
    expect([s.position, s.zIndex]).toEqual(['fixed', '2147483000']);
    expect(s.getPropertyPriority('position')).toBe('');
    expect(s.getPropertyPriority('z-index')).toBe('');
    expect([s.display, s.opacity, s.visibility]).toEqual(['block', '1', 'visible']);
    expect(['display', 'opacity', 'visibility'].map((p) => s.getPropertyPriority(p))).toEqual([
      'important',
      'important',
      'important',
    ]);
    expect(s.length).toBe(5);
    // The default accent is the stylesheet's own, so nothing is written for it.
    expect(sk().style.getPropertyValue('--sk-launch')).toBe('');
  });

  it('a pale accent gets near-black launcher text (W-033)', () => {
    w = mount({ accent: '#FFE45C' });
    // Rebuild: the accent moved to .sk as --sk-launch, and the near-black is the
    // design system's ink, #0F1E22, in place of #111111 (design-system §3, §7.2).
    expect(sk().style.getPropertyValue('--sk-launch')).toBe('#FFE45C');
    expect(sk().style.getPropertyValue('--sk-launch-fg')).toBe('#0F1E22');
  });

  // CHANGES IN REBUILD: the panel stylesheet is replaced by panel.css: pinned card / side card / bottom sheet layouts (design-system §7.3)
  it('CSS text only (jsdom has no layout): sheet, short-wide, pin, motion, forced-colours and print rules exist (W-075, W-082 to W-084)', () => {
    const css = PANEL_STYLES.replace(/\/\*[\s\S]*?\*\//g, '');
    // Phone sheet: at least 250 px of page stays visible, with a vh fallback before dvh;
    // on short screens (400% zoom) a floor of 300 px or the screen less 16 px wins (Phase 8, widget B1).
    expect(css).toMatch(/@media \(max-width: 480px\) \{[^@]*max-block-size: max\(min\(70vh, calc\(100vh - 250px\)\), min\(calc\(100vh - 16px\), 300px\)\);\s*max-block-size: max\(min\(70dvh, calc\(100dvh - 250px\)\), min\(calc\(100dvh - 16px\), 300px\)\);/);
    // Short and wide: a full-height card beside the launcher.
    expect(css).toMatch(/@media \(max-height: 560px\) and \(min-width: 481px\) \{[^@]*max-block-size: calc\(100vh - 24px\)/);
    // The default layout scrolls the whole card; data-fit=pin scrolls the body.
    expect(css).toMatch(/\.sk-panel \{[^}]*overflow-y: auto/);
    expect(css).toMatch(/\.sk\[data-fit=pin\] \.sk-body \{[^}]*overflow-y: auto/);
    // The card's width leaves its inline offset plus 16 px, so a large data-offset cannot push it off-screen (Phase 8, widget S1).
    expect(css).toMatch(/\.sk-panel \{[^}]*inline-size: min\(380px, calc\(100vw - var\(--sk-pi\) - 16px\)\)/);
    // Motion: one token, zeroed by the OS setting or by the stop-motion feature.
    expect(css).toContain('@media (prefers-reduced-motion: reduce) { .sk { --sk-move: 0; } }');
    expect(css).toContain('.sk[data-motion=off] { --sk-move: 0; }');
    expect(css).toMatch(/@media \(forced-colors: active\) \{[^@]*\.sk-sw \{ background: Canvas;/);
    expect(css).toContain('@media print { :host { display: none !important; } }');
  });

  // KNOWN ISSUE: with text size on, the text scaler also scales the widget's own live region (observation 18)
  it('the live region is scaled by text size', async () => {
    fakeFontSizes();
    w = mount();
    w.open();
    stepper('גודל טקסט').up.click();
    await announced();
    await settle();
    expect(document.getElementById('shakuf-live')!.style.fontSize).toBe('18.4px');
  });
});
