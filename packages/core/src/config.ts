import type { WidgetConfig } from './types.js';

// Turquoise (design-system.md Q3). 5.01:1 on white; ui/accent.ts uses tuned
// presets for it instead of running the adjust.
const DEFAULT_ACCENT = '#007C80';

const POSITIONS = new Set([
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
  // Logical. Resolved against reading direction at layout time, not here — see
  // the `.sk[data-pos]` rules in ui/styles.ts. Purely additive: the physical values above keep
  // working exactly as before, so no existing install changes.
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
]);

/**
 * The tag that loaded us, captured at module evaluation.
 *
 * This runs during our own synchronous execution, which is the only moment
 * `document.currentScript` is guaranteed to point at us — and it does so for
 * `defer` and `async` installs too, not just inline parsing. A previous version
 * of this file claimed otherwise and fell back to finding the script by
 * matching its `src` against a regex; that was both unnecessary and unsafe.
 *
 * Why unsafe: the regex was unanchored and took the *last* match in the
 * document, so any `<script src>` whose URL merely contained "shakuf.js"
 * became the config source. An attacker with HTML injection (no script
 * execution needed) could plant such an element — CSP blocking the load leaves
 * the element sitting in the DOM with its `data-*` attributes readable — and
 * thereby control the accessibility coordinator's name, phone and email shown
 * in our panel, which visitors reasonably read as first-party site chrome.
 *
 * Reading `currentScript` at module top level removes the heuristic entirely.
 * It is null on the npm/bundler path, where callers pass config to `mount()`
 * directly, so nothing is lost there.
 *
 * The `typeof document` guard is what keeps the npm entry importable outside a
 * browser. Without it, `import '@shakuf-widget/widget'` threw a ReferenceError
 * at evaluation under Next/Nuxt/Remix SSR and Node test runners, before anyone
 * had called `mount()` — contradicting the promise in index.ts that importing
 * does nothing on its own.
 */
const OWN_SCRIPT: HTMLScriptElement | null =
  typeof document !== 'undefined' && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript
    : null;

function str(el: Element | null, name: string): string | null {
  const v = el?.getAttribute(`data-${name}`);
  if (v == null) return null;
  const trimmed = v.trim();
  return trimmed === '' ? null : trimmed;
}

/**
 * Only http(s), mailto and tel, plus same-origin relative paths.
 *
 * The site owner supplies these, so this is not a trust boundary — it is a
 * guard against a stray `javascript:` value turning a config typo into an
 * injection on their own page.
 */
function safeUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw, document.baseURI);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) {
      return url.href;
    }
  } catch {
    /* fall through */
  }
  return null;
}

/** Rejects anything that isn't a plain hex colour. */
function safeColor(raw: string | null): string | null {
  return raw && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw) ? raw : null;
}

/**
 * A CSS selector that is safe to interpolate into our stylesheet text.
 *
 * Unlike `data-mount`, this value does not go to `querySelector` at runtime —
 * it is concatenated into a `<style>` we write onto the host page. So a value
 * like `x} body{display:none} .y{` would close our rule and open one of its
 * own: CSS injection on the site owner's own page. Braces are rejected
 * explicitly, and `querySelector` is then used purely as a parser (it raises
 * SyntaxError rather than returning null, the same idiom as `resolveMount`),
 * which also rejects comment openers and other malformed input.
 *
 * Rejection warns and falls back to "no exclusion", which is the previous
 * behaviour rather than a broken sheet.
 */
export function safeSelector(raw: string | null, attr: string): string | null {
  if (!raw) return null;
  if (/[{}]/.test(raw)) {
    warn(`data-${attr} may not contain braces: ${raw}`);
    return null;
  }
  try {
    document.querySelector(raw);
    return raw;
  } catch {
    warn(`data-${attr} is not a valid CSS selector: ${raw}`);
    return null;
  }
}

const DEFAULT_OFFSET = 20;

/** The host's stacking level unless the installer sets `data-z-index` (principle 17). */
export const DEFAULT_Z_INDEX = 2147483000;

/**
 * Resolves `data-mount` to an element, or null to mean `<body>`.
 *
 * Two ways this legitimately fails, and both fall back rather than throw: an
 * invalid selector (`querySelector` raises SyntaxError, it does not return
 * null), and a valid selector matching nothing yet — the host's root may mount
 * after us. Falling back keeps the widget present, which is the right call for
 * an accessibility tool.
 *
 * It warns on the way, because a silent fall back to `<body>` reproduces the
 * exact bug `data-mount` exists to fix, invisibly. The installer needs to know
 * their selector missed.
 */
export function resolveMount(selector: string | null): HTMLElement {
  if (!selector) return document.body;

  let found: Element | null = null;
  try {
    found = document.querySelector(selector);
  } catch {
    warn(`data-mount is not a valid CSS selector: ${selector}`);
    return document.body;
  }

  if (found instanceof HTMLElement) return found;

  warn(`data-mount matched no element: ${selector}. Falling back to <body>.`);
  return document.body;
}

/**
 * The inline-mode target, or null for the normal launcher. A selector that is
 * invalid or matches nothing, or an element no longer in the page, warns once:
 * the visitor still gets the launcher, so the settings stay reachable.
 */
export function resolveInline(target: Element | string | null): HTMLElement | null {
  if (!target) return null;
  if (typeof target !== 'string') {
    if (target instanceof HTMLElement && target.isConnected) return target;
    warn('inline element is not in the page. Showing the launcher instead.');
    return null;
  }
  let found: Element | null = null;
  try {
    found = document.querySelector(target);
  } catch {
    warn(`data-inline is not a valid CSS selector: ${target}. Showing the launcher instead.`);
    return null;
  }
  if (found instanceof HTMLElement) return found;
  warn(`data-inline matched no element: ${target}. Showing the launcher instead.`);
  return null;
}

function warn(message: string): void {
  if (typeof console !== 'undefined') console.warn(`[shakuf] ${message}`);
}

/**
 * Says so when there was no script tag to read.
 *
 * `document.currentScript` is null for `type="module"` scripts and under some
 * CMS and tag-manager loaders that inject the tag through `innerHTML` or
 * `eval`. On those installs every `data-*` option was dropped without a word:
 * the widget booted with no statement link, no coordinator and the default
 * corner, and the installer had nothing to tell them why. Called from the
 * script-tag entry only — bundler installs pass options to `mount()` and never
 * had a tag to read, so for them silence is correct.
 */
export function warnIfScriptUnknown(): void {
  if (OWN_SCRIPT) return;
  warn(
    'document.currentScript is unavailable, so data-* options on the script tag are ignored. Load the widget with a classic <script defer> tag, or pass options to mount().',
  );
}

/**
 * The raw options on the script tag, unvalidated. Absent attributes are left
 * out entirely, so a `mount()` caller's values always win the merge and
 * `normalizeConfig` sees one shape whichever path a value came from.
 */
export function readConfig(): RawConfig {
  const el = OWN_SCRIPT;
  const out: RawConfig = {};
  if (!el) return out;
  for (const key of STRING_KEYS) {
    const v = str(el, key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()));
    if (v !== null) out[key] = v;
  }
  // Presence-or-value, the way HTML booleans normally work: `data-hidden`,
  // `data-hidden=""` and `data-hidden="true"` all mean hidden. Only an
  // explicit "false" opts back out, so a host templating the attribute in
  // can write the value straight from a boolean without a special case.
  if (el.hasAttribute('data-hidden')) out.hidden = str(el, 'hidden') !== 'false';
  return out;
}

export type RawConfig = Partial<Record<keyof WidgetConfig, unknown>>;

/** Options that arrive as text on the script tag, `offset` included. */
const STRING_KEYS = [
  'position',
  'offset',
  'statementUrl',
  'coordinatorName',
  'coordinatorPhone',
  'coordinatorEmail',
  'accent',
  'byUrl',
  'byName',
  'mount',
  'motionExclude',
  'lang',
  'theme',
  'inline',
  'zIndex',
] as const;

function text(v: unknown): string | null {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

/** Runs a validator, and says so when it turned a supplied value down. */
function checked(
  raw: unknown,
  name: string,
  check: (v: string | null) => string | null,
): string | null {
  const v = text(raw);
  const ok = check(v);
  if (v !== null && ok === null) warn(`${name} ignored: ${v}`);
  return ok;
}

/** `light` | `dark` force a theme; `auto` or absent follow the OS; anything else warns and follows the OS. */
function themeOf(raw: unknown): WidgetConfig['theme'] {
  const v = checked(raw, 'theme', (x) => (x === 'light' || x === 'dark' || x === 'auto' ? x : null));
  return v === 'light' || v === 'dark' ? v : null;
}

/**
 * The single gate every option passes through, from `data-*` and `mount()`
 * alike.
 *
 * It used to sit inside the attribute parser only, so `mount({ statementUrl:
 * 'javascript:…', accent: 'red; …', offset: -500 })` reached the panel and the
 * stylesheet unchecked: the bundler path, the one used by developers wiring
 * config from a CMS field, skipped every guard the script-tag path had.
 *
 * Offset: an absent value must be handled before coercion. `Number(null)` is
 * `0`, and `0` passes an `isFinite && >= 0` guard cleanly, which once pinned
 * the launcher flush into the corner on every install that did not set one.
 */
export function normalizeConfig(c: RawConfig): WidgetConfig {
  const offsetRaw = text(c.offset);
  let offset = offsetRaw === null ? DEFAULT_OFFSET : Number(offsetRaw);
  if (!(offset >= 0 && offset <= 200)) {
    warn(`offset ignored: ${offsetRaw}`);
    offset = DEFAULT_OFFSET;
  }
  const prefs = c.initialPrefs;
  return {
    position: (checked(c.position, 'position', (v) => (v && POSITIONS.has(v) ? v : null)) ??
      'bottom-right') as WidgetConfig['position'],
    offset,
    statementUrl: checked(c.statementUrl, 'statement-url', safeUrl),
    coordinatorName: text(c.coordinatorName),
    coordinatorPhone: text(c.coordinatorPhone),
    coordinatorEmail: text(c.coordinatorEmail),
    accent: checked(c.accent, 'accent', safeColor) ?? DEFAULT_ACCENT,
    byUrl: checked(c.byUrl, 'by-url', safeUrl),
    byName: text(c.byName),
    mount: text(c.mount),
    motionExclude: safeSelector(text(c.motionExclude), 'motion-exclude'),
    lang: text(c.lang),
    hidden: c.hidden === true,
    theme: themeOf(c.theme),
    // An integer from 0 to 2147483647 (the CSS maximum); anything else warns.
    zIndex: Number(
      checked(c.zIndex, 'z-index', (v) => (v && /^\d{1,10}$/.test(v) && +v <= 2147483647 ? v : null)) ??
        DEFAULT_Z_INDEX,
    ),
    // An element from mount() passes as is; a selector is resolved at mount.
    inline: c.inline instanceof Element ? c.inline : text(c.inline),
    // Only the shape is checked here; the widget sanitises the levels against
    // its own feature list.
    initialPrefs:
      prefs && typeof prefs === 'object' && !Array.isArray(prefs)
        ? (prefs as WidgetConfig['initialPrefs'])
        : null,
  };
}
