import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeConfig } from '../src/config.js';
import { TextScaler } from '../src/host/text-scaler.js';
import { mount, unmount } from '../src/widget.js';

describe('normalizeConfig: one gate for data-* and mount()', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('fills defaults from nothing', () => {
    expect(normalizeConfig({})).toEqual({
      position: 'bottom-right',
      offset: 20,
      statementUrl: null,
      coordinatorName: null,
      coordinatorPhone: null,
      coordinatorEmail: null,
      accent: '#007C80',
      byUrl: null,
      byName: null,
      mount: null,
      motionExclude: null,
      lang: null,
      hidden: false,
      initialPrefs: null,
      theme: null,
      inline: null,
      zIndex: 2147483000,
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it.each([
    ['statementUrl', 'javascript:alert(1)', null],
    ['statementUrl', 'data:text/html,x', null],
    ['statementUrl', 'https://example.com/a11y', 'https://example.com/a11y'],
    ['statementUrl', 'mailto:a@b.co', 'mailto:a@b.co'],
    ['byUrl', 'vbscript:x', null],
    ['accent', 'red', '#007C80'],
    ['accent', '#123; background:url(x)', '#007C80'],
    ['accent', '#1E4FD8', '#1E4FD8'],
    ['position', 'middle', 'bottom-right'],
    ['position', 'top-start', 'top-start'],
    ['offset', -5, 20],
    ['offset', 500, 20],
    ['offset', 'abc', 20],
    ['offset', 0, 0],
    ['offset', '32', 32],
    ['motionExclude', 'x} body{display:none', null],
    ['motionExclude', '.marquee', '.marquee'],
    ['coordinatorName', '  יובל  ', 'יובל'],
    ['coordinatorName', '   ', null],
    ['coordinatorName', { toString: () => 'x' }, null],
    ['hidden', 'true', false],
    ['hidden', true, true],
    ['initialPrefs', [1, 2], null],
    ['initialPrefs', 'textSize=2', null],
  ] as const)('%s = %j → %j', (key, input, expected) => {
    const out = normalizeConfig({ [key]: input });
    const got = out[key as keyof typeof out];
    if (key === 'statementUrl' || key === 'byUrl') {
      expect(got === null ? null : new URL(got as string).href).toBe(
        expected === null ? null : new URL(expected).href,
      );
    } else {
      expect(got).toBe(expected);
    }
  });

  it('warns when it turns a supplied value down', () => {
    normalizeConfig({ statementUrl: 'javascript:alert(1)', accent: 'red', offset: -1 });
    const lines = vi.mocked(console.warn).mock.calls.map((c) => String(c[0]));
    expect(lines.some((l) => l.includes('statement-url'))).toBe(true);
    expect(lines.some((l) => l.includes('accent'))).toBe(true);
    expect(lines.some((l) => l.includes('offset'))).toBe(true);
  });

  it('mount() options pass through it', () => {
    document.body.innerHTML = '<main><p>x</p></main>';
    const w = mount({
      accent: 'red; color: expression(1)' as string,
      statementUrl: 'javascript:alert(1)',
      offset: -500,
    });
    w.open();
    const root = document.getElementById('shakuf-root')!;
    const sk = root.shadowRoot!.querySelector<HTMLElement>('.sk')!;
    expect(sk.style.getPropertyValue('--sk-launch')).toBe(''); // the default accent writes nothing
    const hrefs = Array.from(root.shadowRoot!.querySelectorAll('a')).map((a) => a.href);
    expect(hrefs.some((h) => h.startsWith('javascript:'))).toBe(false);
    expect(sk.style.getPropertyValue('--sk-off')).toBe('20px');
    unmount();
  });
});

describe('storage probe', () => {
  afterEach(() => unmount());

  it('probes localStorage once, not on every change', async () => {
    document.body.innerHTML = '<main><p>x</p></main>';
    // Fresh modules: the probe result is cached per page, and an earlier test
    // in this file has already run it.
    unmount();
    vi.resetModules();
    const fresh = await import('../src/widget.js');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const w = fresh.mount();
    for (let i = 0; i < 5; i++) w.setPrefs({ lineHeight: (i % 2) + 1 });
    w.reset();
    const probes = setItem.mock.calls.filter((c) => c[0] === '__a11y_probe__');
    expect(probes.length).toBe(1);
    // The real writes still happen.
    expect(setItem.mock.calls.filter((c) => c[0] === 'shakuf:prefs:v1').length).toBe(5);
    fresh.unmount();
  });
});

describe('TextScaler after a width change', () => {
  let base = 32;
  let scaler: TextScaler;

  const setWidth = (w: number): void => {
    Object.defineProperty(window, 'innerWidth', { value: w, configurable: true });
  };
  const resize = (): void => {
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(250);
  };
  const size = (): string => document.querySelector('h1')!.style.fontSize;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '<h1>כותרת</h1>';
    base = 32;
    setWidth(1024);
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      (el, pseudo) =>
        new Proxy(real(el, pseudo), {
          get: (t, p) => (p === 'fontSize' ? `${base}px` : (Reflect.get(t, p, t) as unknown)),
        }),
    );
    scaler = new TextScaler();
  });

  afterEach(() => {
    scaler.reset();
    vi.useRealTimers();
  });

  it('re-measures from the new base size', () => {
    scaler.set(1);
    expect(size()).toBe('36.8px');

    // Rotation: the site's own media query now makes the heading 24px.
    base = 24;
    setWidth(600);
    resize();
    expect(size()).toBe('27.6px');
  });

  it('ignores height-only resizes (a phone address bar)', () => {
    scaler.set(1);
    base = 24;
    resize();
    expect(size()).toBe('36.8px');
  });

  it('coalesces a burst of resize events into one pass', () => {
    scaler.set(1);
    const spy = vi.mocked(window.getComputedStyle);
    spy.mockClear();
    setWidth(700);
    for (let i = 0; i < 20; i++) window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(250);
    expect(spy.mock.calls.length).toBe(1);
  });

  it('leaves no listener behind after reset', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    scaler.set(2);
    scaler.reset();
    expect(remove.mock.calls.some((c) => c[0] === 'resize')).toBe(true);

    setWidth(500);
    resize();
    expect(document.querySelector('h1')!.hasAttribute('style')).toBe(false);
  });
});

describe('TextScaler puts the host style attribute back as written', () => {
  let scaler: TextScaler;
  const el = (): HTMLElement => document.body.firstElementChild as HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    scaler = new TextScaler();
  });

  afterEach(() => {
    scaler.reset();
    vi.useRealTimers();
  });

  it('restores an inline font-size with its original spelling', () => {
    document.body.innerHTML = '<h1 style="font-size:70px">כותרת</h1>';
    scaler.set(2);
    expect(el().style.fontSize).not.toBe('70px');
    scaler.reset();
    expect(el().getAttribute('style')).toBe('font-size:70px');
  });

  it('restores a style attribute that never had a font-size', () => {
    document.body.innerHTML = '<p style="color:red;margin:0">טקסט</p>';
    scaler.set(1);
    scaler.reset();
    expect(el().getAttribute('style')).toBe('color:red;margin:0');
  });

  it('keeps the original spelling across a width change', () => {
    document.body.innerHTML = '<h1 style="font-size:70px">כותרת</h1>';
    scaler.set(1);
    Object.defineProperty(window, 'innerWidth', { value: window.innerWidth + 300, configurable: true });
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(250);
    scaler.reset();
    expect(el().getAttribute('style')).toBe('font-size:70px');
  });

  it('keeps a change the host made while the text was scaled', () => {
    document.body.innerHTML = '<p style="color:red">טקסט</p>';
    scaler.set(1);
    el().style.color = 'blue';
    scaler.reset();
    expect(el().style.color).toBe('blue');
    expect(el().style.fontSize).toBe('');
  });
});
