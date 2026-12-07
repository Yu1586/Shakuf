/**
 * Helpers for the characterisation suites (`characterisation*.test.ts`).
 *
 * Those suites pin the widget's behaviour as it is before the Phase 6 rebuild.
 * Nothing here computes an expected value from the source (no `t()` calls):
 * expectations are literals in the tests, so a changed string fails loudly.
 *
 * Remapped for the Phase 6 rebuild (design-system.md §8): the launcher, panel
 * and toast live in one `.sk` wrapper, and panel classes are `sk-*`. The build
 * shortens every `sk-*` name in dist/, so the helpers that also run against the
 * built file (`launcher`, `panel`, `sk`) select by structure, not by class.
 */
import { vi } from 'vitest';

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

/** The one wrapper in the shadow root that carries every token and placement attribute. */
export function sk(): HTMLElement {
  return shadow().querySelector<HTMLElement>('.sk')!;
}

/** Placement as the rebuild writes it: `data-pos` and `--sk-off` on `.sk`, e.g. "bottom-right 20px". */
export function placed(): string {
  return `${sk().getAttribute('data-pos')} ${sk().style.getPropertyValue('--sk-off')}`;
}

/**
 * The launcher colour the host asked for. The default accent (#007C80) writes
 * nothing, because the stylesheet already holds it; any other accent is written
 * on `.sk` as `--sk-launch` (design-system §7.2).
 */
export function accent(): string {
  return sk().style.getPropertyValue('--sk-launch') || '#007C80';
}

export function launcher(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('.sk > button')!;
}

export function panel(): HTMLElement | null {
  return shadow().querySelector<HTMLElement>('.sk > section');
}

export function isOpen(): boolean {
  const p = panel();
  return !!p && !p.hidden;
}

/**
 * The live region's text once the 250 ms quiet wait and the animation frame
 * after it have run (design-system.md Q13.4).
 */
export async function announced(): Promise<string> {
  await new Promise((r) => setTimeout(r, 300));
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

/** A toggle row button (`button.sk-tog`) by its accessible name. */
export function toggle(label: string): HTMLButtonElement {
  const btn = Array.from(shadow().querySelectorAll<HTMLButtonElement>('button.sk-tog')).find(
    (b) => b.getAttribute('aria-label') === label,
  );
  if (!btn) throw new Error(`no toggle "${label}"`);
  return btn;
}

export interface StepperParts {
  wrap: HTMLElement;
  down: HTMLButtonElement;
  up: HTMLButtonElement;
  /** The level name alone ("מוגדל"), as 0.4.2's value element showed it. */
  value: HTMLElement;
  /** The whole value ("מוגדל · 1 מתוך 2"), which the step buttons are described by. */
  full: HTMLElement;
  /** The meter segments (0.4.2: dots). */
  dots: HTMLElement[];
}

/** A stepper group by its visible label. */
export function stepper(label: string): StepperParts {
  const wrap = Array.from(shadow().querySelectorAll<HTMLElement>('.sk-step')).find(
    (w) => w.querySelector('.sk-l')?.textContent === label,
  );
  if (!wrap) throw new Error(`no stepper "${label}"`);
  const [down, up] = Array.from(wrap.querySelectorAll<HTMLButtonElement>('.sk-btn'));
  return {
    wrap,
    down: down!,
    up: up!,
    value: wrap.querySelector<HTMLElement>('.sk-vn')!,
    full: wrap.querySelector<HTMLElement>('.sk-v')!,
    dots: Array.from(wrap.querySelectorAll<HTMLElement>('.sk-meter i')),
  };
}

/** The option buttons of a choice group, by the group's label. */
export function choices(label: string): HTMLButtonElement[] {
  const wrap = Array.from(shadow().querySelectorAll<HTMLElement>('.sk-choice')).find(
    (w) => w.querySelector('.sk-l')?.textContent === label,
  );
  if (!wrap) throw new Error(`no choice "${label}"`);
  return Array.from(wrap.querySelectorAll<HTMLButtonElement>('button.sk-opt'));
}

export function pressed(btns: HTMLButtonElement[]): boolean[] {
  return btns.map((b) => b.getAttribute('aria-pressed') === 'true');
}

/** "איפוס כל ההגדרות": the first footer action. */
export function resetButton(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('.sk-acts > button')!;
}

/** "הסתרת הכפתור". */
export function hideButton(): HTMLButtonElement {
  return shadow().querySelectorAll<HTMLButtonElement>('.sk-acts > button')[1]!;
}

/** "ביטול האיפוס", shown after a reset. */
export function undoButton(): HTMLButtonElement {
  return shadow().querySelectorAll<HTMLButtonElement>('.sk-acts > button')[2]!;
}

export function closeButton(): HTMLButtonElement {
  return shadow().querySelector<HTMLButtonElement>('button.sk-close')!;
}

/** The five tabs, in order. */
export function tabs(): HTMLButtonElement[] {
  return Array.from(shadow().querySelectorAll<HTMLButtonElement>('[role=tab]'));
}

/** The five tab views (0.4.2: `section.group`), in order. */
export function views(): HTMLElement[] {
  return Array.from(shadow().querySelectorAll<HTMLElement>('.sk-view'));
}

/** jsdom reports every box as 0×0, which the list readers read as hidden. */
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
