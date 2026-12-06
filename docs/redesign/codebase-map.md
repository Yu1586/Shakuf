# Codebase map

Snapshot taken 2026-12-06 on branch `redesign/phase-1`, from `main` at `6e8453e` (widget 0.4.2).

## What the product is

Two deliverables in one repo:

1. **The widget**, `@shakuf-widget/widget` on npm, served by jsDelivr. One `<script>` tag on someone else's website adds a launcher button and a panel that lets the visitor change how that page looks (text size, spacing, contrast, motion, focus, reading guide, navigation lists). Hebrew first, English second. No server, no account, no telemetry.
2. **The site**, `shakuf.yuvalrahamim.com`: eight static pages that explain the widget, show it, and tell site owners how to install it. Hosted on Cloudflare Pages.

There is no sign-up, no login, no onboarding, no dashboard, no roles, no plans and no email. See [00-scope.md](00-scope.md) for how the redesign brief maps onto that.

## Stack

| Area | What it is |
|---|---|
| Language | TypeScript 5.7 (widget), hand-written HTML/CSS/JS (site) |
| Widget build | tsup 8 (esbuild). Two outputs: `dist/shakuf.js` IIFE, minified, es2019, for the script tag; `dist/index.js` ESM with `.d.ts` for bundlers. A plugin strips CSS comments out of `ui/styles.ts` and `host/host-styles.ts` template strings |
| Runtime deps | None |
| Size gate | `scripts/size.mjs`: 17 KB gzip budget on `shakuf.js`. Today 16.23 KB (95%), 0.77 KB headroom |
| Tests | Vitest 5 + jsdom, `packages/core/test/` (4 files, 96 tests). `npm test` = build, tests, size gate |
| Site build | `npm run build:site` = widget build, copy `shakuf.js` into `site/`, then `scripts/build-site-partials.mjs` (injects partials, sets `aria-current`, writes `?v=<hash>` on CSS/JS, regenerates sitemap `lastmod` from git) |
| Site styling | One stylesheet, `site/style.css` (703 lines), custom properties on `:root`, light theme only |
| Site JS | One file, `site/app.js` (186 lines), no framework |
| Fonts | Self-hosted in `site/fonts/`: Rubik (text), Karantina 700 (headings). OFL beside them |
| Hosting | Cloudflare Pages, headers and CSP in `site/_headers` (strict: everything `'self'`, `connect-src 'none'`) |
| Task board | Robells board "Shakuf" (MCP server `robells`) |
| Monorepo | npm workspaces, one package (`packages/core`) |

## Widget source, `packages/core/src/`

| File | Role |
|---|---|
| `auto.ts` | Script-tag entry. Self-mounts, reads `data-*`, defines `window.shakuf` (open/close/toggle/hide/show/reset/getPrefs/setPrefs/setLanguage) |
| `index.ts` | npm entry, exports `mount`/`unmount` |
| `widget.ts` | `A11yWidget`: shadow host, launcher, panel lifecycle, state, apply/reset, language observer |
| `config.ts` | `readConfig`, `normalizeConfig` (one validator for `data-*` and `mount()`), URL/colour/position checks, mount target |
| `storage.ts` | `localStorage` prefs (`shakuf:prefs:v1`), sanitising, one-time storage probe |
| `types.ts` | Config, feature, state types |
| `brand.ts` | Attribution/brand constants |
| `features/index.ts` | Feature table: ids, kinds (stepper/toggle/choice), levels, how each applies to the host page |
| `host/host-styles.ts` | The stylesheet injected into the host `<head>`; features act via `data-shakuf-*` attributes on `<html>` |
| `host/text-scaler.ts` | Measures and scales text with inline `font-size`, reversibly |
| `host/reading-guide.ts` | Reading guide bar following pointer and focus |
| `nav/outline.ts` | Builds headings / landmarks / links lists, focuses targets |
| `ui/panel.ts` | Panel DOM: header, section chips, groups, steppers, toggles, nav lists, statement/coordinator block, footer |
| `ui/styles.ts` | Panel CSS inside the shadow root, z-index constant |
| `ui/dom.ts` | `el()` helper and inline SVG icons |
| `ui/color.ts` | Contrast maths, picks text colour for the accent |
| `ui/phone.ts` | Normalises phone numbers to `tel:` E.164 |
| `a11y/announcer.ts` | Light-DOM live region for announcements |
| `a11y/focus-trap.ts` | Focus trap for the open panel |
| `i18n/he.ts`, `en.ts`, `index.ts` | All strings; language follows `<html lang>` unless pinned |

## Site, `site/`

| Path | Page |
|---|---|
| `/` `index.html` | Homepage: hero with a CSS drawing of the panel running a 16 s loop, outcome tiles, law section (FAQPage) |
| `/setup/` | Install guide: snippets, settings reference, CMS notes, AI-agent prompt in `<details>` |
| `/changelog/` | Version history (Hebrew) |
| `/disclaimer/` | What the tool does not do, compliance table |
| `/terms/` | Terms of use and privacy |
| `/accessibility/` | The site's own accessibility statement |
| `/en/` | The one English page |
| `404.html` | Not-found page |
| `_partials/` | `head-assets`, `header`, `footer`, `compliance-table` |
| `_og/index.html` | Source for the OG image, rendered with headless Chrome to `og/home.png` |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawl and answer-engine files |
| `demo/index.html` (repo root) | Local test page for the widget (a fictional print shop with justified text, swatches, a form) |

Full per-page detail: [inventory-surfaces-site.md](inventory-surfaces-site.md). Full widget detail: [inventory-features-widget.md](inventory-features-widget.md). Existing values: [current-design-tokens.md](current-design-tokens.md).

## Running it

```
npm install
npm test              # build + 96 tests + size gate
npm run build:site    # refresh site/shakuf.js and the partials
```

`.claude/launch.json` defines two preview servers: `site` (serves `site/` on 4322) and `demo` (serves the repo root on 4321, open `/demo/`).

Known build quirk: in a CRLF checkout (git worktrees on Windows) `build:site` flips the `style.css?v=` hash on every page with no real change. Revert those pages or normalise line endings.

## Git and history

52 commits from 2026-08-12 to 2026-12-04. Releases 0.1.0 to 0.4.2. Earlier audit and redesign rounds: a full code/a11y/legal audit (2026-10-10), site redesign to direction "בהיר" (2026-10-10), UI/SEO audit (2026-10-13), hands-on audit (2026-10-19), keyboard walk (2026-12-04). Their reports live as private artifacts; their outcomes are summarised in [constraints.md](constraints.md).
