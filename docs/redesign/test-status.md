# Test status before any redesign change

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
- Known failure accepted: during the ~0.5 s white-to-black crossfades of the homepage drawing, its text dips below 4.5:1 (lowest measured 2.49:1). At rest every step passes.

## Gaps that matter for the redesign

- **No end-to-end or visual regression tests.** jsdom computes no layout, so nothing automated catches a panel that clips, an icon that renders at 184 px (that bug shipped in 0.4.0), or a broken breakpoint.
- **The site has no tests at all.** No link check, no HTML validation, no axe run in CI.
- **No CI.** Tests run only when someone runs them locally. (No `.github/workflows/` in the repo.)
- Not tested by a real Hebrew screen-reader user (board card, critical).
- Never installed on a third-party site by an outside installer (board card, high).
- No performance baseline recorded for the site (Core Web Vitals, bytes per page). To be measured in Phase 3.

The "before" screenshots are in [baseline/](baseline/INDEX.md).
