# Final report: Shakuf redesign (Phases 1–8)

Branch `redesign/phase-1`, 49 commits ahead of `main`, 113 files changed (+17.5k / −4.5k). Nothing has been pushed, merged, published or deployed. Written 2026-12-07.

## What changed

**Widget 0.5** (`packages/core/`, not yet on npm)
- Rebuilt panel. It is non-modal: the page stays usable while it is open. It has tabs, chips, reset with undo, and "hide for this visit".
- It has eight positions plus an offset, and a rounded-tile launcher with a two-tone ring.
- Accent colours are adjusted for contrast. The default accent is #007C80.
- Dark mode follows the OS, or can be set with `data-theme`.
- The panel stays inside a shadow DOM with an inner wrapper, which fixes the live bug where host CSS leaked into the panel.
- New options for installers: `data-theme`, `data-inline`, `data-z-index`.
- Focus is never hidden: when focus is on the page, the panel, the phone sheet and the hide toast get out of the way. The panel stays usable at 400% zoom and on short screens.
- 21.15 KB gzip in one file (limit 22 KB). 405 tests.
- Every user-visible change is listed in [widget-changes.md](widget-changes.md).

**Site** (`site/`)
- Light only, one turquoise. Fonts are Secular One for headings and Noto Sans Hebrew for body text, self-hosted, about 35.5 KB per page. The homepage is simple.
- The homepage hero is a scripted demo of the real panel on a sample pharmacy site. It has its own pause, and it does not start when the visitor's system asks for reduced motion or when the widget's stop-motion setting is on.
- `/setup/` is split into a short install page with a configurator and a separate `/setup/reference/`.
- `/law/` answers the legal question from primary sources and is marked "טיוטה" (draft).
- Copy is in tone B under the copy rules. A [glossary](glossary.md) gives each thing one name, and a copy lint in `build:site` fails the build on a rule break.
- Search and AI: titles, descriptions and JSON-LD on every page; IndexNow; `llms.txt` and `setup.md`/`setup.en.md`; a new share image.

**Live problems from the audit, fixed on this branch** (they reach users only when you release):
- the host CSS leak;
- SI 5568 stated as WCAG 2.1 (it references 2.0);
- the law table reading as partial compliance;
- unsourced legal mechanics;
- false claims in the site's accessibility statement;
- the copy button pasting placeholder contact details.

## Test results (Phase 8)

Three agents tested in parallel: the widget, the site, and the constraints and decisions. One agent fixed what they found. A fresh agent then re-tested in Chrome and found 0 regressions.

| | Result |
|---|---|
| Hard constraints H1–H14 | 13 met, two with caveats: H3 (inline mode puts an open panel on the page at load) and H8 (the byte cost of inline mode, the motion bridge and Phase 8's +0.51 KB is now logged in the decision log). **H12 not met**: no NVDA test yet |
| Blockers found | 5, all fixed and re-tested: focus under a sticky header, the phone sheet over focus, 400% zoom, short screens, the hide toast over focus |
| Widget regression checklist (144 rows) | 101 pass, 33 changed by decision, 2 failed and were then fixed, 8 not testable here |
| Placements | 115/115 pass, at 1440 and 390 px |
| axe | 0 violations on 10 pages at 1440 and 375 px (one known false positive on `/setup/`) |
| CSP, links, reflow at 320 px and 400%, text spacing | Clean |
| Motion | Every stop path works: the OS setting, the demo pause, the widget's stop-motion, and pausing off-screen |
| Copy lint | 0 errors; 7 allowed lines, each with a reason |
| Secrets | `.mcp.json` untracked and ignored; nothing secret in the branch history |

Full reports (local, gitignored) are in `after/phase8/`: `widget.md`, `site.md`, `copy-review.md`, `constraints.md`, `fixes.md`, `fixes-verify.md`.

**Not tested here:**
- **NVDA:** a real screen reader would take over the desktop. A 14-step script is ready in `after/phase8/nvda-script.md`.
- **A real Windows contrast theme:** only emulated in Chrome.
- **Old browsers:** Safari 14.1, Chrome 88 and Firefox 85. The new focus scroll has a fallback, but it was not run on them.
- Real phones.

## Decisions for Yuval

1. **`/law/` wording.** Approve it, and four draft steps get reversed: the "טיוטה" mark, `noindex`, the sitemap entry and IndexNow, and the FAQPage JSON-LD.
2. ~~The widget's `infoMissing` text.~~ **Decided 2026-12-07:** shortened to "פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה." / "No accessibility statement or coordinator details are set on this site." (no legal sentence).
3. ~~Panel labels.~~ **Fixed 2026-12-07:** the em dashes in screen-reader names are gone (stepper buttons "הגדלה, גודל טקסט", links "…, נפתח בכרטיסייה חדשה", landmarks "ניווט: ראשי"). The panel title (N3) is settled in the glossary: titles and labels say "תפריט נגישות", running text says "תפריט הנגישות"; no code change.
4. ~~Three behaviour changes made in Phase 8 to keep focus visible.~~ **Approved 2026-12-07:** the hide toast and the phone sheet close when focus moves to the page; below about 550 px of height the sheet keeps at least 300 px.
5. ~~Inline mode (`data-inline`).~~ **Decided 2026-12-07:** kept as an installer option in 0.5.
6. **The motion bridge (`html[data-motion]`).** It lets a host page's own pause stop the widget's motion. The site no longer uses it. It is kept, as a Phase 5 feature for host sites.

## Release order (you run every step)

1. Run the NVDA script (`after/phase8/nvda-script.md`) and record the result (H12). Steps 1, 5 and 11 confirm fixes from this round.
2. Decision 2 is settled and applied (tests and size re-run: 405 pass, 21.15 KB).
3. Bump `packages/core/package.json` to 0.5.0. Rebuild with `npm run build:site` and check that the size on the pages still matches.
4. Merge `redesign/phase-1` into `main`. Then `npm publish` from `packages/core`, and check that `cdn.jsdelivr.net/npm/@shakuf-widget/widget@0.5.0` loads.
5. Replace `[תאריך השחרור]` in `/changelog/`.
6. Deploy the site. Do not deploy it before step 4: the `@0.5.0` and SRI links would return 404, and the configurator would offer 0.5 options on top of the 0.4.2 file that is live on the CDN.
7. Check that `https://shakuf.yuvalrahamim.com/4fdea5d4a21af0884e67420fbea7a7e1.txt` loads. Then run `node scripts/indexnow.mjs --since <commit of the last deploy>` (it is a dry run), and run it again with `--send`.
8. Outside the repo: check that Cloudflare's "Block AI bots" setting is off, and add the Bing `MS=` DNS record.

## Left for later

- Site nits N1, N2, N4, N6, N10, N11, N13, N14; copy review items #4, #22, #33, #34; README hyphens; panel controls below 320 CSS px (outside the WCAG requirement). All are listed in `after/phase8/fixes.md`.
- A WordPress plugin (round-2 answer: later).
- Public install counts, the only proof allowed on the site, once there are some.
