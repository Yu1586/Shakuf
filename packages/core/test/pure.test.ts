import { describe, expect, it } from 'vitest';
import { safeSelector } from '../src/config.js';
import { parseLang } from '../src/i18n/index.js';
import { sanitizePrefs } from '../src/storage.js';
import { accentVars, contrast, INK } from '../src/ui/accent.js';
import { telHref } from '../src/ui/phone.js';

describe('telHref', () => {
  it.each([
    ['03-1234567', '+97231234567'],
    ['050-123-4567', '+972501234567'],
    ['+972 50 123 4567', '+972501234567'],
    ['00972501234567', '+972501234567'],
    ['972501234567', '+972501234567'],
    // Country code and trunk zero both written.
    ['+972 0 50 123 4567', '+972501234567'],
    // International, not Israeli: left as dialled, never rewritten as +972.
    ['+1 212 555 0100', '+12125550100'],
    ['0044 20 7946 0958', '+442079460958'],
  ])('%s → %s', (raw, href) => {
    expect(telHref(raw)).toBe(href);
  });

  it.each([null, undefined, '', '   ', 'call us', '05+3', '123', 'javascript:alert(1)'])(
    'rejects %s',
    (raw) => {
      expect(telHref(raw)).toBe('');
    },
  );
});

describe('sanitizePrefs', () => {
  it('keeps integers 0..10', () => {
    expect(sanitizePrefs({ textSize: 2, contrast: 0, x: 10 })).toEqual({
      textSize: 2,
      contrast: 0,
      x: 10,
    });
  });

  it('drops anything else', () => {
    expect(
      sanitizePrefs({ a: -1, b: 11, c: 1.5, d: '2', e: null, f: true, g: NaN, h: Infinity }),
    ).toEqual({});
  });

  it.each([null, undefined, 3, 'x', [1, 2], true])('returns {} for %s', (input) => {
    expect(sanitizePrefs(input)).toEqual({});
  });

  it('does not let __proto__ or constructor reach the prototype', () => {
    // JSON.parse creates an own "__proto__" key, which is exactly how a
    // hand-edited localStorage value would arrive.
    const out = sanitizePrefs(JSON.parse('{"__proto__":{"polluted":1},"constructor":2}'));
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    expect((out as Record<string, unknown>)['polluted']).toBeUndefined();
  });
});

describe('parseLang', () => {
  it.each([
    ['he', 'he'],
    ['he-IL', 'he'],
    ['EN', 'en'],
    [' en-GB-oxendict ', 'en'],
    ['ar', null],
    ['', null],
    [null, null],
    [undefined, null],
  ])('%s → %s', (raw, lang) => {
    expect(parseLang(raw)).toBe(lang);
  });
});

// ui/color.ts was removed in the rebuild; its contrast maths and the launcher
// figure colour live in ui/accent.ts (test/accent.test.ts covers the rest).
describe('contrast / launcher figure colour', () => {
  it('matches the WCAG extremes', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrast('#fff', '#ffffff')).toBeCloseTo(1, 5);
  });

  it('picks the more legible figure colour for the launcher: white, or the panel ink', () => {
    const fg = (hex: string): string => new Map(accentVars(hex)).get('--sk-launch-fg')!;
    expect(fg('#0b5fff')).toBe('#FFFFFF');
    expect(fg('#1e4fd8')).toBe('#FFFFFF');
    expect(fg('#ffe600')).toBe(INK);
    expect(fg('#f0f0f0')).toBe(INK);
  });
});

describe('safeSelector', () => {
  it('passes valid selectors through', () => {
    expect(safeSelector('.marquee', 'motion-exclude')).toBe('.marquee');
    expect(safeSelector('[data-still] > li', 'motion-exclude')).toBe('[data-still] > li');
  });

  it.each(['x} body{display:none} .y{', '.a{', '}', '[[', ''])('rejects %s', (raw) => {
    expect(safeSelector(raw, 'motion-exclude')).toBeNull();
  });
});
