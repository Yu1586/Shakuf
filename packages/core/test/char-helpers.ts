/**
 * Helpers for the characterisation suites (`characterisation*.test.ts`).
 *
 * Those suites pin the widget's behaviour as it is before the Phase 6 rebuild.
 * Nothing here computes an expected value from the source (no `t()` calls):
 * expectations are literals in the tests, so a changed string fails loudly.
 *
 * SELECTORS ARE 0.4.2 CLASS NAMES (`.launcher`, `.panel`, `.toggle`, `.stepper`,
 * `.chip`, `.nav-btn`, ...). design-system.md §8 renames the panel classes to
 * `sk-*` under a `.sk` wrapper. In the rebuild, remap these helpers first, before
 * reading any failure as lost behaviour.
 */
import { vi } from 'vitest';
import { settle } from './helpers.js';

export const STORAGE_KEY = 'shakuf:prefs:v1';

export function root(): HTMLElement {
  const r = document.getElementById('shakuf-root');
  if (!r) throw new Error('widget not mounted');
  return r;
}

export function shadow(): ShadowRoot {
  const s = root().shadowRoot;
  if (!s) throw new Error('no shadow root');
  return s;
}

export function launcher(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('.launcher')!;
}

export function panel(): HTMLElement | null {
  return shadow().querySelector<HTMLElement>('.panel');
}

export function isOpen(): boolean {
  const p = panel();
  return !!p && !p.hidden;
}

/** The live region's text once the pending animation frame has run. */
export async function announced(): Promise<string> {
  await settle();
  return document.getElementById('shakuf-live')?.textContent ?? '';
}

/** Every `data-shakuf-*` attribute on `<html>`, sorted. */
export function hostAttrs(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of Array.from(document.documentElement.attributes).sort((x, y) =>
    x.name.localeCompare(y.name),
  )) {
    if (a.name.startsWith('data-shakuf-')) out[a.name] = a.value;
  }
  return out;
}

export function stored(): unknown {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
}

/** A toggle button (`button.toggle`, not a choice option) by its accessible name. */
export function toggle(label: string): HTMLButtonElement {
  const btn = Array.from(shadow().querySelectorAll<HTMLButtonElement>('button.toggle:not(.choice)')).find(
    (b) => b.getAttribute('aria-label') === label,
  );
  if (!btn) throw new Error(`no toggle "${label}"`);
  return btn;
}

export interface StepperParts {
  wrap: HTMLElement;
  down: HTMLButtonElement;
  up: HTMLButtonElement;
  value: HTMLElement;
  dots: HTMLElement[];
}

/** A stepper group by its visible label. */
export function stepper(label: string): StepperParts {
  const wrap = Array.from(shadow().querySelectorAll<HTMLElement>('.stepper')).find(
    (w) => w.querySelector('.stepper-label')?.textContent === label && w.querySelector('.step-btn'),
  );
  if (!wrap) throw new Error(`no stepper "${label}"`);
  const [down, up] = Array.from(wrap.querySelectorAll<HTMLButtonElement>('.step-btn'));
  return {
    wrap,
    down: down!,
    up: up!,
    value: wrap.querySelector<HTMLElement>('.step-value')!,
    dots: Array.from(wrap.querySelectorAll<HTMLElement>('.step-dot')),
  };
}

/** The option buttons of a choice group, by the group's label. */
export function choices(label: string): HTMLButtonElement[] {
  const wrap = Array.from(shadow().querySelectorAll<HTMLElement>('.stepper')).find(
    (w) => w.querySelector('.stepper-label')?.textContent === label && w.querySelector('.choices'),
  );
  if (!wrap) throw new Error(`no choice "${label}"`);
  return Array.from(wrap.querySelectorAll<HTMLButtonElement>('button.choice'));
}

export function pressed(btns: HTMLButtonElement[]): boolean[] {
  return btns.map((b) => b.getAttribute('aria-pressed') === 'true');
}

export function resetButton(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('button.reset')!;
}

export function closeButton(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('button.close')!;
}

/** jsdom reports every box as 0×0, which the focus trap and the list readers read as hidden. */
export function fakeVisibility(): void {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(10);
}

/** jsdom computes no font sizes; give every element 16px so the scaler has a base. */
export function fakeFontSizes(): void {
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const cs = real(el, pseudo);
    return new Proxy(cs, {
      get: (target, prop) =>
        prop === 'fontSize' ? '16px' : (Reflect.get(target, prop, target) as unknown),
    });
  });
}

/**
 * jsdom has neither `scrollIntoView` nor `matchMedia`, and `jumpTo` calls both.
 * Without these the jump throws after the panel has closed, and the
 * announcement never fires: that would pin jsdom, not the widget.
 */
export const scrollCalls: Array<ScrollIntoViewOptions | boolean | undefined> = [];
export let reducedMotion = false;
export function setReducedMotion(on: boolean): void {
  reducedMotion = on;
}
export function stubScrolling(): void {
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value(this: Element, arg?: ScrollIntoViewOptions | boolean) {
      scrollCalls.push(arg);
    },
  });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
}

export function keydown(target: EventTarget, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e;
}
