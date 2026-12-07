/**
 * The installer accent, adjusted per theme (ui/accent.ts, design-system.md §2.4).
 *
 * Expected values are copied from docs/redesign/design-system/tables.md, the
 * table the design-system working file (accent.js) produced.
 */
import { describe, expect, it } from 'vitest';
import { accentVars, adjustAccent, contrast, DEFAULT_ACCENT, INK, normalizeHex, THEMES, type Theme } from '../src/ui/accent.js';

/** The eight guarantees, for one input in one theme. Returns the ones that fail. */
function failures(input: string, theme: Theme): string[] {
  const a = adjustAccent(input, theme);
  const out: string[] = [];
  const need = (name: string, ratio: number, min: number): void => {
    if (ratio < min) out.push(`${input} ${name} ${ratio.toFixed(2)} < ${min}`);
  };
  need('mark on card', contrast(a.accent, theme.card), 3);
  need('mark on soft', contrast(a.accent, theme.soft), 3);
  need('mark on tint', contrast(a.accent, a.tint), 3);
  need('on-accent', contrast(a.onAccent, a.accent), 4.5);
  need('text on card', contrast(a.text, theme.card), 4.5);
  need('text on soft', contrast(a.text, theme.soft), 4.5);
  need('label on tint', contrast(theme.fg, a.tint), 4.5);
  need('focus on card', contrast(a.focus, theme.card), 3);
  return out;
}

const NAMED = [
  '#007C80', '#3FD0CA', '#FFD400', '#7C3AED', '#D3D3D3', '#0B5FFF', '#1E4FD8', '#1E3A8A',
  '#E4572E', '#FF4FA3', '#FF7A00', '#A3E635', '#000000', '#FFFFFF',
];

/** A small seeded generator (mulberry32), so the sample is the same on every run. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('accent guarantees', () => {
  it.each(NAMED)('%s passes all eight in both themes', (hex) => {
    expect(failures(hex, THEMES.light)).toEqual([]);
    expect(failures(hex, THEMES.dark)).toEqual([]);
  });

  it('a seeded random sample of 600 colours, and every three-digit hex step of 3, pass all eight', () => {
    const rand = seeded(20261207);
    const sample: string[] = [];
    for (let i = 0; i < 600; i++) {
      sample.push('#' + Math.floor(rand() * 0x1000000).toString(16).padStart(6, '0'));
    }
    for (let r = 0; r < 16; r += 3) for (let g = 0; g < 16; g += 3) for (let b = 0; b < 16; b += 3) {
      sample.push('#' + [r, g, b].map((v) => v.toString(16)).join(''));
    }
    const bad = sample.flatMap((hex) => [...failures(hex, THEMES.light), ...failures(hex, THEMES.dark)]);
    expect(bad).toEqual([]);
  });

  it('a colour that already passes comes back unchanged', () => {
    expect(adjustAccent('#7C3AED', THEMES.light).accent).toBe('#7C3AED');
    expect(adjustAccent('#FFD400', THEMES.dark).accent).toBe('#FFD400');
    expect(adjustAccent('#E4572E', THEMES.light).accent).toBe('#E4572E');
  });
});

describe('accent values match the design-system table', () => {
  it.each([
    // input, light [accent, text, tint], dark [accent, text, tint]
    ['#FFD400', ['#AA8D04', '#866E04', '#FAF8F0'], ['#FFD400', '#FFD400', '#544B1B']],
    ['#7C3AED', ['#7C3AED', '#7C3AED', '#EDE3FC'], ['#8F5CFE', '#9971FE', '#392F4E']],
    ['#D3D3D3', ['#8E8E8E', '#707070', '#F6F6F6'], ['#D3D3D3', '#D3D3D3', '#4A4A49']],
    ['#0B5FFF', ['#0B5FFF', '#0B5FFF', '#DDE9FF'], ['#3176FF', '#4986FE', '#27344E']],
    ['#1E4FD8', ['#1E4FD8', '#1E4FD8', '#E0E6FA'], ['#3F76FE', '#5286FE', '#29344E']],
    ['#E4572E', ['#E4572E', '#CD4113', '#FBE7E2'], ['#E4572E', '#EB5E35', '#4E2F25']],
    ['#FF7A00', ['#E36C01', '#B75500', '#FDF6F0'], ['#FF7A00', '#FF7A00', '#54371B']],
    ['#000000', ['#000000', '#000000', '#DBDBDB'], ['#7F7F7F', '#8A8A8A', '#363635']],
    ['#FFFFFF', ['#8F8F8F', '#717171', '#F8F8F8'], ['#FFFFFF', '#FFFFFF', '#545453']],
  ] as const)('%s', (hex, light, dark) => {
    const l = adjustAccent(hex, THEMES.light);
    const d = adjustAccent(hex, THEMES.dark);
    expect([l.accent, l.text, l.tint]).toEqual(light);
    expect([d.accent, d.text, d.tint]).toEqual(dark);
  });

  it('the focus ring falls back to ink when the accent is too close to the focus blue', () => {
    expect(adjustAccent('#1E4FD8', THEMES.light).focus).toBe(INK);
    expect(adjustAccent('#1E3A8A', THEMES.light).focus).toBe(INK);
    expect(adjustAccent('#E4572E', THEMES.light).focus).toBe('#2A4FB5');
  });
});

describe('accentVars', () => {
  it('writes nothing for the default, in either case or form', () => {
    expect(DEFAULT_ACCENT).toBe('#007C80');
    expect(accentVars('#007C80')).toEqual([]);
    expect(accentVars('#007c80')).toEqual([]);
  });

  it('writes the launcher colour exactly, its figure, and five colours per theme', () => {
    const vars = new Map(accentVars('#ffd400'));
    expect([...vars.keys()]).toEqual([
      '--sk-launch', '--sk-launch-fg',
      '--sk-al', '--sk-aol', '--sk-atl', '--sk-asl', '--sk-fl',
      '--sk-ad', '--sk-aod', '--sk-atd', '--sk-asd', '--sk-fd',
    ]);
    expect(vars.get('--sk-launch')).toBe('#FFD400');
    expect(vars.get('--sk-launch-fg')).toBe(INK);
    expect(vars.get('--sk-al')).toBe('#AA8D04');
    expect(vars.get('--sk-ad')).toBe('#FFD400');
  });

  it('normalises #rgb to #RRGGBB', () => {
    expect(normalizeHex('#f0a')).toBe('#FF00AA');
  });
});
