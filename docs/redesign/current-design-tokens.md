# Current design tokens (as found in `site/style.css`)

Snapshot of `site/style.css` (703 lines) on `redesign/phase-1` at `6e8453e`. It lists every distinct value, grouped. "Lx" = `style.css` line. Counts are declaration occurrences, parsed rule by rule with postcss so multi-line declarations are included. Keyframe declarations are included and marked "(kf)".

Legend:
- **DUP-TOKEN**: a hard-coded value equal to an existing custom property.
- **NEAR**: a near-duplicate of another value.
- **ONCE**: used exactly once.

Values that live outside `style.css` but are part of the visual system are listed at the end of each group: inline `style=` attributes in the HTML, SVG fills, and the `_og` page's `<style>`.

---

## 1. Custom properties (`:root`, L61-85)

| Token | Value | References (`var()`) | Notes |
|---|---|---|---|
| `--paper` | `#f4f5f7` | 4 (L106, 517, 545, 627) | page background. The hex is also hard-coded 10× (see §2.2) |
| `--card` | `#ffffff` | 16 | white surfaces. `#fff` is hard-coded 38× |
| `--ink` | `#0e0f12` | 62 (incl. 2 inside `--shadow`, `--shadow-lg`) | text, borders, hard shadows. Comment: 17.6:1 on paper |
| `--dim` | `#454a55` | 10 | secondary text. 8.1:1 on paper, 7.2:1 on tint |
| `--faint` | `#5c6170` | 3 (L151, 263, 297) | tertiary text. 5.7:1 on paper, 5.0:1 on tint |
| `--blue` | `#1e4fd8` | 19 | accent. 6.6:1 with white, 6.1:1 on paper |
| `--blue-dk` | `#173fae` | 1 (L127, `a:hover`) | ONCE |
| `--tint` | `#dfe7ff` | 11 | hover fills, static tiles, callouts |
| `--no-bg` / `--no-fg` | `#ffe3df` / `#8a1a12` | 1 / 1 (L527 / L526) | table ✕. 7.7:1 |
| `--yes-bg` / `--yes-fg` | `#d8f5e6` / `#0b5233` | 2 / 1 (L529-530 / L528) | table ✓. 7.9:1 |
| `--code-bg` | `#0e0f12` | 2 (L559, 578) | **same value as `--ink`** |
| `--code-fg` | `#e9ebf0` | 3 | |
| `--code-dim` | `#a8afbf` | 2 | |
| `--sans` | `"Rubik", "Segoe UI", "Noto Sans Hebrew", Arial, sans-serif` | 6 | body text (set on `body` L108) |
| `--display` | `"Karantina", "Rubik", "Segoe UI", "Noto Sans Hebrew", Arial, sans-serif` | 1 (L143, h1-h3) | |
| `--mono` | `"JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace` | 8 | |
| `--wide` | `1200px` | 1 (`.wrap`) | |
| `--measure` | `72ch` | 1 (`.wrap-text`) | measured ≈777px at 17px Rubik |
| `--pad` | `clamp(16px, 4vw, 40px)` | 2 (`.wrap`, `.wrap-text`) | |
| `--radius` | `20px` | 6 (cards, outcome, notice, counter, tablewrap, tabpanel) | |
| `--shadow` | `6px 6px 0 var(--ink)` | 1 (`.btn`, L243) | the same value is written out at L252 |
| `--shadow-lg` | `10px 10px 0 var(--ink)` | 1 (`.cta`, L508) | the same offsets in blue at L292 |

There are no tokens for: font sizes, weights, line heights, spacing, z-index, durations or easings, borders, or the secondary radii (6/8/12/16/999px).

---

## 2. Colours

### 2.1 Colour custom properties
The 15 colour tokens above. `color-scheme: light` is set at L62. The site is light-only by decision (comment L8-9).

### 2.2 Hard-coded colours in `style.css`

| Value | Uses | Where | Flag |
|---|---|---|---|
| `#fff` | 38 | text on ink or blue (`.skip`, current nav, `.btn-solid`, `.tab[aria-selected]`, `.band`, `.cta`, step numbers, demo launcher); the white focus ring in `.cta` (L131) and on the demo launcher (L310); demo card bg (kf L313-317); `.mp`, `.mp-choice`, `.mp-reset`; `.cur svg` fill; `.o-contrast`, `.o-pause`; `.copy-btn:hover`; motion tick L684; print body L702 | **DUP-TOKEN** of `--card` (`#ffffff`) wherever it is a surface (L313, 314, 317, 344, 367, 370, 384, 388, 391, 702); text uses have no token |
| `#c9c9c9` | 15 | mini-panel borders, dividers, dots, chips (L345-367), kf `choice-*`, `dot-from-*`, `demo-tag` (L319, 384-402) | mirrors the real widget panel's grey. NEAR `#c9cdd6`, `#c9cedb` |
| `#1e4fd8` | 15 | all kf (demo-link, choice-off/high, dot-from, hover-1/3) + `.mp-choice::after` L368 + `.c-off` L396 | **DUP-TOKEN** `--blue` |
| `#f4f5f7` | 10 | `.mp-btn` L356, `.mp-foot` L369, `.c-off` L396, kf `choice-*`, `hover-*` | **DUP-TOKEN** `--paper` |
| `#1a1a1a` | 9 | `.mp` text L344, `.mp-disc strong` L372, kf `choice-high`, `hover-*` | panel text. NEAR `--ink` `#0e0f12` |
| `#595959` | 6 | `.mp-btn`, `.mp-reset` borders, kf `hover-*` | NEAR `#545454`, `#555b68`, `#5c6170` |
| `#b9c9ff` | 5 | focus ring on `.band` / `.code` (L132, 134, 570), `.band a` L474, `.band h2 .soft` L479 | light-blue-on-dark; no token |
| `#0e0f12` | 4 | kf `demo-page` color L313, 314, 317; `.cur svg` stroke L415 | **DUP-TOKEN** `--ink` |
| `#000` | 4 | kf demo card bg L315-316; `.o-contrast` bg and border L464 | pure black; not `--ink` (deliberate, mimics the widget's contrast mode) |
| `#ffe600` | 2 | kf `demo-link` L321; `.o-contrast span` L465 | high-contrast link yellow |
| `#545454` | 2 | `.mp-title` L351, `.mp-disc` L371 | NEAR `#595959`, `#555b68`, `--faint` `#5c6170` |
| `#eef2ff` | 2 | `.card.blue ul` L444 (dead), `.cta p` L511 | NEAR `--tint` `#dfe7ff` |
| `#d8f5e6` | 2 | `.copy-btn[data-copied]` bg and border L611 | **DUP-TOKEN** `--yes-bg` |
| `#454a55` | 2 | kf `demo-text` L320 | **DUP-TOKEN** `--dim` |
| `#5c6170` | 2 | kf `demo-tag` L319 | **DUP-TOKEN** `--faint` |
| `#0b5233` | 1 | `.copy-btn[data-copied]` text L611 | **DUP-TOKEN** `--yes-fg` |
| `#1740b0` | 1 | `.demo-launcher:hover` L307 | ONCE. NEAR `--blue-dk` `#173fae` |
| `#c9cedb` | 1 | `.band .lead, .band .dim` L475 (11.9:1 on ink) | ONCE. NEAR `#c9c9c9`, `#c9cdd6` |
| `#c9cdd6` | 1 | inline `code` border L601 | ONCE. NEAR `#c9c9c9`, `#c9cedb` |
| `#2c2f37` | 1 | `.code-bar` bottom border L562 | ONCE. NEAR `#3a3f4b` |
| `#3a3f4b` | 1 | `.code.rtl .ltr` rule L595 | ONCE |
| `#555b68` | 1 | `.copy-btn` border L607 | ONCE. NEAR `#595959`, `#545454`, `#5c6170` |
| `rgba(244,245,247,.94)` | 1 | `.site-header` bg L167 | `--paper` at alpha. ONCE |
| `rgba(244,245,247,.82)` | 1 | `.site-header` bg with blur L171 | `--paper` at alpha. ONCE |
| `rgba(14,15,18,0)` | 1 | `.code pre` scroll-haze gradient L579 | `--code-bg` / `--ink` at 0 alpha. ONCE |
| `rgba(233,235,240,.22)` / `rgba(233,235,240,0)` | 1 / 1 | `.code pre` haze L580 | `--code-fg` at alpha. ONCE |
| `rgba(0,0,0,.35)` | 1 | `.demo-launcher` shadow L305 | ONCE |
| `rgba(0,0,0,.28)` | 1 | `.mp` shadow L345 | ONCE |
| `rgba(0,0,0,.45)` | 1 | `.cur` drop-shadow L414 | ONCE |
| `rgba(255,255,255,.1)` / `rgba(255,255,255,.3)` | 1 / 1 | `.band`/`.cta` inline code L604 (dead selector) | ONCE |
| `transparent` | 1 | `.copy-btn` L607 | |
| `currentColor` | 6 | `.nav-toggle svg`, `.tag`, `.ext svg`, `.card-icon` (dead), `td.no/yes::before` | |
| `--no-bg` `#ffe3df`, `--no-fg` `#8a1a12`, `--code-fg` `#e9ebf0`, `--code-dim` `#a8afbf`, `--blue-dk` `#173fae`, `--tint` `#dfe7ff` | — | only as tokens | — |

Totals:
- 22 distinct hard-coded hex values, 10 distinct `rgba()` values, plus `transparent` and `currentColor`.
- Of the 22 hex values, 8 repeat an existing token's value: `#fff`=`--card`, `#1e4fd8`=`--blue`, `#f4f5f7`=`--paper`, `#0e0f12`=`--ink`, `#454a55`=`--dim`, `#5c6170`=`--faint`, `#d8f5e6`=`--yes-bg`, `#0b5233`=`--yes-fg`. 74 declarations use these 8 values. That includes every `#fff`, even where it is text colour rather than a `--card` surface.
- Two tokens share a value: `--code-bg` = `--ink` = `#0e0f12`.

**Near-duplicate clusters**
- Greys: `#545454` · `#555b68` · `#595959` · `#5c6170` (`--faint`).
- Light greys: `#c9c9c9` · `#c9cdd6` · `#c9cedb`.
- Darks: `#0e0f12` (`--ink`) · `#1a1a1a` · `#000`.
- Blues: `#173fae` (`--blue-dk`) · `#1740b0`.
- Light blues: `#dfe7ff` (`--tint`) · `#eef2ff` · `#b9c9ff`.
- Code-surface lines: `#2c2f37` · `#3a3f4b`.

### 2.3 Colours outside `style.css`
- SVG fills in HTML: brand mark `fill="#1e4fd8"` and `fill="#dfe7ff"` (header partial, `_partials/header.html:27,29`, ×8 pages). Hero mark `#0e0f12`, `#1e4fd8`, `#dfe7ff` (`index.html:123-126`). `favicon.svg`: `#f4f5f7`, `#0e0f12`, `#1e4fd8`, `#dfe7ff`.
- `<meta name="theme-color" content="#f4f5f7">` (head-assets partial).
- Widget accent on every page: `data-accent="#1e4fd8"` (default would be `#0b5fff`).
- `_og/index.html` inline styles: `#f4f5f7`, `#454a55`, `#5c6170`, `#1e4fd8`, `#0e0f12`.

---

## 3. Typography

### 3.1 `@font-face` (L28-59)

| Family | File | Weight | unicode-range | Used via |
|---|---|---|---|---|
| Rubik | `/fonts/rubik-hebrew-v31.woff2` | 300-900 (variable) | Hebrew block + marks, `U+20AA` ₪ | `--sans`, `--display` fallback |
| Rubik | `/fonts/rubik-latin-v31.woff2` | 300-900 | Basic Latin + Latin-1 + punctuation | same |
| Karantina | `/fonts/karantina-700-hebrew-v13.woff2` | 700 | Hebrew | `--display` (h1-h3 only) |
| Karantina | `/fonts/karantina-700-latin-v13.woff2` | 700 | Latin | same |
| JetBrains Mono | `/fonts/jbmono-latin.woff2` | 400-500 | Latin only | `--mono` |

All use `font-display: swap`. Two are preloaded: the Rubik Hebrew and Karantina Hebrew files.

### 3.2 Family assignments
- `var(--sans)` ×6: `body` L108, `.btn` L241, stacked default cell L552, `.code.rtl pre` L591, `.copy-btn` L608, `.tab` L618.
- `var(--display)` ×1: `h1, h2, h3` L143.
- `var(--mono)` ×8: `.tag` L230, `.demo-tag` L297, `td.v` L520, stacked `bdi` L554, `.code-bar` L563, `.code pre` L568, `.code.rtl .ltr` L594, inline `code` L600.
- `Arial, "Segoe UI", Tahoma, sans-serif` ×1: `.mp` L344 (the drawn panel copies the widget's own face). ONCE.
- `inherit` ×1: `.nav-toggle` L209.
- `_og` inline: `"JetBrains Mono", monospace` (not the token stack).

### 3.3 Font sizes

**Fixed px**

| Value | Uses | Where | Flag |
|---|---|---|---|
| 10.5px | 3 | `.mp-title`, `.mp-chips span`, `.mp-disc` | drawing only. NEAR 11px |
| 11px | 2 | `.tag` L230, `.mp-choice` L367 | NEAR 10.5/12 |
| 12px | 4 | `.demo-tag`, `.mp-reel`, table badge glyph L524, `.code-bar` L563 | |
| 12.5px | 1 | `.mp` base L344 | ONCE. NEAR 12/13 |
| 13px | 5 | `.demo-state` ≤520 L405, `td.v` L520, stacked `bdi` L554, `.code.rtl .ltr` L594, `.copy-btn` L608 | |
| 13.5px | 1 | `.code pre` L567 | ONCE. NEAR 13/14 |
| 14px | 5 | `.demo-state` L327, `.mp-head` L347, `thead th` L518, stacked `td.v:first-child` L549, stacked default L552 | inline `font-size:14px` also at `changelog/index.html:84` |
| 15px | 9 | `.nav-toggle` L209, `.toc a` L234, `.btn-sm` L251, `.hero-note` L263, stacked 3rd cell L555, `.code.rtl pre` L591, step number L633, `.site-footer` L663, `.tab` L618 | NEAR 14/16 |
| 16px | 12 | nav links, `.demo-page` + kf, `.mp-btn`, card/outcome/counter small text, `.callout`, `table`, `.details-body` | |
| 17px | 3 | `body` L109, `.btn` L241, `summary` L641 | inline `font-size:17px` also on `#selfhost` H3 (`setup/index.html:622`) |
| 19px | 3 | kf `demo-page` states 1-3 L314-316 | |
| 20px | 1 | `.counter strong` L500 | ONCE |
| 21px | 1 | `.o-text` L463 | ONCE |
| 22px | 1 | `.brand b` ≤760 L197 | ONCE |
| 26px | 1 | `.brand b` L177 | ONCE |

**Relative**

| Value | Uses | Where | Flag |
|---|---|---|---|
| `.38em` | 1 | `.counter b small` L499 | ONCE |
| `.72em` | 1 | `summary h3 code` L650 | ONCE |
| `.86em` | 1 | inline `code` L600 | ONCE |
| `1em` | 1 | `.demo-page p` L299 | ONCE |
| `1.6em` | 1 | `.demo-title` L298 | ONCE |
| `1.4rem` (22.4px) | 1 | `.steps h3` L635 | ONCE. NEAR 1.45rem / 22px |
| `1.45rem` (23.2px) | 1 | `summary h3` L649 | ONCE. NEAR 1.4rem |
| `1.6rem` (25.6px) | 1 | `h3` L146 | NEAR 26px (`.brand b`) |
| `.6em` | inline ×9 | changelog date spans | HTML only |

**Fluid (`clamp`)**, all used once:

| Value | Line | Applies to |
|---|---|---|
| `clamp(3rem, 1.6rem + 5.2vw, 6rem)` | L144 | `h1` |
| `clamp(2.8rem, 1.6rem + 4vw, 5rem)` | L655 | `.page-head h1` |
| `clamp(2.1rem, 1.4rem + 2.4vw, 3.3rem)` | L145 | `h2` |
| `clamp(2rem, 1.4rem + 2vw, 3rem)` | L489 | `.disclosure h2` |
| `clamp(1.9rem, 1.4rem + 1.7vw, 2.8rem)` | L657 | `.prose h2` |
| `clamp(1.08rem, 1rem + .4vw, 1.3rem)` | L152 | `.lead` |
| `clamp(64px, 3rem + 3vw, 112px)` | L498 | `.counter b`; mixes px and rem |

Distinct font-size values: 30 in `style.css` (15 px, including the keyframe-only 19px; 8 em/rem; 7 clamp). Three more are inline in the HTML: 14px, 17px and .6em.
- **Unit mixing.** Body copy and UI are px; heading steps are rem; clamp bounds are rem except the counter's (px).
- **Near-duplicate run** with no scale: 10.5 / 11 / 12 / 12.5 / 13 / 13.5 / 14 / 15 / 16 / 17px.
- **Second run:** 19 / 20 / 21 / 22 / 22.4 (1.4rem) / 23.2 (1.45rem) / 25.6 (1.6rem) / 26px.

### 3.4 Font weights

| Value | Uses | Where |
|---|---|---|
| `300 900` | 2 | Rubik @font-face range |
| `400 500` | 1 | JetBrains Mono range |
| 400 | 4 | kf `choice-off` / `choice-high` only. Inline ×9 in changelog date spans |
| 500 | 6 | nav links, `.tag`, `.toc a`, `.copy-btn`, `.tab`, footer pills |
| 700 | 23 (incl. 2 @font-face) | headings, `.skip`, `strong`, `.btn`, `.nav-toggle`, `.demo-state`, `.mp-*`, `thead th`, `td.no/yes`, steps, `summary`, kf |
| 800 | 1 | `.demo-title` L298. ONCE |
| 900 | 2 | `.brand b` L177, `.counter b` L498 |

### 3.5 Line heights

| Value | Uses | Where | Flag |
|---|---|---|---|
| `.9` | 1 | `.counter b` | ONCE |
| `.98` | 1 | `h1` | ONCE |
| `1` | 1 | table badge glyph | ONCE |
| `1.02` | 1 | `h2` | ONCE |
| `1.1` | 2 | `h3`, `summary h3` | |
| `1.15` | 1 | `.demo-title` | ONCE. NEAR 1.1 |
| `1.2` | 3 | `.tag`, `.btn`, `.mp-choice` | |
| `1.4` | 1 | `.mp` | ONCE |
| `1.45` | 1 | `.o-text` | ONCE |
| `1.5` | 1 | `.mp-disc` | ONCE |
| `1.6` | 7 | `.demo-page` + kf ×4, `.outcome-sample`, `.code.rtl .ltr` | |
| `1.7` | 2 | `body`, `.site-footer p` | `.site-footer p` restates the body value |
| `1.75` | 1 | `.code pre` | ONCE. NEAR 1.7/1.8 |
| `1.8` | 1 | `.code.rtl pre` | ONCE |
| `1.95` | 1 | kf `demo-page` state 3 | ONCE |
| `18px` | 1 | `.mp-reel` | ONCE (fixed, matches reel height) |
| `20px` | 1 | `.mp-chips span` | ONCE |
| `22px` | 1 | `.demo-state` | ONCE (matches reel height) |

### 3.6 Letter and word spacing

| Value | Uses | Where |
|---|---|---|
| `letter-spacing: 0` | 7 | h1-h3 L143, `.brand b`, kf `demo-page` ×4, `.counter b small` |
| `letter-spacing: -0.02em` | 1 | `.counter b` (ONCE; the only negative tracking) |
| `letter-spacing: .04em` | 2 | `.mp-title`, `.code-bar` |
| `letter-spacing: .06em` | 3 | `.tag`, `.demo-tag`, kf state 3 |
| `word-spacing: 0` | 4 | kf |
| `word-spacing: .16em` | 1 | kf state 3 |

Other text features:
- `text-wrap: balance` on h1-h3; `text-wrap: pretty` on `p`.
- `font-variant-numeric: tabular-nums` on `.counter b`.
- Link underline: `text-decoration-thickness: 2px`, `text-underline-offset: 4px` (L126). `.o-contrast span` uses 3px offset (L465).

---

## 4. Spacing (margin, padding, gap, inset)

### 4.1 Fixed values, tallied across all margin, padding and gap declarations

| Value | Occurrences | Lines |
|---|---|---|
| 1px | 2 | 230, 601 |
| 2px | 2 | 181, 351 |
| 3px | 4 | 327, 354, 355, 359 |
| 4px | 6 | 359, 362, 367, 449, 552, 627 |
| 5px | 3 | 230, 231, 366 |
| 6px | 8 | 180, 216, 218, 351, 355, 370, 499, 601 |
| 7px | 4 | 183, 362, 367, 659 |
| 8px | 15 | 173, 196, 207, 233, 298, 326, 347, 350, 352, 370, 555, 562, 614, 664 |
| 10px | 11 | 174, 216, 239, 298, 299, 350, 369, 500, 524, 595, 681 |
| 12px | 12 | 119, 173, 196, 216, 327, 347, 350, 362, 369, 459, 561, 562 |
| 14px | 13 | 180, 183, 207, 234, 460, 517, 545, 562, 595, 606, 637, 640, 665 |
| 16px | 8 | 199, 219, 253, 288, 289, 445, 485, 641 |
| 18px | 10 | 251, 460, 517, 545, 566, 614, 616, 627, 645 |
| 20px | 8 | 119, 173, 448, 485, 559, 641, 645, 658 |
| 22px | 6 | 233, 457, 485, 627, 658, 664 |
| 24px | 6 | 261, 455, 457, 493, 497 |
| 26px | 5 | 240, 292, 438, 497 |
| 28px | 1 | 433 (`.cards` gap, dead) |
| 40px / 64px | 1 / 1 | 663 (footer `padding-block`) |
| 70px | 1 | 292 (`.demo-page` bottom) |
| 96px | 1 | 405 (`.demo-page` bottom ≤520) |
| negatives | 1 each | `-170px` L343, `-110px` L405, `-18px` L343 (mini-panel overlap), `-1px` L670 (sr-only) |
| `.3em` | 3 | 469, 510, 635 |
| `.4em` | 1 | 143 |
| `.45em` | 1 | 447 |
| `1.1em` | 1 | 147 (`p` margin) |

Every integer from 1px to 8px is used, then 10, 12, 14, 16, 18, 20, 22, 24 and 26px. The step is 2px with no named scale.

**Near-duplicates**
- 5/6/7px.
- 22/24/26px.
- `.3em` / `.4em` / `.45em` heading bottom margins (`.outcome h3`, `.cta h2`, `.steps h3` = `.3em`; base h1-h3 = `.4em`; `.card h3` = `.45em`).

### 4.2 Fluid spacing (all `clamp`, each used once unless noted)

| Value | Line | Property |
|---|---|---|
| `clamp(16px, 4vw, 40px)` | L81 | `--pad` |
| `clamp(56px, 8vw, 112px)` | L160 | `section` padding-block |
| `clamp(56px, 9vw, 120px) clamp(48px, 7vw, 96px)` | L258 | `.hero` padding-block |
| `clamp(48px, 7vw, 88px) clamp(28px, 4vw, 48px)` | L654 | `.page-head` |
| `clamp(36px, 5vw, 64px)` | L656 | `.prose section` |
| `clamp(32px, 4vw, 52px)` | L162 | `.section-head` margin-bottom |
| `clamp(36px, 5vw, 56px)` | L493 | `.counters` margin-bottom |
| `clamp(28px, 4vw, 44px)` | L487 | `.disclosure` padding-top |
| `clamp(22px, 3vw, 34px)` | L482 | `.notice` padding |
| `clamp(20px, 3vw, 32px)` | L622 | `.tabpanel` padding |
| `clamp(28px, 5vw, 56px)` | L507 | `.cta` padding |
| `clamp(32px, 5vw, 64px)` | L259 | `.hero-grid` gap |
| `clamp(28px, 4vw, 56px)` | L476 | `.band-grid` gap |
| `clamp(24px, 4vw, 48px)` | L487, L502 (×2) | `.disclosure`, `.split` gap |
| `clamp(24px, 4vw, 44px)` | L508 | `.cta` gap |

NEAR: `clamp(24px,4vw,44px)` vs `clamp(24px,4vw,48px)`; `clamp(28px,4vw,44px)` vs `clamp(28px,4vw,56px)`; `clamp(36px,5vw,56px)` vs `clamp(36px,5vw,64px)`.

### 4.3 Positioning offsets
- `top: -80px` / `12px` (skip link)
- `top: env(safe-area-inset-top, 0px)` (header)
- `.mark`: `inset-inline-end: -230px`, `top: -150px`
- `.demo-launcher`: `bottom: 16px`, `inset-inline-start: 16px`
- `.demo-state`: `top: 0`, `inset-inline-start: 20px`
- `.cur`: `left: -4px`, `top: -3px`
- `.o-pause` bars: `top: 8px`, `left: 10px` / `right: 10px`
- `.skip`: `inset-inline-start: 12px`

### 4.4 Scroll padding
- `scroll-padding-top`: 96px (L91), 80px (≤760, L221), 16px (max-height 500, L227).
- `scroll-padding-bottom: 96px` (L98).

### 4.5 Inline spacing in HTML (40 `style=` attributes; see the site inventory §8.4)
- Margins: `margin-top` 20/24/26/28/30/32/34px, `margin:26px 0 0`, `margin:28px 0` (compliance partial), `margin:20px 0`, `margin-bottom:0`, `margin-top:0`.
- Paddings: `padding-top:0`, `padding:0`.

---

## 5. Radii

| Value | Uses | Where | Flag |
|---|---|---|---|
| `1px` | 1 | `.o-pause` bars | ONCE |
| `2px` | 1 | `.mp-dots i` | ONCE |
| `6px` | 6 | global `:focus-visible` L129, `.tag`, `.mp-x`, `.mp-btn`, inline `code`, motion checkbox | |
| `7px` | 1 | `.mp-choice` | ONCE. NEAR 6/8 |
| `8px` | 3 | `.mp-ctl`, `.mp-reset`, `.o-pause` | |
| `10px` | 1 | `.mp` | ONCE |
| `12px` | 5 | `.skip`, `.nav-toggle`, phone nav links, `.btn-sm`, `.card-icon` | |
| `14px` | 1 | `.outcome-sample` | ONCE. NEAR 12/16 |
| `16px` | 3 | `.btn`, `.callout`, `details` | |
| `18px` | 1 | `.code` | ONCE. NEAR 16/20 |
| `20px` = `var(--radius)` | 6 | `.card`, `.outcome`, `.notice`, `.counter`, `.tablewrap`, `.tabpanel` | token |
| `24px` | 1 | `.demo-page` | ONCE |
| `32px` | 1 | `.cta` | ONCE |
| `999px` | 7 | nav links, `.toc a`, `.demo-state`, `.mp-chips span`, `.copy-btn`, `.tab`, footer pills | pill |
| `50%` | 4 | `.demo-launcher`, pill dot, table badges, step numbers | circle |

There are 15 distinct radii and only one is a token. The 12 / 14 / 16 / 18 / 20 / 24px values are near-duplicates.

---

## 6. Shadows

| Value | Uses | Where | Flag |
|---|---|---|---|
| `var(--shadow)` = `6px 6px 0 var(--ink)` | 1 | `.btn` L243 | token |
| `6px 6px 0 var(--ink)` | 1 | `.btn-sm:hover` L252 | **DUP-TOKEN** `--shadow` |
| `var(--shadow-lg)` = `10px 10px 0 var(--ink)` | 1 | `.cta` L508 | token |
| `10px 10px 0 var(--blue)` | 1 | `.demo-page` L292 | ONCE; blue variant of `--shadow-lg` |
| `2px 2px 0 var(--ink)` | 1 | `.btn:active` | ONCE |
| `4px 4px 0 var(--ink)` | 2 | `.nav-toggle`, `.btn-sm` | |
| `8px 8px 0 var(--ink)` | 1 | `.card` (dead) | ONCE |
| `8px 8px 0 var(--blue)` | 1 | `.notice` | ONCE |
| `9px 9px 0 var(--ink)` | 1 | `.btn:hover` | ONCE |
| `12px 12px 0 var(--ink)` | 1 | `.card:hover` (dead) | ONCE |
| `0 0 0 6px var(--ink)` | 1 | `.demo-launcher:focus-visible` (ring) | ONCE |
| `0 2px 10px rgba(0,0,0,.35)` | 1 | `.demo-launcher` | soft shadow, ONCE |
| `0 8px 40px rgba(0,0,0,.28)` | 1 | `.mp` | soft shadow, ONCE |
| `filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.45))` | 1 | `.cur` | ONCE |
| `backdrop-filter: blur(8px)` | 1 | `.site-header` | ONCE |

The hard offset shadow ladder is 2 / 4 / 6 / 8 / 9 / 10 / 12px, with no tokens for 2, 4, 8, 9 or 12. The two soft shadows belong to the drawn widget.

---

## 7. Borders and outlines

| Value | Uses | Where |
|---|---|---|
| `2px solid var(--ink)` | 19 `border` + 3 `border-top` + 2 `border-bottom` + 1 `border-block-end` | the system outline: header, nav-toggle, phone nav links, toc, `.btn`, `.demo-page`, `.demo-state`, cards, `.outcome-sample`, `.notice`, `.callout`, `.cta`, `.tablewrap`, `thead th`, `.code`, `.tab`, `.tabpanel`, step numbers, `details`, `details[open] summary`, footer pills, motion checkbox, `.rule`, `.disclosure` |
| `2px solid var(--paper)` | 2 `border-block-end` + 1 `border-top` | table row and step dividers |
| `2px solid currentColor` | 2 | `.card-icon` (dead), table badges |
| `1.5px solid currentColor` | 1 | `.tag` |
| `1.5px solid #c9c9c9` | 1 | `.mp-chips span` |
| `1px solid #c9c9c9` | 1 `border` + 2 `border-bottom` | `.mp`, `.mp-group`, `.mp-chips` |
| `2px solid #c9c9c9` | 2 | `.mp-ctl`, `.mp-choice` |
| `2px solid #595959` | 2 | `.mp-btn`, `.mp-reset` |
| `1px solid #c9cdd6` | 1 | inline `code` |
| `1px solid #555b68` | 1 | `.copy-btn` |
| `1px solid #2c2f37` | 1 | `.code-bar` bottom |
| `2px solid #3a3f4b` | 1 | `.code.rtl .ltr` inline-start |
| `border: solid #fff; border-width: 0 2px 2px 0` | 1 | motion checkbox tick |
| `border: 0` | 3 | `.demo-launcher`, stacked td, `.sr-only` |

Widths in use: 1px, 1.5px, 2px.

Focus outlines:
- `3px solid var(--blue)` ×4 (L129 global, L212, L214, L686), offset 3px.
- `3px solid #fff` (L310, offset 0).
- `3px solid #b9c9ff` (L570, offset -4px).
- `outline-color` overrides: `#fff` in `.cta` (L131); `#b9c9ff` in `.band` and `.code` (L132, 134).
- `outline: none` (L685).

---

## 8. Z-index

| Value | Element | Line |
|---|---|---|
| 0 | `.mark` | 273 |
| 1 | `.hero-grid` | 259 |
| 1 | `.demo-launcher` | 305 |
| 2 | `.mp` | 343 |
| 3 | `.demo-state` | 325 |
| 5 | `.cur` | 413 |
| 40 | `.site-header` | 166 |
| 60 | `.skip` | 117 |

There is no token. The values 0-5 are local to the hero stacking. The widget sets its own root `position` and `z-index` inline (`setup/index.html:362-364`); the site does not reference it.

---

## 9. Motion

### 9.1 Durations and delays

| Value | Use | Line |
|---|---|---|
| `.18s` | `.btn` transform + box-shadow transition | 243 |
| `.25s` | `.card` transition (dead) | 439 |
| `.5s` | `rise` entrance | 267 |
| `.06s` / `.12s` / `.18s` | `.rise-2` / `-3` / `-4` delays | 268 |
| `16s` | every hero-demo loop (17 declarations) | 293-430 |
| `120s` | `.mark` rotation | 273 |
| 2600ms | copy-button label reset | `app.js:36` |
| 60ms | live-region re-announce delay | `app.js:63` |

### 9.2 Easings
- `cubic-bezier(.2,.8,.2,1)` ×3 (L243, 267, 439). Repeated with no token.
- `linear` ×1 (`turn`).
- The 16s loops declare no timing function, so the default `ease` applies per keyframe segment.

### 9.3 Keyframes (19)

| Name | Line | Drives | Duration |
|---|---|---|---|
| `rise` | 266 | hero entrance (`translateY(18px)` → none) | .5s, `both` |
| `turn` | 274 | `.mark` rotate 360° | 120s linear infinite |
| `demo-page` | 312 | card font-size, bg, colour, line-height, letter- and word-spacing | 16s infinite |
| `demo-tag` | 319 | `sample page` colour | 16s |
| `demo-text` | 320 | body text colour | 16s |
| `demo-link` | 321 | link colour | 16s |
| `state-reel` | 333 | pill reel `translateY` 0/-22/-44/-66px | 16s |
| `choice-off` | 382 | `רגיל` choice styling | 16s |
| `choice-high` | 387 | `ניגודיות גבוהה` choice styling + press flash | 16s |
| `tick-off` | 393 | tick opacity | 16s |
| `tick-high` | 394 | tick opacity | 16s |
| `reel-from-1` | 399 | text-size reel -18px | 16s |
| `reel-from-3` | 400 | spacing reel -18px | 16s |
| `dot-from-1` | 401 | text-size dots | 16s |
| `dot-from-3` | 402 | spacing dots | 16s |
| `cur-path` | 416 | pointer translate (212,454) → (32,152) → (70,331) → (32,227) | 16s |
| `cur-click` | 423 | pointer `scale(.78)` presses | 16s |
| `hover-1` | 429 | "+" hover colours (text size) | 16s |
| `hover-3` | 430 | "+" hover colours (spacing) | 16s |

Shared keyframe grid: states at 0-22 / 25-47 / 50-72 / 75-95%, with 100% = state 0.

### 9.4 Hover and press transforms
- `.btn:hover` `translate(-3px,-3px)`; `.btn:active` `translate(3px,3px)`.
- `.card:hover` `translate(-4px,-4px)` (dead).

### 9.5 Motion stops
- `prefers-reduced-motion` (L689-697): `animation: none !important; transition: none !important`.
- `html:has(#motion-pause:checked) .hero *` → `animation-play-state: paused !important` (L677).
- `html[data-shakuf-motion="off"]` (L698) is set by the widget.
- `scroll-behavior: smooth` (L91), switched to `auto` under reduced motion.

---

## 10. Widths, max-widths and sizes

### 10.1 Layout widths

| Value | Where |
|---|---|
| `--wide: 1200px` | `.wrap` = `min(100% - 2×pad, 1200px)` |
| `--measure: 72ch` | `.wrap-text` = `min(100% - 2×pad, 72ch)` |
| `max-width: 50ch` | `.lead` (overridden inline to `none` ×3) |
| `max-width: 52ch` | `.hero-note` |
| `max-width: 62ch` | `.section-head` |
| `max-width: 80ch` | `.site-footer p` |
| `max-width: 16ch` | inline on the /setup/ H1 |
| `max-width: 24ch` | `_og` |

There are 7 distinct ch measures (16 / 24 / 50 / 52 / 62 / 72 / 80). 50ch and 52ch are near-duplicates.

### 10.2 Grid templates
- `minmax(0,1.1fr) minmax(0,.9fr)`: hero
- `minmax(0,1fr) minmax(0,1fr)`: band, split
- `minmax(0,.9fr) minmax(0,1.3fr)`: disclosure
- `minmax(0,1fr) minmax(0,1.05fr)`: cta
- `repeat(3, minmax(0,1fr))`: outcomes, counters, and cards (dead)
- `repeat(2, …)`: cards (dead)
- `1fr 1fr`: `.mp-choices`
- `44px minmax(0,1fr)`: steps ≥640
- single-column fallbacks: ×8

### 10.3 Control heights (min-height)

| Value | Where | Notes |
|---|---|---|
| 30px | `.mp-choice` | drawing |
| 32px | `.copy-btn` | |
| 40px | `.toc a`, footer pills | |
| 44px | nav links, `.nav-toggle`, `.btn-sm`, `.header-cta` ≤760, `.tab` | |
| 48px | phone nav links | |
| 54px | `.btn` | |
| 60px / 72px | header bar (phone / desktop) | |
| 96px | `.outcome-sample` | |
| 330px | `.demo-page` | |
| `100vh` + `100dvh` | `body` | |

### 10.4 Fixed element sizes

| Size | Elements |
|---|---|
| 1px | `.sr-only`, `.nav-state`, stacked thead |
| 3px | dot height |
| 4×14 | `.o-pause` bars |
| 6×11 | motion tick |
| 9px | pill dot |
| 16px | `.mp-x svg`, dot width |
| 18px | reel rows |
| 20px | `.nav-toggle svg`, motion checkbox |
| 22px | `.cur`, `.demo-reel` row |
| 24px | `.card-icon svg`, table badges |
| 26 / 30px | brand mark (phone / desktop) |
| 28px | `.demo-launcher svg`, `.mp-x` |
| 30px | `.mp-btn`, `.o-pause` |
| 36px | step number |
| 44px | `.card-icon` |
| 48px | `.demo-launcher` |
| 640×640 | `.mark` |
| `.75em` | `.ext svg` |
| `min(264px, 80%)` / `min(250px, 84%)` | `.mp` |

---

## 11. Flag summary

**Hard-coded values that duplicate a custom property**
- `#fff` as a surface (= `--card`): 10 surface uses (L313, 314, 317, 344, 367, 370, 384, 388, 391, 702). There are 38 `#fff` uses in all.
- `#1e4fd8` (= `--blue`) ×15, all in the hero drawing and its keyframes.
- `#f4f5f7` (= `--paper`) ×10, drawing.
- `#0e0f12` (= `--ink`) ×4.
- `#454a55` (= `--dim`) ×2.
- `#5c6170` (= `--faint`) ×2.
- `#d8f5e6` / `#0b5233` (= `--yes-bg` / `--yes-fg`) at L611.
- `rgba(244,245,247,…)` = `--paper` at alpha (L167, 171).
- `rgba(14,15,18,0)` = `--code-bg` at 0 (L579).
- `rgba(233,235,240,…)` = `--code-fg` at alpha (L580).
- `6px 6px 0 var(--ink)` = `--shadow` (L252).
- `--code-bg` and `--ink` are the same value.

**Near-duplicates**
- Colours: greys `#545454` / `#555b68` / `#595959` / `#5c6170`; `#c9c9c9` / `#c9cdd6` / `#c9cedb`; `#173fae` / `#1740b0`; `#0e0f12` / `#1a1a1a` / `#000`; `#dfe7ff` / `#eef2ff`; `#2c2f37` / `#3a3f4b`.
- Font sizes: 10.5 / 11 / 12 / 12.5 / 13 / 13.5 / 14 / 15 / 16 / 17px; 1.4rem / 1.45rem; 1.6rem / 26px; 20 / 21 / 22px.
- Line heights: 1.1 / 1.15; 1.7 / 1.75 / 1.8.
- Radii: 6 / 7 / 8; 12 / 14 / 16 / 18 / 20 / 24.
- Shadows: 8 / 9 / 10px.
- Spacing: 5 / 6 / 7; 22 / 24 / 26; the clamp pairs in §4.2.
- Measures: 50ch / 52ch.

**Used once** (non-exhaustive across sections; each table marks them):
- Colours: `#1740b0`, `#c9cedb`, `#c9cdd6`, `#2c2f37`, `#3a3f4b`, `#555b68`, `#0b5233`, and every `rgba()` value.
- Font sizes: 12.5, 13.5, 20, 21, 22 and 26px; every em and rem value; every clamp.
- Weight 800. Line heights `.9`, `.98`, `1`, `1.02`, `1.15`, `1.4`, `1.45`, `1.5`, `1.75`, `1.8`, `1.95`.
- Letter-spacing `-0.02em`.
- Radii 1, 2, 7, 10, 14, 18, 24 and 32px.
- Shadows 2, 8, 9 and 12px, both soft shadows, and the drop-shadow.
- Durations .25s and .5s.
- z-index 0, 2, 3, 5, 40 and 60.

**Values that exist only for dead selectors** (site inventory §8.1)
- `28px` gap, `.25s` transition, `8px 8px 0 var(--ink)` and `12px 12px 0 var(--ink)` shadows, `translate(-4px,-4px)`, `#eef2ff` on `.card.blue ul`: all `.card*`.
- `rgba(255,255,255,.1/.3)`: dark-surface inline code.
