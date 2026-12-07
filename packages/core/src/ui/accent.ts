/**
 * The installer accent, adjusted per theme (design-system.md §2.4).
 *
 * An installer gives one colour. The launcher sits on their page and keeps it
 * exactly. Inside the panel the same colour has to work as a state mark on the
 * light card and on the dark one, so it is run once per theme through a short
 * search that keeps the hue and moves only OKLCH lightness, by the smallest
 * step that passes. A colour that already passes comes back unchanged.
 *
 * Eight guarantees hold for every input, in both themes:
 *   1–3. state mark ≥ 3:1 on the card, the soft row and its own tint;
 *   4.   the colour drawn on it (on-accent) ≥ 4.5:1;
 *   5–6. accent text ≥ 4.5:1 on the card and the soft row;
 *   7.   label text ≥ 4.5:1 on the tint;
 *   8.   focus ring ≥ 3:1 on the card.
 *
 * The OKLab matrices are written at six decimals. The full-precision version in
 * the design-system working files gives the same result for 6,095 of 6,096
 * colours tested; the one that differs moves by one lightness step, and every
 * guarantee still holds (test/accent.test.ts checks them directly).
 */
type Channels = [number, number, number];

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number): number => (c <= 0.003131 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** `#rgb` or `#rrggbb` to sRGB channels in 0..1. config.ts guarantees one of the two forms. */
const channels = (hex: string): Channels => {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255) as Channels;
};

/** sRGB channels (clamped) to `#RRGGBB`, upper case. */
const toHex = (c: number[]): string =>
  '#' +
  c
    .map((v) => ('0' + Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16)).slice(-2))
    .join('')
    .toUpperCase();

const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map(toLinear) as Channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio between two hex colours. */
export const contrast = (a: string, b: string): number => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** Hex to OKLab [L, a, b]. */
const oklab = (hex: string): Channels => {
  const [r, g, b] = channels(hex).map(toLinear) as Channels;
  const l = Math.cbrt(0.412221 * r + 0.536333 * g + 0.051446 * b);
  const m = Math.cbrt(0.211903 * r + 0.6807 * g + 0.107397 * b);
  const s = Math.cbrt(0.088302 * r + 0.281719 * g + 0.629979 * b);
  return [
    0.210454 * l + 0.793618 * m - 0.004072 * s,
    1.977998 * l - 2.428592 * m + 0.450594 * s,
    0.025904 * l + 0.782772 * m - 0.808676 * s,
  ];
};

/** OKLCH to hex. Chroma drops in 0.002 steps until the colour is inside sRGB, so hue is kept. */
const fromOklch = (L: number, C: number, H: number): string => {
  for (let k = C; k >= 0; k -= 0.002) {
    const A = k * Math.cos(H);
    const B = k * Math.sin(H);
    const l = (L + 0.396338 * A + 0.215804 * B) ** 3;
    const m = (L - 0.105561 * A - 0.063854 * B) ** 3;
    const s = (L - 0.089484 * A - 1.291486 * B) ** 3;
    const rgb = [
      4.076742 * l - 3.307712 * m + 0.23097 * s,
      -1.268438 * l + 2.609757 * m - 0.341319 * s,
      -0.004196 * l - 0.703419 * m + 1.707615 * s,
    ];
    if (rgb.every((v) => v >= -1e-4 && v <= 1.0001)) return toHex(rgb.map(toGamma));
  }
  const grey = toGamma(L ** 3);
  return toHex([grey, grey, grey]);
};

/** `a` mixed into `b` at weight `t`, in sRGB. */
const mix = (a: string, b: string, t: number): string => {
  const B = channels(b);
  return toHex(channels(a).map((v, i) => v * t + B[i]! * (1 - t)));
};

/** OKLab distance. */
const distance = (a: string, b: string): number => {
  const x = oklab(a);
  const y = oklab(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

/**
 * The first colour, walking OKLCH lightness in 0.005 steps from `hex` towards
 * `direction` (−1 darker, +1 lighter), that satisfies `ok`. `hex` itself when it
 * already does.
 */
const walk = (hex: string, direction: number, ok: (c: string) => boolean): string => {
  if (ok(hex)) return hex;
  const [L0, a, b] = oklab(hex);
  const C = Math.hypot(a, b);
  const H = Math.atan2(b, a);
  for (let d = 0.005; d <= 1; d += 0.005) {
    const L = Math.min(1, Math.max(0, L0 + direction * d));
    const c = fromOklch(L, C, H);
    if (ok(c)) return c;
    if (L === 0 || L === 1) break;
  }
  return direction < 0 ? '#000000' : '#FFFFFF';
};

const WHITE = '#FFFFFF';
/** Panel ink (`--sk-fg` light). Also the launcher figure on a pale accent. */
export const INK = '#0F1E22';

export interface Theme {
  /** −1: search darker (light theme); +1: search lighter (dark theme). */
  direction: number;
  card: string;
  soft: string;
  fg: string;
  /** The on-accent colour in this theme; in the light theme white wins when it contrasts more. */
  ink: string;
  focus: string;
  /** Starting weight of the accent in the chosen-option tint. */
  tint: number;
}

const LIGHT: Theme = { direction: -1, card: WHITE, soft: '#F4F8F8', fg: INK, ink: INK, focus: '#2A4FB5', tint: 0.14 };
const DARK: Theme = { direction: 1, card: '#242422', soft: '#1B1B1A', fg: '#F0F0EC', ink: '#141413', focus: '#8FB8FF', tint: 0.22 };

/** The five panel colours for one theme. */
export interface AdjustedAccent {
  /** State marks: switch track, selected tab bar, meter, chosen option. */
  accent: string;
  /** Drawn on an accent fill (the switch knob). */
  onAccent: string;
  /** Links, hovered rows, the done tick. */
  text: string;
  /** Behind the chosen option. */
  tint: string;
  /** The focus ring. */
  focus: string;
}

/** design-system.md §2.4 steps 1–5, for one theme. */
export function adjustAccent(input: string, theme: Theme): AdjustedAccent {
  const { direction, card, soft, fg, ink, focus } = theme;
  const on = (c: string): string => (direction > 0 || contrast(c, ink) > contrast(c, WHITE) ? ink : WHITE);
  const accent = walk(input, direction, (c) => contrast(c, card) >= 3 && contrast(c, soft) >= 3 && contrast(c, on(c)) >= 4.5);
  const text = walk(input, direction, (c) => contrast(c, card) >= 4.5 && contrast(c, soft) >= 4.5);
  let weight = theme.tint;
  let tint = mix(accent, card, weight);
  while (weight > 0 && (contrast(accent, tint) < 3 || contrast(fg, tint) < 4.5)) {
    weight = Math.max(0, weight - 0.02);
    tint = mix(accent, card, weight);
  }
  return { accent, onAccent: on(accent), text, tint, focus: distance(accent, focus) < 0.1 ? fg : focus };
}

export const THEMES = { light: LIGHT, dark: DARK } as const;

/** The default accent. The stylesheet carries tuned presets for it, so nothing is written inline. */
export const DEFAULT_ACCENT = '#007C80';

/** Normalises `#rgb` / `#rrggbb` to `#RRGGBB`. */
export const normalizeHex = (hex: string): string => toHex(channels(hex));

/**
 * The custom properties the widget writes inline on `.sk` for an installer
 * colour, as [name, value] pairs. Empty for the default.
 *
 * `--sk-launch` and `--sk-launch-fg` colour the launcher (the installer's exact
 * colour, with white or ink, whichever contrasts more). The other ten are the
 * five panel colours for each theme; the stylesheet picks one set per theme.
 */
export function accentVars(input: string): Array<[string, string]> {
  const hex = normalizeHex(input);
  if (hex === DEFAULT_ACCENT) return [];
  const light = adjustAccent(hex, LIGHT);
  const dark = adjustAccent(hex, DARK);
  return [
    ['--sk-launch', hex],
    ['--sk-launch-fg', contrast(hex, WHITE) >= contrast(hex, INK) ? WHITE : INK],
    ['--sk-al', light.accent],
    ['--sk-aol', light.onAccent],
    ['--sk-atl', light.text],
    ['--sk-asl', light.tint],
    ['--sk-fl', light.focus],
    ['--sk-ad', dark.accent],
    ['--sk-aod', dark.onAccent],
    ['--sk-atd', dark.text],
    ['--sk-asd', dark.tint],
    ['--sk-fd', dark.focus],
  ];
}
