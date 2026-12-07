# Codebase map

Updated 2026-12-07 at the end of Phase 8, on branch `redesign/phase-1` (widget 0.5, not yet published; `packages/core/package.json` still says 0.4.2 until the release bump). The Phase 1 snapshot of `main` at `6e8453e` (widget 0.4.2) is in git history and in the three inventory files.

## What the product is

Two deliverables in one repo:

1. **The widget**, `@shakuf-widget/widget` on npm, served by jsDelivr. One `<script>` tag on someone else's website adds an accessibility button and a menu that lets visitors change how that page looks: text size, spacing, contrast, motion, focus, reading ruler and navigation lists. Hebrew first, English second. No server, no account, no telemetry.
2. **The site**, `shakuf.yuvalrahamim.com`: nine static pages plus a 404 that explain the widget, show it in a scripted demo, and tell site owners how to install it. Hosted on Cloudflare Pages.

There is no sign-up, no login, no onboarding, no dashboard, no roles, no plans and no email. See [00-scope.md](00-scope.md) for how the redesign brief maps onto that.

## Stack

| Area | What it is |
|---|---|
| Language | TypeScript 5.7 (widget); hand-written HTML, CSS and JS (site) |
| Widget build | tsup 8 (esbuild). Two outputs: `dist/shakuf.js` IIFE for the script tag, and `dist/index.js` ESM with `.d.ts` for bundlers. The panel CSS is a string in `ui/styles.ts`, minified at build time with lightningcss for the browser floor (Safari 14.1, Chrome 88, Firefox 85). Class and custom-property names are shortened. The build fails if `dist/` has a `.css` file |
| Runtime deps | None |
| Size gate | `scripts/size.mjs`: 22 KB gzip budget on `shakuf.js`. Measured 21.26 KB (97%), 0.74 KB headroom |
| Tests | Vitest 5 + jsdom, `packages/core/test/`: 13 files, 405 tests. `npm test` = build, tests, size gate |
| Site build | `npm run build:site` runs four steps: the widget build; a copy of `shakuf.js` into `site/`; `scripts/build-site-partials.mjs`, which injects partials, sets `aria-current`, writes `?v=<hash>` on CSS and JS, and regenerates the sitemap `lastmod` from git, skipping draft pages; and `scripts/copy-lint.mjs` (a self-test, then the lint), which fails the build on a hit |
| Copy lint | `scripts/copy-lint.mjs` with `copy-lint-allow.json` and fixtures. It checks claims, quotes, dashes and voice, and keeps the law facts on every page identical to `_partials/law-facts.html` |
| IndexNow | `scripts/indexnow.mjs`. Dry run unless `--send`; Yuval runs it after a deploy. The key file is at the site root. Draft pages are never sent |
| Site styling | One stylesheet, `site/style.css`, with custom properties on `:root`. Light theme only |
| Site JS | `app.js` (header, phone nav, copy buttons, tabs), `home.js` (the scripted demo), `setup.js` (tag builder), `accent.js` (the widget's accent adjustment, for the /setup/ preview). No framework |
| Fonts | Self-hosted subsets in `site/fonts/`: Secular One (headings, buttons, labels) and Noto Sans Hebrew (body), with OFL files beside them. About 35 KB per Hebrew page |
| Hosting | Cloudflare Pages. Headers and CSP are in `site/_headers` (strict: everything `'self'`, `connect-src 'none'`) |
| Task board | Robells board "Shakuf" (MCP server `robells`) |
| Monorepo | npm workspaces, one package (`packages/core`) |

## Widget source, `packages/core/src/`

| File | Role |
|---|---|
| `auto.ts` | Script-tag entry. Self-mounts, reads `data-*`, defines `window.shakuf` (open, close, toggle, hide, show, reset, getPrefs, setPrefs, setLanguage) |
| `index.ts` | npm entry; exports `A11yWidget`, `mount` and `unmount` |
| `widget.ts` | `A11yWidget`: the shadow host and its stacking (`data-z-index`); the launcher; the panel lifecycle; state, apply and reset with undo; hide for this visit and its toast; inline mode; the `<html>` observer for `lang` and the `data-motion` bridge |
| `config.ts` | `readConfig` and `normalizeConfig`, one validator for `data-*` and `mount()`. Checks URLs, colours, positions, offset, theme and z-index. Resolves the mount and inline targets |
| `storage.ts` | `localStorage` prefs (`shakuf:prefs:v1`), sanitising, a one-time storage probe |
| `types.ts` | Config, feature and state types |
| `brand.ts` | Attribution and brand constants |
| `features/index.ts` | The 14 settings: ids, kinds (stepper, toggle, choice), levels, and how each applies to the host page |
| `host/host-styles.ts` | The stylesheet injected into the host `<head>`. Features act through `data-shakuf-*` attributes on `<html>` |
| `host/text-scaler.ts` | Measures and scales text with inline `font-size`, reversibly |
| `host/reading-guide.ts` | The reading ruler, which follows the pointer and focus |
| `nav/outline.ts` | Builds the headings, landmarks and links lists, and focuses targets |
| `ui/panel.ts` | The menu DOM: header, "השכבה שלך" chips, five tabs over one tab panel, steppers, toggles, choices, navigation lists, site info, footer (reset and undo, hide, disclaimer, attribution) |
| `ui/styles.ts` | Shadow-DOM CSS: tokens, light and dark, placement by `data-pos`, the pinned card, scrolling card, bottom sheet and short-and-wide layouts, forced colours, print |
| `ui/accent.ts` | Adjusts the installer's accent per theme so marks, text and focus keep their contrast |
| `ui/dom.ts` | The `el()` helper and inline SVG icons |
| `ui/phone.ts` | Normalises phone numbers to E.164 `tel:` links |
| `a11y/announcer.ts` | The light-DOM live region: created at the first change, spoken after 250 ms of quiet |
| `a11y/focus-cover.ts` | Keeps the open card off the focused page element (WCAG 2.4.11): scroll, flip, fold. Closes the phone sheet when the page takes focus |
| `i18n/he.ts`, `en.ts`, `index.ts` | All strings. The language follows `<html lang>` unless pinned |

## Site, `site/`

| Path | Page |
|---|---|
| `/` `index.html` | Homepage: hero with the scripted demo (an inert, `aria-hidden` iframe with no `src`, driven by `home.js`, with its own pause button), what visitors can change, "חשוב לדעת", three install steps |
| `/setup/` | Install guide: tag builder, colour preview, platform tabs, notes, the prompt for AI tools |
| `/setup/reference/` | All options (`data-*` attributes and `mount()` options), the API, pinning and self-hosting |
| `/law/` | Does an accessibility widget suffice? Questions and answers. **Draft:** `noindex`, not in the sitemap or IndexNow, no FAQPage JSON-LD, until Yuval removes "טיוטה" |
| `/changelog/` | Version history (Hebrew) |
| `/disclaimer/` | What the tool does not do |
| `/terms/` | Terms of use and privacy |
| `/accessibility/` | The site's own accessibility statement |
| `/en/` | The one English page |
| `404.html` | Not-found page |
| `_partials/` | `head-assets`, `head-assets-en`, `header`, `footer`, `law-facts` |
| `_og/index.html` | Source for the share image, rendered with headless Chrome to `og/home.png` |
| `robots.txt`, `sitemap.xml`, `llms.txt`, `setup.md`, `setup.en.md` | Crawl, answer-engine and setup files for tools and agents |
| `demo/index.html` (repo root) | Local test page for the widget |

The three inventory files describe the site and widget at `6e8453e` (Phase 1). They are a baseline and regression checklist, not today's site.

## Running it

```
npm install
npm test              # build + 405 tests + size gate
npm run typecheck
npm run build:site    # widget build, copy shakuf.js, partials, sitemap, copy lint
```

`.claude/launch.json` defines two preview servers: `site` (serves `site/` on 4322) and `demo` (serves the repo root on 4321; open `/demo/`). The redesign checks use `node docs/redesign/audit/_tools/serve.mjs --port <n>` and `node docs/redesign/after/verify.mjs all --base http://127.0.0.1:<n>` (both local only).

Known build quirk: in a CRLF checkout (git worktrees on Windows) `build:site` flips the `style.css?v=` hash on every page with no real change. Revert those pages or normalise line endings.

## Git and history

Releases 0.1.0 to 0.4.2 are on npm. 0.5.0 is built on `redesign/phase-1` and waits for the release steps (version bump, the NVDA test, the changelog date, publish). Earlier audit and redesign rounds are summarised in [constraints.md](constraints.md) and the [decision log](decision-log.md).
