# Test status

**Current (2026-12-07, after the Phase 8 fixes):** `npm test` runs **13 files, 405 tests, all pass**; `npm run typecheck` passes; `npm run size` is **21.26 KB gzip** (18.77 KB brotli, 97% of the 22 KB budget, 0.74 KB headroom). `npm run build:site` passes with the copy lint at 0 errors. Details at the end of this file. The sections below are kept as history.

## Before any redesign change

Recorded 2026-12-06 on `redesign/phase-1` = `main` at `6e8453e`, Node v24.13.1, Windows 11.

## Automated

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Pass, no errors |
| Widget build | `npm run build` | Pass. `shakuf.js` 55.33 KB raw, `index.js` 92.24 KB, `index.d.ts` 14.23 KB |
| Unit + DOM tests | `npm test` (Vitest 5.1.1, jsdom) | **4 files, 96 tests, all pass** (2.0 s) |
| Size budget | `npm run size` | 16.23 KB gzip, 14.32 KB brotli, 95% of 17 KB, **0.77 KB headroom** |

Test files and what they cover:

| File | Suites |
|---|---|
| `node-import.test.ts` | npm entry imports outside a browser (SSR guard) |
| `pure.test.ts` | `telHref`, `sanitizePrefs`, `parseLang`, `foregroundFor`/`contrastRatio`, `safeSelector` |
| `round2.test.ts` | `normalizeConfig` (data-* and mount()), storage probe, TextScaler after a width change |
| `widget.test.ts` | Reversible in one click, mount, language, focus, panel rendering (incl. every icon has a sizing rule), persistence |

## Not automated (manual, from the last recorded runs)

From the 2026-12-04 wrap-up, not re-run today:

- axe-core 4.13.0: 0 violations on all 8 pages at 1024 and 375 px, no horizontal scroll.
- Panel closes three ways (X, launcher, Escape); focus returns; reset leaves no attributes, inline sizes or storage.
- Keyboard walk of every page done 2026-12-04.
- Known failure accepted at the time: during the ~0.5 s white-to-black crossfades of the homepage drawing, its text dips below 4.5:1 (lowest measured 2.49:1). At rest every step passes. *The drawing was removed in Phase 6 (scripted demo, 2026-12-07), so this no longer applies.*

## Gaps that matter for the redesign

- **No end-to-end or visual regression tests.** jsdom computes no layout, so nothing automated catches a panel that clips, an icon that renders at 184 px (that bug shipped in 0.4.0), or a broken breakpoint.
- **The site has no tests at all.** No link check, no HTML validation, no axe run in CI.
- **No CI.** Tests run only when someone runs them locally. (No `.github/workflows/` in the repo.)
- Not tested by a real Hebrew screen-reader user (board card, critical).
- Never installed on a third-party site by an outside installer (board card, high).
- No performance baseline recorded for the site (Core Web Vitals, bytes per page). To be measured in Phase 3.

The "before" screenshots are in [baseline/](baseline/INDEX.md).

## Characterisation tests (added 2026-12-07, before the Phase 6 rebuild)

Pin today's widget (0.4.2) exactly, so the rebuild can show what it kept and what it changed on purpose. `npm test`: **7 files, 281 tests, all pass** (96 before, 185 added). `npm run typecheck` passes. Nothing in `src/` changed.

| File | Covers |
|---|---|
| `test/characterisation.test.ts` (35) | Every panel control clicked: host attribute or inline style, stored prefs, `aria-pressed`/stepper/choice state, reset clears it; every announcement verbatim in Hebrew and English; announcement timing; reset button; a feature that throws (rollback, log, `featureFailed`) |
| `test/characterisation-panel.test.ts` (93) | Launcher: 8 positions × RTL/LTR, offsets 0/20/200, panel placement, labels, `aria-expanded`; open/close by click, X, Escape, API; focus on open and on return; chips; navigation lists (counts, labels, indent, landmarks, visibility filter, empty state, jump focus, temporary `tabindex`, announcement, instant scroll); site-info rows and missing-details notice; disclaimer and attribution; reload restores prefs; garbage in storage; `initialPrefs`; the `mount()` API, `hide`/`show`, `mount` target; language and `dir`; shadow root vs light DOM, live region, host-div inline styles |
| `test/characterisation-entry.test.ts` (57) | `auto.ts` loaded with a real `<script data-*>` as `document.currentScript`: every key valid and invalid with the exact console warning, `data-hidden` variants, `data-lang`, no `currentScript`, `DOMContentLoaded` wait, a second copy not double-mounting, `window.shakuf` members and behaviour, `shakuf:ready`, storage blocked from the first probe, and the built `dist/shakuf.js` run as the CDN file |
| `test/char-helpers.ts` | Shared helpers (not a test file) |

**Markers.** `// CHANGES IN REBUILD: <decision>` on 44 test blocks (73 test cases, counting each `it.each` row) that pin something the rebuild changes deliberately (non-modal panel, focus on the title, `#007C80`, tabs, Escape closes a list first, reset undo and disabled state, new strings and announcement format, 250 ms quiet, hide-for-visit, `data-pos` placement, `data-theme`, host box `!important`, `panel.css`). `// KNOWN ISSUE: <line>` on 11 tests that pin behaviour that looks wrong. The saturation test is tagged with the conflict: the brief says stepper → choice, design-system §7.7 keeps it a stepper.

**Selectors are 0.4.2 class names.** design-system §8 renames the panel classes to `sk-*` under a `.sk` wrapper, so most tests will fail on selectors alone. In the rebuild, remap the helpers in `test/char-helpers.ts` first, before reading any failure as lost behaviour.

**Inventory coverage.** Of the 40 rows with no test (38 `untested` + 2 `n/a`), 35 are now covered. W-075, W-076, W-082, W-083 and W-084 are pinned only as stylesheet text, because jsdom has no layout, media queries or forced colours. The gaps named in the 13 partly tested rows are closed, except W-011's computed animation effect (its selector output is pinned).

## Phase 8 (2026-12-07): after the fixes

`npm test`: **13 files, 405 tests, all pass.** That is 373 at the start of Phase 8, plus 31 in the new `test/phase8.test.ts` and 1 in `characterisation-entry.test.ts` (`data-z-index`). Six existing tests were changed on purpose, each marked in the file:
- the panel header is a `div`;
- an open navigation list is refilled;
- the singular counts "כותרת אחת" and "קישור אחד";
- the sheet floor and the card width in the stylesheet text;
- `zIndex` in `normalizeConfig({})`.

| File | Covers |
|---|---|
| `test/phase8.test.ts` (29) | Focus-cover against the page's `scroll-padding-top` and a host bar found by `elementFromPoint`, and the re-check after a smooth focus scroll. The phone sheet closing on any page focus. The sheet floor formula. The hide toast closing on page focus. Card width with a large offset. No `<header>`. The "באתר" tab panel as a Tab stop. The live region created before its first message. `zIndex`: default, valid, 6 invalid values, the maximum, and inline mode. The singular counts. Forced-colours disabled buttons. 44 px attribution links |
| `test/redesign.test.ts`, `inline.test.ts`, `accent.test.ts`, `build*.test.ts` | Added in Phase 6: layer chips, reset and undo, hide for this visit, Escape order, `data-theme`, the motion bridge, focus-cover, the phone sheet, inline mode, accent adjustment, the built file |

**Real browser.** These run in headless Chrome over CDP, using the Phase 8 tools in `after/phase8/tools/` (local). The before and after values are in `after/phase8/fixes.md`.
- 400% zoom: 0 of 56 controls unreachable at 320×256, 360×225, 342×192 and 480×270.
- Placement: 0 of 115 cases fail.
- Offset 200 at 481–640 px: 0 of 40 cases fail.
- Hide toast: 0 focused elements covered in 5 walks.
- Site menu-open walks on /, /law/ and /terms/ at 1440: no element under the header or the card.
- /law/ at 320×640: no element under the sheet.
- Keyboard walk of all 10 pages at 320×640 and 320×180: 0 stops wholly hidden by the corner button.

**Still not automated or not run:**
- the Hebrew NVDA test (H12, a release gate; script in `after/phase8/nvda-script.md`);
- a real Windows contrast theme;
- Safari, Firefox and real phones;
- CI.
