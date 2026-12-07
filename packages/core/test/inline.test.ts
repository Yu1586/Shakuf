/**
 * Inline mode (`data-inline` / `mount({ inline })`): the panel rendered inside a
 * host element, always open, with no corner launcher. Decision log, 2026-12-07
 * "hero gets a widget inline mode".
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PANEL_STYLES } from '../src/ui/styles.js';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import { announced, choices, hostAttrs, keydown, panel, resetButton, root, shadow, sk, stepper, stored, tabs, toggle } from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

let w: A11yWidget;

const stage = (): HTMLElement => document.getElementById('stage')!;
const warnings = (): string[] => vi.mocked(console.warn).mock.calls.map((c) => String(c[0]));

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('data-motion');
  document.body.innerHTML = `${HOST_PAGE}<section id="stage"></section>`;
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

describe('inline render', () => {
  it('by selector: the host goes inside the target, in flow, with the panel open and no launcher', () => {
    w = mount({ inline: '#stage' });
    expect(warnings()).toEqual([]);
    expect(root().parentElement).toBe(stage());
    expect(root().style.position).toBe('relative');
    expect(root().style.height).toBe('100%');
    expect(root().style.zIndex).toBe('');
    expect(Array.from(sk().children).map((c) => c.tagName)).toEqual(['SECTION']);
    expect(shadow().querySelector('.sk-launch')).toBeNull();
    expect(panel()!.hidden).toBe(false);
    expect(sk().hasAttribute('data-inline')).toBe(true);
    expect(sk().hasAttribute('data-pos')).toBe(false);
    expect(w.hidden).toBe(false);
  });

  it('by element, from mount()', () => {
    w = mount({ inline: stage() });
    expect(root().parentElement).toBe(stage());
    expect(panel()!.hidden).toBe(false);
  });

  it('no close button and no "hide the button"; reset and undo stay', () => {
    w = mount({ inline: '#stage' });
    expect(shadow().querySelector('.sk-close')).toBeNull();
    expect(Array.from(shadow().querySelectorAll('.sk-acts button')).map((b) => b.textContent)).toEqual([
      'איפוס כל ההגדרות',
      'ביטול האיפוס',
    ]);
  });

  it('does not take focus on mount', () => {
    const btn = document.querySelector<HTMLButtonElement>('main button')!;
    btn.focus();
    w = mount({ inline: '#stage' });
    expect(document.activeElement).toBe(btn);
  });

  it('no layout, focus-cover or toast state: data-fit and the flags are never written', () => {
    w = mount({ inline: '#stage' });
    document.querySelector<HTMLElement>('main a')!.focus();
    expect(sk().hasAttribute('data-fit')).toBe(false);
    expect(sk().hasAttribute('data-flip')).toBe(false);
    expect(sk().hasAttribute('data-fold')).toBe(false);
  });

  it('the stylesheet puts the card in flow and lets a short container scroll it', () => {
    expect(PANEL_STYLES).toContain('.sk[data-inline] { block-size: 100%; }');
    expect(PANEL_STYLES).toMatch(/\.sk\[data-inline\] \.sk-panel \{\s*position: static; inline-size: auto; max-block-size: 100%;/);
  });

  it('the session hide key does not hide an inline panel', () => {
    sessionStorage.setItem('shakuf:hidden:v1', '1');
    w = mount({ inline: '#stage' });
    expect(panel()!.hidden).toBe(false);
  });
});

describe('fallback when the target is missing', () => {
  it.each([
    ['#nowhere', '[shakuf] data-inline matched no element: #nowhere. Showing the launcher instead.'],
    ['##', '[shakuf] data-inline is not a valid CSS selector: ##. Showing the launcher instead.'],
  ])('%s: one warning, the normal launcher', (selector, message) => {
    w = mount({ inline: selector });
    expect(warnings()).toEqual([message]);
    expect(root().parentElement).toBe(document.body);
    expect(root().style.position).toBe('fixed');
    expect(shadow().querySelector('.sk > button')).not.toBeNull();
    expect(panel()).toBeNull();
    expect(sk().getAttribute('data-pos')).toBe('bottom-right');
  });

  it('a detached element: one warning, the normal launcher', () => {
    w = mount({ inline: document.createElement('div') });
    expect(warnings()).toEqual(['[shakuf] inline element is not in the page. Showing the launcher instead.']);
    expect(shadow().querySelector('.sk > button')).not.toBeNull();
  });
});

describe('features still apply to the whole page', () => {
  it('attributes on <html>, the ruler in its own fixed host, storage and announcements as usual', async () => {
    w = mount({ inline: '#stage' });
    toggle('גופן קריא').click();
    choices('ניגודיות')[1]!.click();
    stepper('מרווח שורות').up.click();
    expect(hostAttrs()).toEqual({
      'data-shakuf-contrast': 'high',
      'data-shakuf-font': 'readable',
      'data-shakuf-line': '1',
    });
    expect(stored()).toEqual({ readableFont: 1, contrast: 1, lineHeight: 1 });
    expect(await announced()).toBe('מרווח שורות: מוגדל, 1 מתוך 2');
    expect(document.getElementById('shakuf-live')!.parentElement).toBe(document.body);

    toggle('סרגל קריאה').click();
    const ruler = document.getElementById('shakuf-ruler')!;
    expect(ruler.parentElement).toBe(document.body);
    expect(ruler.style.position).toBe('fixed');
    expect(ruler.shadowRoot!.querySelector('.a11y-reading-guide')).not.toBeNull();
    expect(shadow().querySelector('.a11y-reading-guide')).toBeNull();

    toggle('סמן עכבר גדול').click();
    expect(hostAttrs()['data-shakuf-cursor']).toBe('big');

    resetButton().click();
    expect(hostAttrs()).toEqual({});
    expect(ruler.shadowRoot!.querySelector('.a11y-reading-guide')).toBeNull();
  });

  it('the ruler ignores focus inside the inline panel', async () => {
    w = mount({ inline: '#stage' });
    toggle('סרגל קריאה').click();
    const band = document.getElementById('shakuf-ruler')!.shadowRoot!.querySelector<HTMLElement>('.a11y-reading-guide')!;
    toggle('גופן קריא').focus();
    await settle();
    expect(band.hidden).toBe(true);
  });

  it('motion bridge, data-theme and the accent work the same', async () => {
    w = mount({ inline: '#stage', theme: 'dark', accent: '#7C3AED' });
    expect(sk().getAttribute('data-theme')).toBe('dark');
    expect(sk().style.getPropertyValue('--sk-ad')).toBe('#8F5CFE');
    document.documentElement.setAttribute('data-motion', 'paused');
    await settle();
    expect(sk().getAttribute('data-motion')).toBe('off');
  });

  it('stored preferences apply on mount', () => {
    localStorage.setItem('shakuf:prefs:v1', JSON.stringify({ highlightLinks: 1 }));
    w = mount({ inline: '#stage' });
    expect(hostAttrs()).toEqual({ 'data-shakuf-links': '1' });
    expect(toggle('הדגשת קישורים').getAttribute('aria-pressed')).toBe('true');
  });

  it('a language switch rebuilds the panel in place, still open', async () => {
    w = mount({ inline: '#stage' });
    document.documentElement.lang = 'en';
    await settle();
    expect(panel()!.hidden).toBe(false);
    expect(tabs()[0]!.textContent).toBe('Text');
    expect(root().parentElement).toBe(stage());
  });
});

describe('the API in inline mode', () => {
  it('open() focuses the title and scrolls it into view', () => {
    w = mount({ inline: '#stage' });
    const scroll = vi.fn();
    const title = panel()!.querySelector('h2')!;
    (title as unknown as { scrollIntoView: typeof scroll }).scrollIntoView = scroll;
    w.open();
    expect(shadow().activeElement).toBe(title);
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('close() and toggle() never close it', () => {
    w = mount({ inline: '#stage' });
    w.close();
    expect(panel()!.hidden).toBe(false);
    w.toggle();
    expect(panel()!.hidden).toBe(false);
  });

  it('hide() and show() hide and show the inline panel; open() does nothing while hidden', () => {
    w = mount({ inline: '#stage' });
    w.hide();
    expect(panel()!.hidden).toBe(true);
    expect(w.hidden).toBe(true);
    w.open();
    expect(panel()!.hidden).toBe(true);
    expect(shadow().activeElement).toBeNull();
    w.show();
    expect(panel()!.hidden).toBe(false);
    expect(w.hidden).toBe(false);
    expect(sessionStorage.length).toBe(0);
  });

  it('hidden: true (data-hidden) starts the inline panel hidden', () => {
    w = mount({ inline: '#stage', hidden: true });
    expect(panel()!.hidden).toBe(true);
    w.show();
    expect(panel()!.hidden).toBe(false);
  });

  it('Escape closes an open list and is consumed; with nothing to close it is left to the page', () => {
    w = mount({ inline: '#stage' });
    const onDoc = vi.fn();
    document.addEventListener('keydown', onDoc);
    tabs()[3]!.click();
    const nav = shadow().querySelector<HTMLButtonElement>('.sk-nav')!;
    nav.click();
    nav.focus();
    keydown(nav, 'Escape');
    expect(nav.getAttribute('aria-expanded')).toBe('false');
    expect(onDoc).not.toHaveBeenCalled();
    const e = keydown(nav, 'Escape');
    expect(e.defaultPrevented).toBe(false);
    expect(onDoc).toHaveBeenCalledTimes(1);
    expect(panel()!.hidden).toBe(false);
    document.removeEventListener('keydown', onDoc);
  });

  it('destroy() removes the inline host and the ruler host', () => {
    w = mount({ inline: '#stage' });
    toggle('סרגל קריאה').click();
    w.destroy();
    expect(document.getElementById('shakuf-root')).toBeNull();
    expect(document.getElementById('shakuf-ruler')).toBeNull();
    expect(stage().children).toHaveLength(0);
  });
});
