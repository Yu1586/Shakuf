# Audit summary (Phase 3 gate)

Audited 2026-12-06 on branch `redesign/phase-1` (site and widget 0.4.2 as shipped). Nine agents, one dimension each, measured today's product against [constraints.md](constraints.md), [principles.md](principles.md) and the round-2 answers. Two fresh agents then tried to disprove the findings. The full reports, screenshots, probes and test host pages are in `audit/` (local, gitignored); this file is the tracked summary.

## Numbers

| | S1 Critical | S2 Major | S3 Minor | S4 Note | Total |
|---|---|---|---|---|---|
| Findings | 14 | 60 | 89 | 35 | **198** |

After merging duplicates (the same root cause found by several agents), the 14 S1 findings are **8 problems** and the 60 S2 findings about **40**.

**Verification.** All 14 S1 findings were re-checked by a fresh agent with its own probes: 12 confirmed, 2 partly (SA-01's header claim fails at 320 px only; CV-03 has a "not legal advice" line below it the author missed). A second agent re-checked 18 S2 and 9 S3 findings chosen for being checkable: all 27 reproduced. It judged 2 S2s one level too high (BR-01, PD-08), and 2 S2s (SD-05, SD-07) planning inputs rather than faults. Its sample favoured measurable findings, so judgement-heavy ones are less tested.

## Scorecard (average of each report's sub-area scores, 1 = rebuild, 5 = at the bar)

| Dimension | Avg | Lowest areas |
|---|---|---|
| Site accessibility | 3.6 | Focus hidden at 320 px; language of parts |
| Panel accessibility | 3.1 | Isolation from host CSS; modal vs the non-modal decision |
| SEO, GEO, performance | 3.0 | Site name/entity; sitemap dates; structured data |
| Copy | 2.9 | Homepage, terms, law-table partial, OG image |
| Brand | 2.5 | Mark at small sizes, wordmark tied to Rubik, no dark form, three blues |
| Widget code | 2.5 | Token model; dark-mode readiness |
| Install journey | 2.4 | No configurator, no "check it worked", no troubleshooting |
| Panel design | 2.4 | Phone placement; dark mode; quiet chrome; type |
| Site visual design | 2.2 | Dark mode; grid; spacing and type scale untokenised |

Access is strong where it was worked on (site contrast, focus rings, reflow, skip links, no horizontal scroll at any size); the visual system and the install path are what the rebuild most needs.

## The critical problems (S1, merged)

| # | Problem | Findings | Live now? | Fix |
|---|---|---|---|---|
| 1 | **Host CSS leaks into the panel.** Any host rule that matches the widget's host `<div>` (`div{color}`, `*{color:inherit}`, a CSS reset) beats `:host{all:initial}`; panel text measured 1.04–1.25:1 on realistic dark hosts. Same mechanism lets host variables named `--bg`/`--surface` replace panel colours and blocks dark mode | PA-01, PD-01, WC-01 (+ WC-02, WC-03) | **Yes**, every install of 0.4.2 | Resets and tokens on one inner wrapper (tested; fixes the hostile host). Small patch |
| 2 | **SI 5568 stated as WCAG 2.1 AA**; the 2023 edition references WCAG 2.0. In the law table partial (so `/` and `/disclaimer/`), `/accessibility/`, `/setup/`, `/en/`, `llms.txt`, README, DISCLAIMER.md | CV-02, SG-01, SA-01(d) | **Yes** | Text fix |
| 3 | **The law table reads as partial compliance**: "התאמת תצוגה אישית למבקר" listed as a legal requirement answered "כן", framed as five of six with Shakuf helping with the sixth. The Commission FAQ says there is no duty to install a toolbar | CV-01 (+ CV-15) | **Yes** | Remove the row and the framing |
| 4 | **Legal mechanics stated as fact without a source** (correction window before damages; documentation implied as a shield), contradicted by /terms/, no primary-source links anywhere | CV-03 (+ SG-05, CV-13, CV-14) | **Yes** | Remove or source and date it; Phase 7 explainer pages |
| 5 | **The site's accessibility statement makes false claims**: English parts marked with `lang` (0 of 221 `<code>`), WCAG 2.1 basis, focus never under the header (fails at 320 px), pause control "at the top" (inside the closed phone menu) | SA-01 (+ SA-07) | **Yes** | Correct the statement now; full rewrite in Phase 7 |
| 6 | **The page's pause control misses two animations** (hero checkmarks on `::after`), breaking H10 | SA-02 | **Yes** | One selector |
| 7 | **The "recommended" copy button puts placeholder contact details on the clipboard** (`שם הרכז`, `03-0000000`, `access@example.co.il`); pasted unedited, visitors see them as the site's accessibility contact with a working phone link, and the missing-details notice disappears | IJ-01 | **Yes** | Copy without values now; configurator in the rebuild |
| 8 | **Modal panel against the non-modal decision**: `aria-modal` + Tab trap with nothing inert; when focus is on the page, the panel covers it (7 of 40 links fully hidden at 1280) and Escape does nothing. Valid WCAG today; S1 only because H7 now says non-modal. **Removing the trap without fixing the covering makes it worse for keyboard users** | PA-02, PA-03, WC-06 | Not a live fault | Rebuild (Phase 6), NVDA test first (H12) |
| – | **Targets under 44 px**: panel list items 40 px (the README publicly claims 44 px targets), site footer pills and contents chips 40 px, copy buttons 32 px. WCAG 2.5.8 (24 px) passes everywhere. S1 by the letter of H7, S2 in substance | PA-04, SA-03 | Yes | One value in the panel; site in the rebuild |

## Major themes (S2, merged)

1. **No dark mode anywhere**, and nothing in the palette, tokens, brand colour or mark can flip yet (BR-02, SD-02, PD-06, WC-03).
2. **Installer accent colours erase state.** Pressed borders, switch tracks, dots and ticks drawn in the raw accent fall under 3:1 for 43% of sampled colours; text on the accent fails 4.5:1 for 3.3%; the launcher has no edge of its own (PA-06, PA-07, PD-03, PD-04, WC-16).
3. **Bundle room**: 0.77 KB left under 17 KB; the accent generator alone needs 0.9 KB. Splitting the panel into a lazy second file breaks the no-network promise, self-hosting and SRI. About 20 KB in one file is the realistic ceiling (WC-05). Needs your ruling under H8.
4. **Panel on phones covers 80% of the screen**; visitors cannot see the page change (PD-02).
5. **Launcher collisions** with chat bubbles, cookie bars and high-z host bars; no hide-for-session (PD-05, PA-11, PA-09 in forced colours).
6. **Panel design system**: flat 8-token set (0 primitives), 7 font sizes with 32 of 65 text nodes under 15 px, Arial first, boxes on every control, no pressed state, reset gives no visible result and no undo (WC-04, PD-07, PD-08, chips PA-05, list focus PA-08).
7. **Site design system**: three column widths, 30 type sizes, every 2 px spacing step, 40 inline styles, control heights 32/40/44/54 (SD-03, SD-11..14).
8. **Fonts**: 65 KB on the critical path (target 55) because spaces and digits live only in the Latin subsets; code blocks render in Times New Roman/Consolas while 31 KB of JetBrains Mono downloads; six typefaces render (SG-07, SD-06, SD-01).
9. **Rubik is the wordmark.** Leaving Rubik changes the logo unless the wordmark is drawn first; the mark's pale third vanishes at 16 px; three blues in use (BR-04, SD-07, BR-01).
10. **The hero drawing has drifted from the real panel**, and the real-panel replacement must settle scope first (the widget restyles the whole page) (SD-04, SD-05).
11. **Install path**: one 10,117 px page; no configurator or accent preview; no "check it worked", no troubleshooting; WordPress and Wix steps out of date; strict CSP (nonce, `strict-dynamic`) blocks the widget and a nonce `style-src` leaves it unstyled; SRI and self-host recipes point at a file jsDelivr re-minifies; `/setup.md` is a 404 and `llms.txt` hands agents the bare tag (IJ-02..08).
12. **Search entity**: no `WebSite` JSON-LD (hence "yuvalrahamim.com" as the site name), structured data on one page only, every sitemap `lastmod` the same date, no Bing verification, the legal answer has no URL of its own (SG-02..08, BR-03).
13. **Copy rules**: 108 gershayim used as quotes (35 legitimate abbreviations allowed), 49 "we" forms, 80 generic-masculine forms, no glossary (the panel has three names), feature descriptions that promise more than the code does (CV-04..12).
14. **Site keyboard at 320 px**: the open phone menu hides focus and Escape stops working once focus leaves it; the closed header (114 px) is taller than the scroll padding (80 px) (SA-04, SA-05); the /en/ copy button speaks Hebrew (SA-06).
15. **Tests**: of 102 inventory rows with a test column, 40 are untested; no test clicks a panel control or loads the script-tag entry (WC-07). Characterisation tests should come before the rebuild.

## What is already good (keep)

- Site contrast (every text pair at rest ≥ 5.37:1), 3 px focus ring at 6.08:1, no horizontal scroll at 320 px or 400% zoom, working skip links, one H1 and no heading skips on every page, keyboard-scrollable code blocks.
- Panel roles, names and states are native and correct; reflow and text spacing hold inside the shadow root; reduced motion honoured; feature isolation (`tryApply`) with rollback; i18n compiled against the Hebrew pack.
- Every documented snippet works as written; the widget warns in the console about bad config; npm import is SSR-safe.
- Page speed: LCP 0.4–1.5 s, CLS ≤ 0.074; the widget makes no request until a visitor interacts; strict CSP; correct 404, canonicals and hreflang.
- Honest, dated, specific changelog and disclaimer; the launcher figure is Shakuf's own drawing (not derived from the CC BY-SA UN vector); OFL licences ship with the fonts.

## Corrections found by the audit

- Karantina is by Rony Koch; `site/style.css:40` credits someone else (SD-20).
- The widget source is in `packages/core/src/`, not `widget/src/` as Phase 1 docs implied in places.
- The audit's own index first missed 20 rows; recounted at 198.

## Decisions needed at this gate

1. **Fix the live problems now, before the redesign?** Problems 1–7 above are on the live site or in every install today. Proposal: a small patch on its own branch from `main` (widget 0.4.3: inner wrapper, 44 px list items; site: WCAG 2.0, law-table row, unsourced legal claims, statement corrections, pause selector, copy button without placeholder values, SRI path), reviewed by you, then you publish and deploy. The redesign continues in parallel.
2. **Does H7's 44 px rule cover the site too,** or only the widget? (Decides SA-03's severity.)
3. **Bundle ceiling (H8):** about 20 KB gzip in one file, or allow a lazy second file despite the self-hosting/SRI cost?
4. **Real-panel hero scope:** let the demo restyle the whole homepage · add a container scope to the widget (costs bytes) · a same-origin iframe (needs an exception to `frame-ancestors 'none'`).
5. **Installer z-index:** principle 17 allows it; /setup/ promises there will never be `data-z-index`.
6. **Hover lift on buttons** (180 ms, 3 px, every page): is a hover transition "site animation" under H10? If yes it must stop by all three paths.
7. **/terms/ liability clauses** need a legal subject: name yourself there, or keep that page as the one exception to the impersonal voice.
8. **For you to check (outside the repo):** Cloudflare's "Block AI bots" setting is off (you chose to allow training); add the Bing `MS=` DNS record.
