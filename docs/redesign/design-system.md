# Shakuf design system (Phase 5)

> **Revised 2026-12-07: the simple p1 look.**
> **What changed:** the site layer (sections 2.2, 3.1, 4 and 6). The panel layer (2.3, 2.4, 3.2, 7, 8, 9) is unchanged.
> **Why:** Yuval found the v2 site too complex, with copy and fonts that did not land. He chose the simple homepage `directions/simple/p1.html` and the short, confident tone B (decision log, "Simple homepage p1, short and confident tone").
> **Fonts:** Secular One for headings, Noto Sans Hebrew for all body text (R1); Playpen and Assistant were tried and dropped the same day.
> **What it replaces:** Heebo, the ruled 1 px grid, the lens and the dense v2 layout. Where this note and the older sections below disagree, this note wins.
> **Where it lives:** the site implementation is `site/style.css`.

### R1. Fonts (both OFL 1.1, self-hosted subsets, licences in `site/fonts/`)

| Role | Face | Where | Files (woff2) |
|---|---|---|---|
| Headings, buttons, labels, tabs, table heads | **Secular One** 400 (Michal Sahar), one weight | every page | he 6.3 KB, lat 11.3 KB |
| All body text | **Noto Sans Hebrew** 3.001 (Noto Project), variable, instanced to 400–700 | every page, the homepage included | he 6.5 KB, lat 10.7 KB |
| Code | system monospace | everywhere | none |

- **Why Noto Sans Hebrew (revised again, 2026-12-07):** Yuval rejected the playful Playpen Sans Hebrew. Of the 8 body faces compared under Secular One headings (`directions/fonts/body.html`), it has the largest, sturdiest letters at body sizes and sits well under Secular One. It replaces both Playpen and Assistant.
- **How fonts load:**
  - `unicode-range` lists exactly what each subset holds.
  - Fallbacks are system faces only.
  - `head-assets.html` preloads the two Hebrew files; `head-assets-en.html` preloads the two Latin files.
- **Tuned for Noto's large x-height:**
  - body 18 px, line-height 1.75;
  - lead 20–22 px;
  - meta 16 px;
  - doc measure 38 rem;
  - bold runs at 600.
- **Measured font bytes per page** (cache off, every woff2 fetched; `verify.mjs fonts`; budget ≤55 KB):

  | Page type | Font bytes |
  |---|---|
  | Every Hebrew page, the homepage included | 35.5 KB |
  | /en/ | 29.0 KB |

### R2. Colour: one hue, warm neutrals

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--bg` | #FFFDF9 | warm white page | |
| `--fg` | #1F2D2B | text | 14.1:1 on bg |
| `--fg-muted` | #4B5956 | secondary text | 7.2:1 on bg, 6.5:1 on sand and on mint |
| `--accent` | #007C80 | buttons, small marks | 4.9:1 on bg |
| `--accent-text` | #00676B | turquoise text | 6.6:1 on bg, 5.9:1 on mint and sand |
| `--accent-deep` | #0B4F52 | the primary button's under-shadow | |
| `--spark` | #45CFC8 | decoration only (the hero swash), never text | |
| `--accent-soft` / `-2` | mint #E4F4F1 / #D3EEEA | hero stage, page heads, the limitation card, soft buttons, the law facts | |
| `--surface` / `-2` | sand #F6F0E6 / #EFE6D7 | footer, notes, code rows, disclosures, tables, the generator card | |
| `--edge` | #6F8287 | control borders (inputs, radios, swatches, code boxes) | 4.0:1, WCAG 1.4.11 |
| `--focus` | #2A4FB5 | the 3 px focus ring, the one other hue | |

### R3. Shape and layout

- **Radius:** 8 / 14 / 20 / 28 / 40 px (`--r-1` to `--r-5`), plus pill.
  - Big cards (stage, page head, limitation, notice, footer top) use 40 px with one 12 px corner, as in p1.
  - Buttons, nav links, tabs and tags are pills.
- **No grid:**
  - There are no hairlines and no ruled frame.
  - Grouping comes from space and from soft mint or sand cards.
  - The only lines left are separators inside tables and the law-facts card.
- **Column:** `.wrap` is `min(100% - 48px, 1160px)`, or `100% - 40px` under 520 px.
- **Two-column heads:** 7fr/5fr, stacking under 1100 px.
- **Homepage, five short parts:**
  - hero with the docked panel;
  - what can change;
  - the limitation;
  - three steps;
  - footer.
- **Long pages:**
  - one mint page head;
  - then prose sections, 40 rem measure, separated by space only.
- **Header:**
  - 84 px (72 px at 820 px and below);
  - two nav links;
  - the "תפריט נגישות" button (the pause button was removed on 2026-12-07);
  - a phone menu at 820 px and below.
- **Footer:**
  - one sand card;
  - the meta line keeps the limitation;
  - every page is linked.

### R4. Type scale (rem, so browser and widget text sizing reach it)

| Token | Size | Use |
|---|---|---|
| `--t-6` | 40–74 px | homepage H1 |
| `--t-6b` | 36–60 px | page H1 |
| `--t-5` | 30–46 px | H2 |
| `--t-3` | 23 px | H3 |
| `--t-4` | 20–22 px | lead |
| `--t-2` | 18 px | body |
| `--t-ui` | 18 px | buttons, nav |
| `--t-1` | 16 px | meta, hints |

- **Line height:**
  - headings 1.12–1.16;
  - lead 1.6;
  - body 1.75.
- **Secular One has one weight:** headings are never bolded, and `font-synthesis: none` stops faux bold.

### R5. Spacing

- **Steps:** 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 72 / 96 / 128 px (`--s-1` to `--s-13`).
- **Homepage section gap:** `--sec`, 88–148 px.
- **Long-page section gap:** `--sec-y`, 56–112 px.
- **Card padding:** `--pad`, 28–72 px.
- **Column gap:** `--gap`, 20–44 px.
- **Targets:** every target is 44 px or more. Header buttons are 48 px; primary buttons are 56 px.

### R6. Motion

- Unchanged (H10): `--move` is 0 under any of the three stop paths.
- Nothing on the site animates. Colour transitions are 150 ms.

---

Built 2026-12-06 from the approved look, `directions/c-premium/v2-light.html`, together with the decision log entries "Site light only, one colour" and "Phase 4 gate approved". It answers the audit themes in [audit-summary.md](audit-summary.md) and stays inside H1–H14 in [constraints.md](constraints.md). Phase 6 builds from this page.

**Revision 2 (same day).** An independent review reproduced the contrast, accent, launcher, font and bundle numbers, and found 28 problems (F01–F28). All of them are fixed below.

The main fixes:
- The panel no longer collapses on short screens (F01).
- It keeps today's placement model exactly (F02).
- The live region stays in the light DOM (F03).
- `font-size-adjust` is gone (F04).
- Leaf green is gone, so the panel is one hue too (F05).
- The size budget is now a measured range, not a point (F10).

**Where the working files are.** They sit in `docs/redesign/design-system/`, which is local and gitignored:
- generated tokens: `tokens.css`, `panel-tokens.css`;
- component proposals: `site.css`, `panel.css`;
- the accent algorithm: `accent.js`;
- the panel markup the specimen and the viewport page share: `panel-demo.js`;
- `specimen.html`;
- `viewport.html`, one real panel at a real viewport, with no overrides;
- the scripts: `_measure.mjs` (the single source), `_fonts.py`, `_shoot.mjs`, `_sheet.mjs`, `_320.mjs`;
- `shots/`.

**How the numbers are made.** Every ratio and size on this page is written by `node _measure.mjs` into the `gen` blocks, or copied from the output of the scripts named next to it. Nothing was judged by eye. To check them, run:
1. `python _fonts.py`
2. `node _measure.mjs`
3. `node _shoot.mjs` (the specimen at 1440 and 390, with pixel contrast)
4. `node _sheet.mjs` (124 viewport × variant × position cases)
5. `node _320.mjs`

## 1. Principles

1. **One colour, used for meaning.** Turquoise plus neutrals, on the site and in the panel. The turquoise marks the brand leg of ק, the primary action, state and the limitation rule, and nothing decorative competes with it. The only other hue is the blue focus ring (Q1).
2. **Lines, not boxes.** Structure comes from a ruled grid of 1 px hairlines. Only things that float over content get a shadow.
3. **Weight carries hierarchy.** Heebo runs from 300 to 900, with no italics and no tracking on Hebrew. There are seven site type steps, and every panel text is at least 15 px, rendered, not just declared.
4. **Measured, not judged.** Every role has a measured ratio on every surface it touches, and installer colours pass through one algorithm with stated guarantees.
5. **The panel owns its box.** It uses one inner wrapper inside the shadow root, all tokens are declared there, sizes are in px, and nothing is inherited from the host.
6. **Nothing is ever clipped.** At any viewport, zoom, position or offset, every panel control and the disclaimer can be reached by scrolling, and the launcher is never under the card.
7. **Motion is optional.** A single `--move` token is set to 0 by three paths. With motion stopped, only colour changes and fades of 150 ms or less remain.
8. **44 px or more** for every target on the site and in the panel, and nothing is icon-only. Inline links in running text are the WCAG 2.5.8 exception (§4).

## 2. Colour

### 2.1 Primitives

There are 21 primitives in four ramps. Components never read a primitive; they read roles.

<!-- gen:0 -->
| Ramp | Steps |
|---|---|
| mist (cool neutral) | `mist-0` #FFFFFF · `mist-50` #F4F8F8 · `mist-100` #DFE8E9 · `mist-400` #6F8287 · `mist-600` #475A5F · `mist-900` #0F1E22 |
| teal (brand) | `teal-50` #DDF4F4 · `teal-200` #5ED8D2 · `teal-300` #3FD0CA · `teal-600` #007C80 · `teal-700` #006D72 · `teal-900` #12393A |
| paper (warm near-black, dark panel) | `paper-50` #F0F0EC · `paper-200` #B4B4AE · `paper-400` #85857F · `paper-700` #333331 · `paper-800` #242422 · `paper-900` #1B1B1A · `paper-950` #141413 |
| functional | `blue-200` #8FB8FF · `blue-700` #2A4FB5 |
<!-- /gen:0 -->

`paper` appears only in the dark panel. `blue` is the focus ring and nothing else. There is no green, red or yellow in any site or panel UI. The only yellow is inside the lens, as part of the simulated visitor's high-contrast colours (demo-only, below). The leaf green that combo-t used for the done tick is gone (F05): the tick now uses `--sk-accent-text`.

**Demo-only colours.** `tokens.css` also holds five demo-only colours, which are colours of things the site depicts rather than site colours:
- the simulated high-contrast visitor inside the lens: `--demo-hc-bg` #000000, `--demo-hc-fg` #FFFFFF, `--demo-hc-link` #FFE600;
- the dark panel card shown in the /setup/ result box: `--demo-dark-bg` #242422, `--demo-dark-fg` #F0F0EC.

They are never used for site UI. They replace the hard-coded hex values that v2 and rev 1 had in the lens, the stage, the result box and the select chevron (F20).

### 2.2 Site roles (light only)

There are 14 roles. "Decorative" means a hairline or halo that carries no information, so no threshold applies. Every control edge uses `--edge`, never `--rule`.

<!-- gen:1 -->
| Role | Primitive | Hex | Measured contrast | Used for |
|---|---|---|---|---|
| `--bg` | mist-0 | #FFFFFF | surface (see the roles on it) | page background, cells |
| `--surface` | mist-50 | #F4F8F8 | surface (see the roles on it) | quiet planes: stage row, snippet, the "does not" cell |
| `--fg` | mist-900 | #0F1E22 | on bg: **17.09** (≥ 4.5)<br>on surface: **15.97** (≥ 4.5)<br>on accent-soft: **14.91** (≥ 4.5)<br>on bg: **17.09** (≥ 3) pressed pause, steps circle, ✓/✕ marks | text, headings, strong rules |
| `--fg-muted` | mist-600 | #475A5F | on bg: **7.25** (≥ 4.5)<br>on surface: **6.78** (≥ 4.5) | secondary text, nav at rest |
| `--rule` | mist-100 | #DFE8E9 | on bg: 1.25 (decorative)<br>on surface: 1.16 (decorative) | hairlines of the ruled grid (decorative) |
| `--edge` | mist-400 | #6F8287 | on bg: **4.02** (≥ 3)<br>on surface: **3.76** (≥ 3) | control borders: secondary button, snippet, fields, switch |
| `--accent` | teal-600 | #007C80 | on bg: **5.01** (≥ 3)<br>on surface: **4.68** (≥ 3) | primary button fill, the limit rule, switch on, the ק leg |
| `--on-accent` | mist-0 | #FFFFFF | on accent: **5.01** (≥ 4.5)<br>on accent-text: **6.12** (≥ 4.5) primary button hover | text on accent |
| `--accent-text` | teal-700 | #006D72 | on bg: **6.12** (≥ 4.5)<br>on surface: **5.72** (≥ 4.5)<br>on accent-soft: **5.34** (≥ 4.5) | turquoise words: H1 emphasis, section numbers, ticks, code tags |
| `--accent-soft` | teal-50 | #DDF4F4 | surface (see the roles on it) | copy-button hover fill |
| `--accent-glow` | teal-300 | #3FD0CA | on surface: 1.77 (decorative) | lens halo only (decorative, never text or a state) |
| `--focus` | blue-700 | #2A4FB5 | on bg: **7.28** (≥ 3)<br>on surface: **6.81** (≥ 3) | focus ring |
| `--inverse-bg` | mist-900 | #0F1E22 | surface (see the roles on it) | ink fill: header install link, pressed pause |
| `--inverse-fg` | mist-0 | #FFFFFF | on inverse-bg: **17.09** (≥ 4.5) | text on ink |
<!-- /gen:1 -->

**No danger or success colour on the site.**
- A form error is shown with a 2 px ink border, ✕ and words in `--fg`.
- Copy success is shown with ✓ and "הועתק", the tick in `--accent-text`.
- Both marks are inline SVG (Heebo has no ✓ or ✕, see §3.1).

This keeps the site to one hue (see Q2).

### 2.3 Panel roles (light and dark)

There are 11 roles in each theme. They are prefixed `--sk-` and declared on the inner wrapper `.sk`.
- **Light.** It uses the site's neutrals, which are what the approved page showed inside the panel.
- **Dark.** It uses combo-t's paper near-black and the turquoise brand #3FD0CA.

<!-- gen:2 -->
| Role | Light | Dark | Light contrast | Dark contrast | Used for |
|---|---|---|---|---|---|
| `--sk-bg` | mist-0 #FFFFFF | paper-800 #242422 | surface | surface | panel card, launcher sheet |
| `--sk-soft` | mist-50 #F4F8F8 | paper-900 #1B1B1A | surface | surface | layer box, hover rows, notices |
| `--sk-fg` | mist-900 #0F1E22 | paper-50 #F0F0EC | on bg: **17.09** (≥ 4.5)<br>on soft: **15.97** (≥ 4.5)<br>on accent-soft: **14.91** (≥ 4.5) | on bg: **13.61** (≥ 4.5)<br>on soft: **15.09** (≥ 4.5)<br>on accent-soft: **10.99** (≥ 4.5) | labels, values |
| `--sk-muted` | mist-600 #475A5F | paper-200 #B4B4AE | on bg: **7.25** (≥ 4.5)<br>on soft: **6.78** (≥ 4.5) | on bg: **7.46** (≥ 4.5)<br>on soft: **8.27** (≥ 4.5) | descriptions, counts, disclaimer |
| `--sk-line` | mist-100 #DFE8E9 | paper-700 #333331 | on bg: 1.25 (decorative)<br>on soft: 1.16 (decorative) | on bg: 1.23 (decorative)<br>on soft: 1.36 (decorative) | hairlines between rows (decorative) |
| `--sk-edge` | mist-400 #6F8287 | paper-400 #85857F | on bg: **4.02** (≥ 3)<br>on soft: **3.76** (≥ 3) | on bg: **4.19** (≥ 3)<br>on soft: **4.64** (≥ 3) | control borders, switch off |
| `--sk-accent` | teal-600 #007C80 | teal-300 #3FD0CA | on bg: **5.01** (≥ 3)<br>on soft: **4.68** (≥ 3)<br>on accent-soft: **4.37** (≥ 3) | on bg: **8.21** (≥ 3)<br>on soft: **9.1** (≥ 3)<br>on accent-soft: **6.63** (≥ 3) | state marks; installer colour, adjusted |
| `--sk-on-accent` | mist-0 #FFFFFF | paper-950 #141413 | on accent: **5.01** (≥ 4.5) | on accent: **9.73** (≥ 4.5) | switch knob when on; any text placed on an accent fill |
| `--sk-accent-text` | teal-700 #006D72 | teal-200 #5ED8D2 | on bg: **6.12** (≥ 4.5)<br>on soft: **5.72** (≥ 4.5) | on bg: **9.06** (≥ 4.5)<br>on soft: **10.04** (≥ 4.5) | links in the site-info view, hovered list rows, the done tick after reset |
| `--sk-accent-soft` | teal-50 #DDF4F4 | teal-900 #12393A | surface | surface | chosen-option tint |
| `--sk-focus` | blue-700 #2A4FB5 | blue-200 #8FB8FF | on bg: **7.28** (≥ 3)<br>on soft: **6.81** (≥ 3) | on bg: **7.75** (≥ 3)<br>on soft: **8.59** (≥ 3) | focus ring |
<!-- /gen:2 -->

The light panel does not use combo-t's light neutrals (#F1F7F8, #D9E5E7, #4F6267). It uses the approved page's (#F4F8F8, #DFE8E9, #475A5F), so the site and the panel share one ramp.

The dark panel does not use v2-light's dark set (#131312, #1A1A19, #222220, #F2F2EE, #B6B6B0, #2E2E2B). It uses combo-t, as the brief asked. The two sets differ by 1 to 2 RGB steps.

**Theme selection.** The panel follows the OS (`prefers-color-scheme`) unless the installer sets `data-theme`:
- `data-theme="light"` or `data-theme="dark"` forces one theme;
- `"auto"`, absent, or any other value means the OS decides. An invalid value logs one console warning, as `config.ts` does for other options.

The widget writes `data-theme` onto `.sk` only when it is `light` or `dark`. This is a new installer option (Q13).

### 2.4 Installer accent: the adjust algorithm

**What gets adjusted.**
- The installer gives one hex colour, `data-accent`. `config.ts` accepts only `#rgb` and `#rrggbb`, so no named or `rgb()` colours have to be resolved.
- The default (#007C80, see Q3) skips the algorithm and uses the tuned presets.
- Any other colour is run once per theme against that theme's card (`--sk-bg`) and soft row (`--sk-soft`).

The code is `accent.js` (ES2019, as the widget's build target requires). The specimen and /setup/ run the same file.

**Steps, per theme:**
1. **Normalise** to `#RRGGBB`, then convert to OKLCH (L, C, h).
2. **Find the state-mark colour.** Accept the colour as given if it is at least 3:1 against the card and against the soft row, and its on-accent colour on it is at least 4.5:1. This covers the switch track, the selected-tab bar, the meter, and the chosen-option border and tick.
   - In the light theme, the on-accent colour is white or ink #0F1E22, whichever is stronger.
   - In the dark theme it is always ink #141413.
   - Otherwise, step L by 0.005: darker in the light theme, lighter in the dark theme.
   - At each L, keep h and reduce C in steps of 0.002 until the colour is inside sRGB.
   - The first L that passes is the smallest move.
3. **Find the accent text colour**, used for site-info links, hovered list rows and the done tick. Run the same walk from the input, until the colour is at least 4.5:1 on both the card and the soft row.
4. **Make the tint** behind the chosen option.
   - Mix the step-2 colour into the card at 14% in light or 22% in dark.
   - Lower the mix in 2% steps until the accent is at least 3:1 on the tint and `--sk-fg` is at least 4.5:1 on it.
5. **Choose the focus ring.** It keeps the theme's blue unless the step-2 colour is within an OKLab distance of 0.10 of that blue. In that case the ring becomes the text colour.
6. **Write the vars.** The widget writes 10 custom properties inline on `.sk`: `--sk-al/aol/atl/asl/fl` and `--sk-ad/aod/atd/asd/fd`.

**The launcher is not adjusted.** It sits on the host page, so it keeps the installer's colour exactly, in both themes.
- Its figure is white or ink, whichever contrasts more. The worst case over all colours is 4.13:1.
- Its edge is a two-tone ring, 2 px white inside and 2 px ink outside. On a dark host the white band is the visible edge; on a light host the ink band is (F28).
  - Whichever band contrasts more with the host is at least 4.13:1 for every host colour.
  - The worst host was #D60FE7.

See Q4.

**Guarantees.** All eight hold for every installer colour that goes through the search, in both themes:
1. state mark ≥ 3:1 on the card;
2. state mark ≥ 3:1 on the soft row;
3. state mark ≥ 3:1 on its own tint;
4. on-accent ≥ 4.5:1;
5. accent text ≥ 4.5:1 on the card;
6. accent text ≥ 4.5:1 on the soft row;
7. label text ≥ 4.5:1 on the tint;
8. focus ring ≥ 3:1 on the card.

Beyond those:
- Hue is kept. The largest drift was 2.34°, from gamut clipping.
- A passing colour is returned unchanged.
- The default is the one exception. Its dark value #3FD0CA is a tuned preset (ΔL 0.249 from #007C80), not a search result.

<!-- gen:4 -->
9098 colours (black, white, all 4,096 three-digit hexes, 5,000 seeded random) × 2 themes: **0 failures** of the eight guarantees. Unchanged: 4064 light, 5390 dark. Largest lightness move: 0.35 (light), 0.6 (dark). Largest hue drift of a chromatic result: 2.34°. Focus fell back to ink: 379 light, 322 dark. Launcher figure, worst: 4.13:1. Launcher ring, worst host: 4.13:1 (host #d60fe7).

Default through the search instead of the preset (input #007C81): light `#007C81`, dark `#228B90` text `#35999E` (the tuned preset is #3FD0CA / #5ED8D2).
<!-- /gen:4 -->

**Results.** ΔL is the OKLCH lightness move, ΔE is the OKLab distance from the input, and "hue" is the hue drift.

<!-- gen:3 -->
"A on B" is the adjusted accent A with its on-accent colour B (the text or knob drawn on it). "mark" is the adjusted accent against card / soft row / its own tint (needs 3). "on-accent" and "text" need 4.5.

| Installer colour | Light: accent | Light: measured | Dark: accent | Dark: measured | Launcher (both themes) |
|---|---|---|---|---|---|
| Brand turquoise (default) `#007C80` | `#007C80` on `#FFFFFF` (preset)<br>ΔL 0, ΔE 0, hue 0° | mark 5.01 / 4.68 / 4.37<br>on-accent 5.01<br>text `#006D72` 6.12 / 5.72<br>tint `#DDF4F4`, fg 14.91 | `#3FD0CA` on `#141413` (preset)<br>ΔL 0.249, ΔE 0.251, hue 7.85° | mark 8.21 / 9.1 / 6.63<br>on-accent 9.73<br>text `#5ED8D2` 9.06 / 10.04<br>tint `#12393A`, fg 10.99 | `#007C80`, figure `#FFFFFF` 5.01 |
| Dark-theme brand as input `#3FD0CA` | `#0D9F9B` on `#0F1E22`<br>ΔL -0.146, ΔE 0.147, hue 0.69° | mark 3.26 / 3.04 / 3.04<br>on-accent 5.25<br>text `#037E7A` 4.92 / 4.6<br>tint `#F0F9F9`, fg 15.97 | `#3FD0CA` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 8.21 / 9.1 / 5.11<br>on-accent 9.73<br>text `#3FD0CA` 8.21 / 9.1<br>tint `#2A4A47`, fg 8.47 | `#3FD0CA`, figure `#0F1E22` 9.02 |
| Yellow `#FFD400` | `#AA8D04` on `#0F1E22`<br>ΔL -0.23, ΔE 0.235, hue 0.15° | mark 3.22 / 3.01 / 3.03<br>on-accent 5.31<br>text `#866E04` 4.95 / 4.62<br>tint `#FAF8F0`, fg 16.07 | `#FFD400` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 10.86 / 12.04 / 6.11<br>on-accent 12.88<br>text `#FFD400` 10.86 / 12.04<br>tint `#544B1B`, fg 7.66 | `#FFD400`, figure `#0F1E22` 11.93 |
| Purple `#7C3AED` | `#7C3AED` on `#FFFFFF`<br>ΔL 0, ΔE 0, hue 0° | mark 5.7 / 5.33 / 4.61<br>on-accent 5.7<br>text `#7C3AED` 5.7 / 5.33<br>tint `#EDE3FC`, fg 13.83 | `#8F5CFE` on `#141413`<br>ΔL 0.074, ΔE 0.076, hue 0.06° | mark 3.8 / 4.21 / 3.03<br>on-accent 4.5<br>text `#9971FE` 4.55 / 5.05<br>tint `#392F4E`, fg 10.87 | `#7C3AED`, figure `#FFFFFF` 5.7 |
| Light grey `#D3D3D3` | `#8E8E8E` on `#0F1E22`<br>ΔL -0.22, ΔE 0.22 | mark 3.28 / 3.06 / 3.03<br>on-accent 5.22<br>text `#707070` 4.95 / 4.63<br>tint `#F6F6F6`, fg 15.81 | `#D3D3D3` on `#141413`<br>ΔL 0, ΔE 0 | mark 10.39 / 11.51 / 5.93<br>on-accent 12.31<br>text `#D3D3D3` 10.39 / 11.51<br>tint `#4A4A49`, fg 7.77 | `#D3D3D3`, figure `#0F1E22` 11.41 |
| Today's default blue `#0B5FFF` | `#0B5FFF` on `#FFFFFF`<br>ΔL 0, ΔE 0, hue 0° | mark 5.13 / 4.79 / 4.19<br>on-accent 5.13<br>text `#0B5FFF` 5.13 / 4.79<br>tint `#DDE9FF`, fg 13.97 | `#3176FF` on `#141413`<br>ΔL 0.051, ΔE 0.06, hue 0.08° | mark 3.83 / 4.24 / 3.06<br>on-accent 4.53<br>text `#4986FE` 4.54 / 5.03<br>tint `#27344E`, fg 10.89 | `#0B5FFF`, figure `#FFFFFF` 5.13 |
| Old site cobalt `#1E4FD8` | `#1E4FD8` on `#FFFFFF`<br>ΔL 0, ΔE 0, hue 0° | mark 6.63 / 6.2 / 5.33<br>on-accent 6.63<br>text `#1E4FD8` 6.63 / 6.2<br>tint `#E0E6FA`, fg 13.72<br>focus → ink | `#3F76FE` on `#141413`<br>ΔL 0.116, ΔE 0.116, hue 0.04° | mark 3.88 / 4.3 / 3.09<br>on-accent 4.59<br>text `#5286FE` 4.59 / 5.09<br>tint `#29344E`, fg 10.84 | `#1E4FD8`, figure `#FFFFFF` 6.63 |
| Navy `#1E3A8A` | `#1E3A8A` on `#FFFFFF`<br>ΔL 0, ΔE 0, hue 0° | mark 10.36 / 9.68 / 8.09<br>on-accent 10.36<br>text `#1E3A8A` 10.36 / 9.68<br>tint `#E0E3EF`, fg 13.35<br>focus → ink | `#587CD2` on `#141413`<br>ΔL 0.221, ΔE 0.221, hue 0.16° | mark 3.87 / 4.29 / 3.02<br>on-accent 4.59<br>text `#6388DF` 4.53 / 5.02<br>tint `#2E3645`, fg 10.63 | `#1E3A8A`, figure `#FFFFFF` 10.36 |
| Red `#E4572E` | `#E4572E` on `#0F1E22`<br>ΔL 0, ΔE 0, hue 0° | mark 3.68 / 3.44 / 3.09<br>on-accent 4.64<br>text `#CD4113` 4.82 / 4.5<br>tint `#FBE7E2`, fg 14.34 | `#E4572E` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 4.22 / 4.68 / 3.24<br>on-accent 5<br>text `#EB5E35` 4.58 / 5.08<br>tint `#4E2F25`, fg 10.46 | `#E4572E`, figure `#0F1E22` 4.64 |
| Pink `#FF4FA3` | `#FA499E` on `#0F1E22`<br>ΔL -0.015, ΔE 0.015, hue 0.18° | mark 3.23 / 3.01 / 3<br>on-accent 5.3<br>text `#D51E80` 4.85 / 4.54<br>tint `#FFF4F9`, fg 15.91 | `#FF4FA3` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 5.11 / 5.66 / 3.79<br>on-accent 6.06<br>text `#FF4FA3` 5.11 / 5.66<br>tint `#542D3E`, fg 10.09 | `#FF4FA3`, figure `#0F1E22` 5.61 |
| Orange `#FF7A00` | `#E36C01` on `#0F1E22`<br>ΔL -0.061, ΔE 0.063, hue 0.01° | mark 3.28 / 3.06 / 3.06<br>on-accent 5.22<br>text `#B75500` 4.87 / 4.55<br>tint `#FDF6F0`, fg 15.96 | `#FF7A00` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 5.95 / 6.6 / 4.14<br>on-accent 7.05<br>text `#FF7A00` 5.95 / 6.6<br>tint `#54371B`, fg 9.48 | `#FF7A00`, figure `#0F1E22` 6.54 |
| Lime `#A3E635` | `#6C9E07` on `#0F1E22`<br>ΔL -0.21, ΔE 0.214, hue 0.06° | mark 3.22 / 3.01 / 3.02<br>on-accent 5.31<br>text `#547D04` 4.87 / 4.55<br>tint `#F6F9F0`, fg 16.05 | `#A3E635` on `#141413`<br>ΔL 0, ΔE 0, hue 0° | mark 10.31 / 11.43 / 5.89<br>on-accent 12.23<br>text `#A3E635` 10.31 / 11.43<br>tint `#404F26`, fg 7.77 | `#A3E635`, figure `#0F1E22` 11.33 |
| Black `#000000` | `#000000` on `#FFFFFF`<br>ΔL 0, ΔE 0 | mark 21 / 19.63 / 15.17<br>on-accent 21<br>text `#000000` 21 / 19.63<br>tint `#DBDBDB`, fg 12.34 | `#7F7F7F` on `#141413`<br>ΔL 0.596, ΔE 0.596 | mark 3.88 / 4.3 / 3.02<br>on-accent 4.6<br>text `#8A8A8A` 4.5 / 4.99<br>tint `#363635`, fg 10.59 | `#000000`, figure `#FFFFFF` 21 |
| White `#FFFFFF` | `#8F8F8F` on `#0F1E22`<br>ΔL -0.35, ΔE 0.35 | mark 3.23 / 3.02 / 3.05<br>on-accent 5.28<br>text `#717171` 4.88 / 4.56<br>tint `#F8F8F8`, fg 16.09 | `#FFFFFF` on `#141413`<br>ΔL 0, ΔE 0 | mark 15.55 / 17.24 / 7.58<br>on-accent 18.43<br>text `#FFFFFF` 15.55 / 17.24<br>tint `#545453`, fg 6.64 | `#FFFFFF`, figure `#0F1E22` 17.09 |
<!-- /gen:3 -->

**How to read the table.**
- **Yellow, light grey, white and lime** darken by 0.21 to 0.35 L in light, and are unchanged in dark.
- **Navy, black and blue** are unchanged in light and lighten in dark.
- **Some colours move only their text colour.** Red #E4572E keeps its state-mark colour in light, but its links become #CD4113. Purple and the cobalts pass as given.
- **The /setup/ picker says both** (F22):
  - "סימוני המצב: הצבע נשאר כמו שהוא" or "…הותאם ל־#AA8D04";
  - plus "קישורים: #866E04" whenever the link colour differs.
  - It compares the normalised six-digit form, so `#fff` is reported unchanged.

## 3. Type

### 3.1 Site: Heebo variable, self-hosted (superseded 2026-12-07, see R1)

| Token | Size (rem / clamp) | px at 390 → 1440 | Weight | Line height | Use |
|---|---|---|---|---|---|
| `--t-7` | `clamp(7rem, 3rem + 11vw, 13rem)` | 112 → 206 (208 from 1455) | 900 | 0.85 | the "לא." numeral, aria-hidden, once on the site |
| `--t-6` | `clamp(2.5rem, 1.5rem + 3.4vw, 4.5rem)` | 40 → 72 | 800 | 1.05 | H1, the does-not statement |
| `--t-5` | `clamp(2rem, 1.4rem + 1.8vw, 2.75rem)` | 32 → 44 | 800 (figures 900) | 1.12 | H2, stat figures |
| `--t-4` | `clamp(1.375rem, 1.2rem + 0.55vw, 1.625rem)` | 22 at 760 and below → 26 | 300 above 760; 400 at 22 px | 1.45 | lead paragraph, does-not sub-line |
| `--t-3` | `1.25rem` | 20 | 700 | 1.3 | H3, lead list items (500), law intro |
| `--t-2` | `1.0625rem` | 17 | 400 | 1.6 | body, lists, buttons (700), fields |
| `--t-1` | `0.9375rem` | 15 | 600 / 500 / 400 | 1.45 | labels, nav, captions, footer, code |

**Weights.** Seven tokens, `--w-light` 300 through `--w-black` 900.

**The phone lead.** At 760 px and below the lead is a fixed 22 px at 400, as v2 had it. The 300 weight is used only at 23 px or more, where its strokes hold up (F06).

**Letter spacing and emphasis.** Letter spacing is always 0. Emphasis is weight; the H1 emphasis is set in `--accent-text`.

**Measure.**
- `--measure` 36em for body copy;
- `--measure-lead` 24em;
- `text-wrap: balance` on headings, `pretty` on paragraphs.

**Latin and code.**
- Latin runs use Heebo's Latin, inside `.ltr` spans (`direction: ltr; unicode-bidi: isolate`).
- Code uses `ui-monospace, "Cascadia Mono", Consolas, "Liberation Mono", monospace` at 15 px.
- It is always LTR and isolated.
- Inline code wraps anywhere. The snippet breaks only at its `<wbr>` points.

**Font files (measured).** `_fonts.py` subsets @fontsource-variable/heebo 5.2.8 (OFL 1.1), already on this machine, and limits the wght axis to 300–900.

| File | Contents (unicode-range) | Bytes |
|---|---|---|
| `heebo-he.woff2` | space, nbsp, Hebrew letters, points, maqaf, geresh, gershayim, LRM/RLM/ZWJ, ₪ (`U+0020,U+00A0,U+05B0-05BC,U+05BE-05BF,U+05C1-05C2,U+05C7,U+05D0-05EA,U+05F0-05F4,U+200C-200F,U+20AA`) | **8,356** |
| `heebo-latin.woff2` | Basic Latin without space, ·, ×, – —, ‘ ’ “ ” „, …, − (`U+0021-007E,U+00B7,U+00D7,U+2013-2014,U+2018-2019,U+201C-201E,U+2026,U+2212`) | **18,984** |
| **Critical path** | both files | **27,340 B = 26.7 KB** (limit 55; the audit measured 65 today) |

**Preload per page.**
- Every Hebrew page preloads both files, because each has digits or Latin above the fold.
- `/en/` preloads only `heebo-latin.woff2`. Its wordmark is SVG, so the Hebrew file loads only if Hebrew text appears.

**Glyphs Heebo does not have (F26).** These are → ← ≤ ✓ ✕, and they cannot be added to a subset.
- ✓ and ✕ are always inline SVG.
- Path arrows on /setup/ (for example "Settings → Custom Code") become an inline SVG chevron (`aria-hidden`), with the step names kept as text. Today the site renders them in a fallback face.
- ≤ is not used in site copy.
- The specimen was cleaned of all five glyphs.

**Fallback faces.** To keep layout shift at zero (principle 63), the fallbacks are metric-matched. Width is matched on Hebrew letters and the vertical metrics come from Heebo:
- `local("Segoe UI")`: size-adjust 94.9%, ascent 110.4%, descent 44.4%, line-gap 0%.
- `local("Arial")`: size-adjust 106.1%, ascent 98.7%, descent 39.7%, line-gap 0%.

### 3.2 Panel: system fonts, no web font, no font-size-adjust

**Stack.** `system-ui, "Segoe UI", "Noto Sans Hebrew", "Arial Hebrew", Tahoma, Arial, sans-serif`.

**Why there is no `font-size-adjust` (F04).** Rev 1 used `.5`, which rendered 15 px as about 13.75 px in Tahoma and 14.46 px in Arial. It works on Latin x-height, so it shrank exactly the fallbacks it was meant to help, and it cannot equalise Hebrew.

**Measured on this PC.** The top of ה, in em: Segoe UI 0.608, Tahoma 0.633, Arial 0.524, Calibri 0.516, David 0.527.
- So Arial's Hebrew reads about 14% smaller than Segoe UI's at the same size.
- The remedy is the stack order: Arial comes last, as principle 13 asks.
- Without the adjust, the rendered em is the declared size in every face.
- macOS and Android were not measured, because there is no device here.

| Size | Weight | Line height | Use |
|---|---|---|---|
| 18 px | 700 | 1.2 | panel title |
| 16 px | 700 / 600 / 400 | 1.45 | labels / buttons / tabs, options, list items |
| 15 px | 400 (700 when on) | 1.45 | descriptions, values, chips, hints, state words, disclaimer, attribution, toast, the H2 tag |

**No panel text under 15 px.**
- `_shoot.mjs` counted 883 panel text nodes in the specimen and found 0 under 15 px.
- `_sheet.mjs` checked the real panel in all 124 cases.
- The audit counted 7 sizes in today's panel, with 32 of 65 text nodes under 15 px.

## 4. Space, grid, layout, radius, borders, elevation, z-index, focus

**Space.** `--s-1`…`--s-12` = 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 72, 96 px. The panel uses the same numbers in px.

**Control heights.**
- Site: `--h-sm` 44 for header controls and the text button; `--h-md` 52 for buttons, fields, select, the copy button and phone menu rows.
- Panel: 44 for buttons, chips and footer actions; 48 for tabs, options and list rows; at least 64 for toggle rows.

**Inline links.** Links inside running text (body, lists, the limitation note, the law source line) are exempt from 44 px. WCAG 2.5.8 excludes targets in a sentence (F21). Standalone links (`.lnk`, nav, footer, panel info) are 44 px.

**The ruled grid.**
- **Frame.** It is `--frame` 1280 px, centred, with 1 px `--rule` lines on both inline sides.
- **Cells.** Each `.cells` block is a grid with `gap: 1px` over a `--rule` background. Every cell has a `--bg` (or `--surface`) background.
- **Three rules for authors:**
  1. Cells must stretch. Align inside the cell with flex.
  2. Consecutive `.cells` blocks get a top rule.
  3. **No orphan cell** (F17). In any two-column state, a last cell left alone spans the row, so no empty track shows the rule colour:
     - `.c-foot` at 760 and below: its fourth cell spans;
     - `.c-4` between 761 and 1100.
- **Column sets:**
  - `c-7-5`: hero, section headers, does / does-not;
  - `c-5-7`: law;
  - `c-4`: what the widget does;
  - `c-3`: steps, stats;
  - `c-foot`: 2/1/1/1.
- **Padding, restored from v2 (F06).**

  | Block | Desktop | 760 and below |
  |---|---|---|
  | Hero cells | 64 / 48 | 32 / 24 |
  | Section headers | 72 / 40 | 48 / 24 |
  | Does-not header | 72 / 48 | 48 / 40 |
  | Law cells | 72 (48 at 1100 and below) | 48 |
  | `--cell` | 40 | 20 |

**Breakpoints.**

| px | Changes |
|---|---|
| ≤ 1100 | `c-7-5`, `c-5-7` → 1 column; `c-4` → 2 |
| ≤ 960 | the nav and install link move into the phone menu |
| ≤ 760 | `c-4`, `c-3` → 1 column; footer 2 columns; no side rules; `--cell` 20; stage stacks (sample 380 px, panel below); lens 180 |
| ≤ 560 | the snippet stacks its copy button |
| ≤ 480 | the /setup/ result box stacks |
| ≤ 420 | pause becomes icon-only, with its label kept for assistive tech |

**At 320 px (measured, F25).** `_320.mjs` loads the specimen at 320 × 640:
- the page is 320 px wide, with no horizontal scroll;
- 0 site-component boxes run past the edge;
- H1 is 40 px;
- the header controls are 44 × 44 (pause), 74 × 44 and 71 × 44;
- the hero snippet spans 40 to 280.

The measurement found one real overflow, the /setup/ result box, which now stacks at 480 and below. `scroll-padding-block-start` is 64 + 16 px, so the sticky header never hides focus.

**Radius.** `--r-1` 4, `--r-2` 10 (every control), `--r-3` 16 (stage, launcher, demo launcher, menu sheet), `--r-4` 20 (panel card), `--r-pill`.

**Borders.**
- Hairlines are 1 px `--rule`, decorative.
- Control edges are 1 px `--edge`, at least 3:1.
- Chosen states are 2 px: switch track, chosen option, field error.
- The limitation rule is 3 px `--accent`.

**Elevation.**
- `--e-stage`: the hero stage.
- `--e-float`: menus.
- `--sk-shadow`: the panel. In light it is a ring plus 8/24 and 24/56; in dark, an 8% white ring plus 16/48 at 55% black.
- Everything else is flat.

**z-index.**
- Site: `--z-header` 30, `--z-menu` 31, `--z-skip` 100.
- Widget host: 2147483000 by default. Installers can set it with `data-z-index` / `mount({ zIndex })`, an integer from 0 to 2147483647 (principle 17; built in Phase 8).
- *Historical:* `--z-stage-lens` and `--z-stage-panel` were for the Phase 4 lens hero, removed on 2026-12-07.

**Focus (F19).**
- **Site.** A 3 px `--focus` ring at a 2 px offset. It is distinct from the turquoise controls because of its offset: the 2 px of page colour between the ring and the control, not its hue. Hue alone would not separate it for colour-blind visitors.
  - Ratios: 7.28:1 on bg, 6.81:1 on surface.
  - Inset (−4 px) where a parent clips. Offset 0 on fields, whose border also turns ink.
- **Panel.**
  - The same 3 px ring in `--sk-focus`.
  - Inset −3 px on tabs, list rows and toggle rows; toggle rows also get 10 px corners (F27).
- **Launcher.** A four-band ring (white 2, ink 3, white 3, ink 1), visible on any host.

## 5. Motion

**Tokens.**
- `--dur-1` 100 ms: colour, border, the switch knob.
- `--dur-2` 160 ms: the lens follow.
- `--dur-3` 240 ms: panel enter.
- `--ease-out` `cubic-bezier(0.2, 0, 0, 1)`; `--ease-in` `cubic-bezier(0.4, 0, 1, 1)`.
- `--move` is 1 or 0. Anything that moves multiplies its duration or distance by `--move`.

**The three stop paths.** On the site, all three set `--move: 0`:
1. `prefers-reduced-motion: reduce`;
2. the page pause, `html[data-motion="paused"]`;
3. the widget's stop-motion, `html[data-shakuf-motion="off"]`.

**How each path reaches the panel (F14).** The panel cannot see `<html>` attributes from inside its shadow root, so the widget carries them across.

| Path | How the panel hears it |
|---|---|
| OS reduced motion | its own `@media (prefers-reduced-motion: reduce)` on `.sk` |
| The widget's own stop-motion | the widget sets `.sk[data-motion=off]` in the same call that sets `html[data-shakuf-motion=off]` |
| The page pause | the widget's existing `<html>` MutationObserver (today it watches `lang`) also watches `data-motion`. While it equals `paused`, `.sk` gets `data-motion=off` |

So the page pause also stops the panel's 12 px rise on the Shakuf site and on any host that uses the same attribute (Q13). The result is only ever less motion.

**What may still run when stopped:**
- colour transitions of 100 ms;
- fades of 150 ms or less;
- the panel's enter, which drops to a 120 ms fade.

**The lens is stopped in JavaScript, not only by CSS (F14).** With `--move` at 0, the CSS transition alone would make the lens jump to the pointer. Instead, the pointer handler checks all three paths on every move: the media query, `html[data-motion=paused]` and `html[data-shakuf-motion=off]`. When any is set, the lens returns to its rest position over the heading and stays there.

**What never happens:**
- site content never starts at opacity 0;
- there is no `transition: all`, no animation of layout properties, no hover lift and no reveal on scroll.

## 6. Site components

There are 26 site components. All are in `site.css` and shown in `specimen.html`, with states forced by the generated `site-states.css`. Every inline offset is a logical property.

**1. Header.**
- Wordmark (44 tall, coloured ק leg), nav (`.nav a`: 44 tall, 15/500, `--fg-muted`; hover and current → `--fg`, current with a 2 px accent underline), the pause control, the ink install link and the menu button.
- 64 px tall, sticky, with a bottom rule.

**2. Phone menu (960 and below).** The menu button has `aria-expanded`, and the menu holds 52 px rows.
- Escape closes the menu and returns focus to the button.
- Focus leaving the menu (a `focusout` whose `relatedTarget` is outside the menu and its button) also closes it, without moving focus.
- Focus inside the open menu is never under the header (audit SA-04, SA-05).

**3. Pause control.**
- 44 tall, `--r-2`, a 1 px `--edge` border and a 12 px icon (v2's size).
- The label switches between "עצירת תנועה" and "התנועה עצורה".
- States:
  - hover: border goes to `--fg`;
  - pressed: ink fill;
  - focus: the ring.
- At 420 and below it is icon-only, 44 × 44. It is always outside the phone menu (SA-01).

**4. Buttons.** All 52 tall, padding 0 24, 17/700, with colour-only transitions.

| Button | Rest | Hover | Active | Disabled |
|---|---|---|---|---|
| Primary | `--accent`, white 5.01:1 | `--accent-text` fill, 6.12:1 | ink | `aria-disabled`: surface, muted text, rule border |
| Secondary | bg, `--edge` border 4.02:1 | border `--fg`, surface fill | `--rule` fill | as primary |

Also in this family:
- the text button: 44 tall, accent underline;
- `.lnk`: 44 tall, 700;
- the inline link: inherits colour, accent underline.

**One CTA label everywhere:** "למדריך ההתקנה".

**5. Snippet and copy.**
- `.snip`: `--surface`, a 1 px `--edge` border. The code is LTR at 15 px, with tags in `--accent-text` (5.72:1) and attributes in `--fg-muted` (6.78:1).
- **Copy button.** 100 × 52, which is v2's width at the scale height.
  - Hover: `--accent-soft`.
  - Focus: an inset ring.
  - Done: an SVG ✓ in `--accent-text` plus "הועתק", announced.
  - It stacks at 560 and below.
- A copy button never copies sample values (principle 35).

**6. Snippet label.** `.snip-l`: 15/600 muted, 8 px above the snippet, tied to it with `aria-labelledby`. Its `</body>` is LTR code.

**7. Code block.** `pre.code`: surface, rule border, LTR, horizontal scroll, `tabindex=0`, `aria-label`.

**8. Hero ticked facts.** `.facts`: an inline list, 15/600, with gaps of 8 × 20 and a 16 px SVG tick in `--accent-text` per item. The ticks are `aria-hidden`; the words carry the meaning.

**9. Hero side column and button row.** `.side` is a flex column aligned to the cell end, with a 20 px gap (16 at 760 and below): facts, then the snippet label and snippet, then `.ctas`. `.ctas` is a wrapping row with a 12 px gap: primary "למדריך ההתקנה" and secondary "האם תוסף מספיק לפי החוק?".

**10. Ruled section header.** `.sec-h`:
- the label (number in `--accent-text` 15/700, then the name 15/600 muted);
- the H2 at `--t-5`;
- a side cell with a muted sentence, bottom-aligned with flex.

**11. Does-not statement header.** `.not-h`: the label, then the H2 at `--t-6`/800 (max 13em), then a sub-line at `--t-4`/300 (max 30em). Padding is in the §4 table.

**12. Cells.** Padded `--cell`, on bg or `.is-surface`. Each holds an H3 and a `.plain` muted list.

**13. Lists with marks.** `.marks` has a 20 px mark column. `.is-yes` uses an SVG ✓ in `--accent-text`, `.is-no` an SVG ✕ in `--fg`, and `.is-lead` sets items at 20/500.

**14. Limitation block.** `.limit`: the mono mark, a 3 px `--accent` rule, 17 px text with the first clause bold, max 36em. It sits under the lead and before every snippet (principle 2). In forced colours its rule becomes `CanvasText`.

**15. Law block.** `.c-5-7.law`:
- "לא." at `--t-7` in `--accent-text`, `aria-hidden`, with "לא." visually hidden in the H2;
- `.intro` at 20 px, 24 px above the fact table;
- the fact table `.ftab`, with a 1 px ink top and 12 px rows;
- `.src` with a 44 px link and "אין כאן ייעוץ משפטי";
- **the standard line** `.std`, 16 px below: "בנוסף: התקן הישראלי, SI 5568-1:2023, מפנה ל־WCAG 2.0", with the standard names LTR-isolated.

Facts are sourced and dated, and there are no compliance claims.

**16. Steps.** `ol.cells.c-3.steps`: a 40 px counter circle (2 px `--fg`), H3, muted text.

**17. Stats.** `.fig` at `--t-5`/900, tabular figures, LTR-isolated. Q14 covers the install-count placeholder.

**18. Install band.** `.inst-end` sits after the steps, on `--surface` with a rule above and padding 24 × `--cell`. It is a wrapping row with gaps of 16 × 24: the snippet (flex 1 1 520px), then the primary button.

**19. Open-source row.** `.oss-foot` sits after the stats, with a rule above and padding 24 × `--cell`. It is a wrapping row with gaps of 8 × 24, 15 px muted: "לקוד המקור ב־GitHub" (`.lnk`), then the line saying who maintains it.

**20. Footer.** `c-foot`: the wordmark and the about line, then three link columns. Links are 44 tall and muted; on hover → `--fg` with an accent underline. `/en/` is `lang="en"`. The no-orphan rule applies.

**21. Text field.**
- Label 15/700, hint 15 muted (`aria-describedby`), input 52 tall.
- Hover: border `--fg`. Focus: offset-0 ring plus an ink border.
- Error: `aria-invalid`, a 2 px ink border, then an SVG ✕ and a sentence saying what happened and what to do.
- Disabled: surface fill. URL, phone and email fields are `dir="ltr"`.

**22. Select.** A native select, 52 tall, inside `.select-wrap`. The chevron is a CSS-drawn 8 px corner in `--fg` at the inline end, with no hard-coded colour (F20). States as for the field.

**23. Toggle.**
- `role="switch"`, a 52 px row: the label, **the state word "כבוי" or "פועל"** (15 px; 700 when on), then the 44 × 26 switch.
- Off: 2 px `--edge` track. On: `--accent` track and a white knob.
- **Forced colours (F08).** The switch opts out of forced-colour adjustment:
  - off: `Canvas` track, `CanvasText` border and knob;
  - on: `Highlight` track, `HighlightText` knob;
  - hover: `Highlight` border.
  - The state word carries the state regardless.

**24. Accent picker.**
- Six preset swatches, 44 × 44, with `aria-pressed`, a tick and a 2 + 2 px ring when chosen. In forced colours the ring becomes a 3 px `Highlight` outline (F08).
- A native colour input and a hex field.
- The live result box: light and dark columns, each showing the swatches (input, chevron, accent, link), the sentence from §2.4 and three ratios. It is `aria-live=polite` and runs `accent.js`.

**25. Hero stage and lens.**
- **Caption row** on `--surface`.
- **The stage.** 780 tall on the homepage (560 in the specimen), `--r-3`, `--e-stage`, `--bg` background, holding a real-size sample site.
- **The docked panel.** Real `panel.css` at `--z-stage-panel`, 92 px from the bottom: 12 px clear of the demo launcher, as on a real site.
- **The lens.**
  - 280 px, or 180 px at 760 and below (F07, v2's values).
  - A 2 px accent ring and an 8 px `--accent-glow` halo at 30%.
  - Inside is a copy of the sample site at 1.6× in the demo high-contrast colours. It is `aria-hidden` and `inert`.
  - **Its JavaScript is v2's, ported:**
    1. Copy the sample site into the lens.
    2. `place(cx, cy)` writes `--lx`, `--ly`, `--cx`, `--cy` and `--sw` on the stage.
    3. `rest()` centres the lens near the sample heading, re-run on resize and when fonts load.
    4. `pointermove` over the stage (not over the panel) places it.
    5. `pointerleave` rests it.
    6. The three stop paths keep it at rest (§5).
  - The ink tag below it follows with the same transform.
- **At 760 and below.** The sample stacks at 380 px with the panel below it, and the demo launcher is hidden.

**26. Demo launcher.** `.launch-demo`: a 56 px rounded tile in `--accent` with the 30 px figure, at the stage's bottom inline-end, 20 px in. Its ring is `--bg` then `--fg`, matching the real launcher. It is `aria-hidden`, because it is a picture of the launcher, not a control.

## 7. Panel components

There are 13 panel components. The proposal is `panel.css`. The specimen shows every part in real shadow roots: 4 accents × light and dark, every state, accent strips, and launchers on five hosts. The **real** behaviour is shown in the viewport frames: `viewport.html` loads `panel-tokens.css` and `panel.css` with no overrides, at an exact viewport size (F09).

**What the widget writes on `.sk` (F16).** The widget sets these, and nothing else sets them:
- `dir` and `lang`, from the resolved widget language, updated by the existing `relanguage()` alongside the host's `dir`;
- `data-pos` and `--sk-off` (placement);
- `data-theme` (only light or dark);
- `data-motion=off`;
- `data-fit=pin`;
- the 10 accent vars.

Logical placements and the switch's knob direction resolve against `.sk[dir]`. `all: initial` does not reset `direction`, so the attribute holds.

**1. Placement: today's model, unchanged (F02).**
- The same 8 `data-position` values: bottom-right (the default, physical), bottom-left, top-right, top-left, bottom-start, bottom-end, top-start, top-end.
- The same offset, 0–200 px (default 20), and the same 12 px gap above or below the 56 px launcher.
- The one implementation change: instead of writing inline insets, the widget writes `data-pos` and `--sk-off` on `.sk`, and `panel.css` has one rule per edge for the launcher, the card and the toast. The phone and short-screen rules need this, because a stylesheet cannot override inline insets without `!important`.
- `_sheet.mjs` checked all 8 values × offsets 0, 20 and 200 at 1280×720, 390×844 and 844×390: 72 cases. In every one the card is on screen, the launcher is never under it, and every control is reachable.

**2. Launcher.**
- 56 × 56, radius 16 (a tile, not today's disc; Q4), in the installer's colour with a 30 px figure and the two-tone ring.
- Hover: a deeper shadow.
- Focus: four bands.
- **Open:** `aria-expanded=true`, and the name becomes "סגירת תפריט נגישות". **The figure does not change**, exactly as today (`widget.ts` changes only the ARIA). Rev 1 wrongly showed an ✕.
- Hidden for the session: `hidden` (§7.13).
- **On phones**, while the sheet is open it is `visibility:hidden`, and the sheet's "סגירה" takes over (Q13).
- Forced colours: a 2 px `ButtonText` border and a `Highlight` focus outline.
- Tested on white, #111, #777, #FFE45C and a busy stripe.

**3. Panel shell: three layouts, chosen by size, never clipped (F01).**

| Layout | When | Shape | What scrolls |
|---|---|---|---|
| Pinned card | `data-fit=pin`: wider than 480 and the card can be ≥ 580 px tall (`min(720, innerHeight − 2·offset − 68) ≥ 580`; 1280×720 at offset 20 qualifies) | 380 px card beside the launcher, at most `min(720px, 100vh − 2·offset − 68px)` | the body, at least 160 px. If an open chip list still pushes past the cap, the whole card scrolls |
| Scrolling card (the default; no JavaScript needed) | everything else wider than 480: 1280×621, any 200 px offset, 200% zoom | the same card | **the whole card**. Header (64) and tabs (60) stay stuck (except on a phone sheet under 400 px tall, see Short screens), and `scroll-padding-block: 124px` keeps a focused control clear of them |
| Bottom sheet | 480 wide or less, at any position value | full width, top radius 20, at most `max(min(70dvh, 100dvh − 250px), min(100dvh − 16px, 300px))` (vh fallback first) | the whole card, as above |
| Short and wide | 560 tall or less and wider than 480: 640×360, 844×390, 568×320, 1280×720 at 200% | a full-height card (12 px top and bottom) beside the launcher, inline offset `offset + 68`, never over it | the whole card |

- The widget recomputes `data-fit` on resize, with one passive listener.
- **Measured.** `_sheet.mjs` ran 124 cases: 10 viewports × 5 variants, the 72 placements, and 2 closed-panel cases. The 10 viewports are 390×844, 360×640, 320×568, 640×360, 844×390, 568×320, 1280×720, 1280×621, 1440×900 and 1920×1080. The 5 variants are text, 8 changes with the chips open, nav, info, and dark.
  - Result: **0 problems.** Every button, link and the disclaimer scroll fully into view, uncovered.
  - Phones keep at least 250 px of page; the 390×844 sheet keeps 253.
  - **Short screens (amended 2026-12-07, Phase 8, widget B1 / site B3).** Below about 550 px of height (400% zoom gives 320×256, 360×225, 342×192, 480×270 or 320×180), "leave 250 px of page" would shrink the sheet to 0–20 px and make every setting unreachable. There the floor wins: the sheet is `min(100dvh − 16px, 300px)` tall, so the menu is always reachable and scrolls inside itself. **Trade-off:** on those screens little or no page shows behind the sheet while it is open. The page comes back when the sheet closes (סגירה, Escape, or focus moving to the page). Below 400 px of height the header and tabs also stop sticking and scroll with the card (`scroll-padding-block: 8px`), so a row is never hidden under 124 px of sticky head.
  - **Focus leaving the sheet.** Any page element taking focus closes the sheet, including focus that wraps through the browser's UI (Phase 8, site B2).
  - The pinned body is 172 px at 1280×720 and 280 at 1440×900, never under 160.
  - The minimum font is 15 px.
- **The disclaimer is never pinned at the cost of reach.** In the pinned card it is in the pinned footer. In the other three layouts it is at the end of the scroll, always present (H2) and always reachable. Rev 1's "about 45 px" was wrong: the footer is 165–186 px.
- **Enter.** `calc(120ms + 120ms × --move)`, opacity plus a 12 px × `--move` rise.
- **Non-modal.** There is no `aria-modal` and no trap. The card is `role="region"`, labelled by its title.
- **Focus on open:** the panel title (`h2`, `tabindex=-1`), so a screen reader hears "תפריט נגישות, אזור". The next Tab reaches "סגירה".
- **Escape:** closes an open navigation list first, then the panel. Focus returns to the launcher (Q13).

**4. Header.** It is 64 px: the 22 px mark, the title (18/700) and "סגירה" as a 44 px text button with ✕ and the word. Hover: soft fill.

**5. Your layer ("השכבה שלך").**
- A soft box: the H3, then the count ("אין שינויים", "שינוי אחד" or "4 שינויים"), then the chips.
- **Chip order** is feature order (the tab order, then the order within the tab), never by time, so chips do not jump while someone works.
- **Labels.**
  - Visible: "גודל טקסט · **גדול**" for steppers and choices, the name alone for toggles.
  - Accessible name: "הסרה: גודל טקסט, גדול".
  - Each chip resets only its own setting.
- **One row plus "+n".** Collapsed, the box shows the first two chips and a third chip button, "עוד 2", with `aria-expanded`. Open, it shows all chips and "פחות". With 8 or more chips in the pinned card, the open list scrolls at three rows (148 px).
- After a chip removes the last change, focus moves to the count text (`tabindex=-1`) rather than being lost.

**6. Tabs.** טקסט · צבע · תנועה · ניווט · באתר, the existing `chip*` strings, each 48 tall.
- **Selected:** `--sk-fg` 700 plus a 3 px `--sk-accent` border (`Highlight` in forced colours).
- **Keyboard (the ARIA tabs pattern, automatic activation):**
  - one tab stop, the selected tab (roving `tabindex`);
  - the arrow keys move and select, with ← as next in RTL and → as next in LTR;
  - Home and End go to the first and last tab;
  - Tab leaves the tab list into the panel's content.
- **ARIA:** `role=tablist` labelled "קבוצות הגדרות"; each tab has `aria-controls` pointing at the one `tabpanel`, which is `aria-labelledby` the selected tab.
- **Remembered tab:** the last selected tab is kept in memory for the life of the page, not stored. The first open shows טקסט.
- **No count badges** (rev 1 finding, still true).

**7. Stepper.** All today's steppers keep their kind: text size, line height, letter spacing, word spacing and saturation. Rev 1 had dropped letter and word spacing from the text view and turned saturation into a choice; both are restored.
- Anatomy: the label (16/700), the value (15 muted: "גדול · 2 מתוך 4"), a segmented meter (6 px, on = `--sk-accent`), then "− הקטנה" and "+ הגדלה" (44 tall).
- At a limit: `aria-disabled`, kept in the tab order.
- Forced colours: segments get a `CanvasText` border, and lit segments become `Highlight`.

**8. Toggle and switch.**
- A row button with `aria-pressed`, at least 64 tall: the label (16/700), a description (15 muted), the state word "כבוי" or "פועל", and a 44 × 26 switch with a 2 px border.
- The knob moves 18 px over `100ms × --move`.
- The focus ring is inset −3 px with 10 px corners.
- Forced colours: `Canvas`/`CanvasText` when off, `Highlight`/`HighlightText` when on.

**9. Segmented choice (contrast only).** A 2-column grid of 48 px options. Chosen: a 2 px `--sk-accent` border, `--sk-accent-soft` fill, a tick and 700 weight.

**10. Navigation lists.**
- A hint, then three disclosure rows (48 tall, `aria-expanded`): headings, landmarks, links.
- The chevron points forward when closed and down when open, in both directions.
- An open list is at most 240 px tall. Its rows are 48 tall with a 15 px mono tag.
- **Choosing a row closes the panel, moves focus to that element and announces "מעבר אל …"**, exactly as today (`panel.ts` calls `close()` then `jumpTo()`).

**11. Site info and missing config.**
- 44 px `--sk-accent-text` links, with phone and email LTR-isolated.
- The missing-config notice is a soft box with a 3 px `--sk-edge` start rule.

**12. Footer.**
1. **Actions row:**
   - "איפוס כל ההגדרות", which is `aria-disabled` when nothing is on (Q13);
   - "הסתרת הכפתור".
2. **After a reset:** "✓ כל ההגדרות אופסו." (the tick in `--sk-accent-text`) plus "ביטול האיפוס".
   - **Undo scope:** it restores the whole pre-reset state, every setting and level.
   - **Duration:** it stays until the next change to any setting, even across closing and reopening the panel, but not across a page load (principle 18).
3. The disclaimer (15 px).
4. The attribution (15 px, 44 px links).

**13. Toast (hide for the session).**
- After "הסתרת הכפתור", a card appears where the launcher was: "הכפתור הוסתר עד סוף הביקור." plus "ביטול".
- **It is not a live region (F03).** Its words go through the existing light-DOM announcer (`announcer.ts` keeps the region outside the shadow root on purpose, because live regions in shadow DOM are missed). Rev 1's in-shadow `role=status` regions are removed.
- **Closing:**
  - It has no timer. "ביטול" brings the launcher back and announces "הכפתור מוצג שוב."
  - Escape closes it.
  - So does a **pointerdown outside the toast**: anywhere on the page outside the widget host.
  - So does **focus moving to the page** (a `focusin` outside the widget host). The button stays hidden. *Amended 2026-12-07 (Phase 8, widget B2):* this used to say "focus moving away does not close it", which let the toast sit over the focused page element and broke H7 and WCAG 2.4.11.
- **Storage and precedence (F13):**
  - The key is `sessionStorage['shakuf:hidden:v1'] = '1'`, next to today's `localStorage['shakuf:prefs:v1']`.
  - It clears when the tab's session ends, or on "ביטול".
  - **The host wins.** `data-hidden`, `hide()` and `show()` keep today's meaning, and the host's last call decides. The visitor's session hide is applied at mount after `data-hidden`, and a later host `show()` clears the key. See Q10.

**Live announcements.** These use today's light-DOM region (`announce()`), as one message per change. They wait for 250 ms of quiet (new; Q13). Example: "גודל טקסט: גדול, 2 מתוך 4".

**Forced colours.** `_shoot.mjs --forced` uses Chrome's forced-colors emulation, which **does** repaint author colours (rev 1 said otherwise; F08). The reviewer's probe, re-run after the fixes, reads:
- site toggles: off is a `Canvas` track with a white knob; on is a `Highlight` (#1AEBFF) track with a black knob;
- the chosen swatch keeps its ring;
- the panel switch, when on, is `Highlight`.

A check with a real Windows contrast theme still belongs in Phase 6.

**Contrast in the shots.** `_shoot.mjs` measured every text run over its real pixels: 1,161 runs at 1440 and 1,153 at 390. There are **0 failures** (the lowest is 4.55:1, the turquoise links in the light panel), and 0 targets under 44 px.

## 8. Naming and isolation

**Site.** Unprefixed custom properties on `:root`:
- primitives;
- the 14 roles;
- the demo-only group;
- scales: `--t-*`, `--lh-*`, `--w-*`, `--s-*`, `--r-*`, `--e-*`, `--z-*`, `--dur-*`, `--ease-*`, `--move`, `--h-sm/md`, `--cell`, `--frame`.

Components read roles only.

**Panel.** `--sk-*`, declared only on `.sk`, the one inner wrapper in the shadow root:
- the 11 roles;
- the accent vars `--sk-al`…`--sk-fd`;
- `--sk-launch`, `--sk-launch-fg`, `--sk-shadow`, `--sk-move`;
- the placement vars `--sk-off`, `--sk-pb`, `--sk-pi`.

The prefix is not `--shakuf-*`, because `host-styles.ts` already uses that prefix on `<html>`. Panel classes are `sk-*`.

**How the panel resists host CSS** (audit problem 1):
1. `:host { all: initial }` stays as today, and so does `pinHostStacking`.
2. `.sk { all: initial }`, then the panel's own font, colour and **`color-scheme: light`**.
   - Rev 1 declared `color-scheme` in the tokens file, which loads first, so the reset wiped it (F18).
   - The dark blocks (`.sk:not([data-theme=light])` inside the media query, and `.sk[data-theme=dark]`) outrank `.sk`, so dark still applies.
3. Every `--sk-*` the panel reads is declared on `.sk` itself, which beats anything inherited from the host.
4. The theme lives on `.sk`, so the host's `color-scheme`, even `dark only`, cannot leak in. `light-dark()` and `color-mix()` are not used.
5. px everywhere.
6. Resets use `:where()`, at zero specificity.

**The hostile-host test (F24).** The specimen's "מבחן אתר עוין" puts the following on the panel's host element:
- `visibility:hidden!important` (it tries to hide the host box);
- `color:#f0f!important`, `font:10px serif!important`, `letter-spacing:3px!important`;
- `--sk-fg:#f0f; --sk-bg:#000; --sk-al:#f00`, plus `*{--sk-accent:#f00;text-transform:uppercase}`;
- `color-scheme: dark only`.

It no longer forces a theme: the panel follows the OS.

The result: the panel renders exactly as the default, and `visibility` is defeated, because `.sk{all:initial}` makes it visible again. **What CSS cannot defeat** is `display:none` or `opacity:0` on the host element itself. A Phase 6 fix is cheap: `pinHostStacking` also writes `display:block`, `opacity:1` and `visibility:visible` with `setProperty(…, 'important')`. Inline `!important` beats any host stylesheet. See Q15.

**Test to add in Phase 6.** Mount the widget in that host and assert the computed `--sk-*` values and text colours.

## 9. Size budget (target: about 20 KB gzip, one file)

Measured by `_measure.mjs` (lightningcss minify, zlib gzip level 9). "Marginal" means gz(bundle + code) − gz(bundle): what a piece of code actually adds inside the bundle.

<!-- gen:5 -->
| Item | Bytes gzip |
|---|---|
| Today's bundle `dist/shakuf.js` | 16,617 (16.23 KB) |
| Today's panel CSS alone, minified | 2,011 |
| Today's bundle with its panel CSS minified (it ships the CSS with whitespace) | 16,413 |
| Proposed `panel-tokens.css` + `panel.css`, minified | 3,121 (tokens alone 408) |
| `accent.js` as written (includes specimen-only helpers) | 1,713 |
| **A. Projected:** today's bundle, CSS swapped, plus `accent.js` | **19,254** (18.80 KB) |
| B. Removed: `focus-trap.ts` (non-modal) + `color.ts` (replaced), marginal | −801 |
| C. New and changed strings, 22 × he + en, marginal | +663 |
| D. 8 new behaviours, not written yet: low (½ smallest yardstick each) / mid (median) / high (largest) | +528 / +2,856 / +7,280 |
| Yardsticks: marginal gzip of today's modules | announcer.ts 357, storage.ts 311, reading-guide.ts 450, phone.ts 132, outline.ts 910 |
| **Range A − B + C + D** | **19,644 / 21,972 / 27,197** (19.18 KB / 21.46 KB / 26.56 KB) |
<!-- /gen:5 -->

**Does 20 KB hold? Probably not.**
- The proposal before any new behaviour (A − B + C) is already about 18.6 KB.
- Even the low case leaves only about 0.8 KB under 20 KB.
- The mid estimate, in which each of the 8 behaviours costs as much as the median of today's small modules, lands at about 21.5 KB.

The 8 behaviours are focus-cover, placement plus fit, the dir/lang and motion bridge, the theme option, hide-for-session, the tab keyboard model, chips with "+n" and undo, and the toast.

**Recommendation: a size spike before Phase 6.** Write the two largest behaviours (focus-cover and chips/undo) for real, then measure. Savings available:
- the specimen-only helpers in `accent.js` (`vars`, `launcher`, the export object);
- the landscape rule;
- shorter class names in the shadow CSS;
- minifying today's CSS string (204 B).

If the spike lands above 20 KB, Q16 asks whether the limit or the feature list moves.

## 10. What changed from v2-light (normalised)

**Colour.**
- Removed: `light-dark()`, the yellows (`--tint-y`, `--plane-2`), `--raised` and the dark values.
- Merged: `--tint-t` into `--accent-soft`; `--plane-1` into `--accent-glow`.
- Renamed: `--border` → `--rule`, `--border-strong` → `--edge`.
- Panel dark uses combo-t's values.
- **The leaf-green done tick is removed** (F05).

**Type.**
- Code 14 → 15 px.
- Body line height 1.65 → 1.6; H1 1.04 → 1.05.
- Panel badge 13 px removed; panel H2 tag 12 → 15 px.
- Panel "השכבה שלך" 15 → 16 px (the panel label size).
- The phone lead is **kept at v2's 22 px / 400** (rev 1 had made it fluid at 300; reverted).

**Spacing.**
- Snapped to the scale: 6 → 8, 10 → 8 or 12, 14 → 12 or 16, 18 → 16 or 20, 28 → 24, 56 → 48.
- Header controls: padding 14 → 16 (scale); border `--border` → `--edge`, because a control edge needs 3:1 and #DFE8E9 is 1.25:1.
- Panel header padding 12/8 × 20/12 (v2: 14 × 20).
- **v2's phone paddings for the hero, section headers, the does-not header and the law are restored** (§4).

**Radius.** Header controls 8 → 10; stage 14 → 16; layer box 14 → 10; lens tag 8 → 10.

**Sizes (F06).**

| Item | v2 | Now | Why |
|---|---|---|---|
| Copy button | 100 wide, 48 stacked | 100 wide (rev 1's 104 reverted), 52 tall | `--h-md` |
| Pause icon | 12 px | 12 px (rev 1's 14 reverted) | |
| Phone stage | 380 px | 380 (rev 1's 340 reverted) | |
| Lens | 280 and 180 | 280 and 180 (rev 1's 240 and 160 reverted) | F07 |
| Lens motion | 180 ms | 160 ms | `--dur-2` |
| Switch | border 1.5, knob 17 | border 2, knob 16 | whole pixels; the 2 px border survives forced colours |
| Switch knob | 120 ms | 100 ms | `--dur-1` |
| Panel body min height | 352 | 160 (pinned card) | no fixed minimum otherwise; F01 |

**Behaviour and state.**
- Primary hover: v2 darkened the fill; now it uses the `--accent-text` fill, 6.12:1 against white.
- Secondary: hover adds a `--fg` border; a new pressed state uses a `--rule` fill.
- Panel chosen option: from a border only to a border plus `--sk-accent-soft` tint plus a tick.
- Panel list-row hover: soft fill with `--sk-accent-text` text.
- The launcher ring changes from v2's single white ring to two-tone (white plus ink).

**Grid.** `nth-child` borders are replaced by the 1 px-gap ruling, plus the no-orphan rule.

**Names.**
- `.btn-ghost` → `.btn-secondary`, after its role.
- `html.motion-paused` → `html[data-motion=paused]`, an attribute the widget can observe.

**Panel structure.**
- Chips wrap, then collapse to one row plus "+n".
- The meter is segmented.
- The tab bar uses a border instead of an inset shadow.
- Tab badges are removed.
- Close is labelled.
- The shadow is 2 layers plus a ring.
- Added: the disclaimer, attribution, site info, the missing-config notice, hide-for-session and the toast.

## 11. Open questions for Yuval

**Q1. Blue focus ring on a one-colour site.**
- #2A4FB5, 7.28:1, used only for keyboard focus.
- **Recommendation:** keep it as a functional exemption.
- **Alternative:** an ink ring.

**Q2. Errors without red.** A 2 px ink border, an SVG ✕ and words.
- **Recommendation:** yes.

**Q3. The default accent changes from #0B5FFF to #007C80.** Installs with no `data-accent` change colour.
- **Recommendation:** yes, with a changelog line and a note that `data-accent="#0B5FFF"` keeps the old look.

**Q4. The launcher.** The installer's exact colour plus the two-tone ring (≥ 4.13:1 on any host), and the shape changes from a disc to a 16 px-radius tile.
- **Recommendation:** yes to both.

**Q5. Focus covered by the non-modal card** (WCAG 2.4.11; S1 #8). When focus lands on a page element under the card:
1. Scroll the element's nearest scrolling ancestor, or the page, by the overlap, but only if that container can scroll that far and the element is not inside a fixed or sticky ancestor (a host sticky header).
2. **Otherwise flip the card to the opposite inline side** while that element has focus. This covers the reviewer's case of the last 3 footer links at 1280×720 and 1440×900, where the page cannot scroll further.
3. If it is still covered (viewport narrower than about 2 × 400 px), collapse the card to its 64 px header until focus returns to it.
4. Phone: focus leaving the sheet closes it, and the launcher returns.

**Recommendation:** build this, and let the NVDA test (H12) check all four branches.

**Q6. Short screens get the full-height side card.** This covers landscape phones and 200% zoom.
- **Recommendation:** yes. It is what keeps the disclaimer and reset reachable (F01).

**Q7. Tabs plus layer chips replace today's chips that jump to groups.** Group headings such as "צבע וניגודיות" and "תנועה ומיקוד" become the short tab names; every feature stays.
- **Recommendation:** build it, and let the Hebrew NVDA test decide between tabs and one list.

**Q8. Announcement and string changes.**
- **Announcements.** Today they read "גודל טקסט — גדול". Proposed: "גודל טקסט: גדול, 2 מתוך 4". That drops the em dash and **adds the position ", 2 מתוך 4"**, which is new.
- **`infoMissing`.** Its first sentence becomes impersonal: "פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה." The second sentence, "הדין הישראלי מחייב…", stays exactly as in `he.ts` (F23).
- **`resetDone` gains a full stop.**

**Recommendation:** adopt them, and check by ear.

**Q9. The disclaimer is always present at 15 px.** It is pinned in the pinned card and at the end of the scroll otherwise. The footer is 165–186 px, not 45 as rev 1 said.
- **Recommendation:** yes (H2).

**Q10. Hide for the session.**
- The key is `sessionStorage 'shakuf:hidden:v1'`.
- The host's `data-hidden`, `hide()` and `show()` keep their meaning and the host's last call wins.
- The key clears when the session ends or on "ביטול".
- Risk: after the toast is dismissed, the launcher stays hidden until the tab closes. Reloading does not bring it back.
- **Recommendation:** ship it with that limit stated in the toast's words ("עד סוף הביקור").

**Q11. The panel stays in px.**
- **Recommendation:** yes.

**Q12. Drop JetBrains Mono on the site.** This saves 31 KB.
- **Recommendation:** yes.

**Q13. Smaller behaviour changes.** Each is new against today's widget:
1. Reset with undo.
2. Chips remove one change each.
3. The launcher is hidden while the phone sheet is open.
4. Announcements wait for 250 ms of quiet.
5. Escape closes an open list before the panel.
6. The toast closes on a press outside it.
7. A new `data-theme` option (light, dark or auto; invalid means auto plus a warning).
8. Reset is disabled when nothing is on.
9. The page's `html[data-motion=paused]` also stops the panel's movement.
10. Focus goes to the panel title on open. Today the trap focuses the panel container itself, so the spoken result is similar, but the target changes.

**Recommendation:** adopt all ten, inside the NVDA test.

**New strings (Hebrew / English).** None of these exist in `he.ts` or `en.ts` today. The tab names, "סגירה", "הקטנה", "הגדלה", "פועל" and "כבוי" are reused.

| he | en |
|---|---|
| השכבה שלך | Your layer |
| אין שינויים / שינוי אחד / {n} שינויים | No changes / 1 change / {n} changes |
| כל שינוי שנבחר יופיע כאן, ואפשר להסיר אותו בלחיצה. | Each change chosen appears here and can be removed with one press. |
| הסרה: {name}, {value} | Remove: {name}, {value} |
| עוד {n} / פחות | {n} more / Fewer |
| קבוצות הגדרות | Setting groups |
| − הקטנה / + הגדלה (prefixes on existing strings) | − Smaller / + Larger |
| {value} · {i} מתוך {n} | {value} · {i} of {n} |
| הסתרת הכפתור | Hide the button |
| הכפתור הוסתר עד סוף הביקור. / ביטול | The button is hidden until the end of this visit. / Undo |
| הכפתור מוצג שוב. | The button is shown again. |
| ביטול האיפוס / האיפוס בוטל. | Undo reset / Reset undone. |
| פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה. | No accessibility statement or coordinator details are set on this site. |

**Q14. The "—" placeholder in the install-count stat.** An em dash on a Hebrew page.
- **Recommendation:** leave the stat out until a public source exists (H14).

**Q15. Make the host box unhideable by host CSS.** `pinHostStacking` would also write `display:block`, `opacity:1` and `visibility:visible` as inline `!important`.
- **Recommendation:** yes. Hosts that want it hidden have `data-hidden` and `hide()`.

**Q16. The size budget.** The mid estimate is about 21.5 KB.
- **Recommendation:** run the size spike first. If it is still over, raise the target to 22 KB rather than drop reset-undo or focus-cover.
