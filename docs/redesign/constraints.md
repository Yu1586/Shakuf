# Constraints and earlier decisions

Every phase checks its proposals against this page. "Hard" means the redesign may not break it without Yuval explicitly changing it. "Earlier decision" means Yuval chose it in a past round; the redesign brief says anything may change, so these are listed in the round-1 questions rather than assumed either way.

## Hard constraints (product promises and legal position)

| # | Constraint | Source |
|---|---|---|
| H1 | Never publish, in any language: "makes your site compliant", "עומד בתקן 5568" or similar, "100% / full / automatic compliance", "protects you from lawsuits", "AI fixes your accessibility", "certified/approved by the commission", fake urgency or scare banners | Claims policy; `DISCLAIMER.md` |
| H2 | The disclaimer that the tool does not ensure conformance and does not replace making a site accessible stays prominent | `DISCLAIMER.md`, `NOTICE` |
| H3 | Every feature is started by the visitor. Nothing changes on page load except the launcher appearing | README design principles |
| H4 | The widget never writes ARIA, roles or semantics onto the host page, and never offers a "screen reader mode" | README |
| H5 | Everything is reversible with one reset | README |
| H6 | No server, no account, no key, no data collection. Preferences stay in `localStorage` on the host origin | README |
| H7 | The widget, launcher and site meet WCAG 2.2 AA: keyboard, non-modal panel (focus may leave; panel never obscures focus), Escape, live announcements in Hebrew, 44 px targets (widget and site), reduced motion | README; raised to 2.2, non-modal, 44 px on the site too: Yuval 2026-12-06 |
| H8 | Widget bundle size: one file, at most about 22 KB gzip (0.4.2 was 16.23; 0.5 measures 21.14 after the Phase 8 fixes, 2026-12-07; the budget was 17, then 20). Every added KB is justified in the decision log, and nothing is added that a cut could avoid. No lazy second file. A size spike comes before the Phase 6 panel rebuild | Yuval, 2026-12-06; raised to 22 on 2026-12-07 |
| H9 | Site loads nothing from third parties: strict CSP, self-hosted fonts, no analytics, no external images. The privacy page's no-collection claim depends on it | `site/_headers`, terms page |
| H10 | Every site animation, including hover movement, can be stopped three ways (OS setting, the animation's own pause control (today the homepage demo's button; the header pause was removed 2026-12-07), the widget's own motion control), and site content never starts at opacity 0. Fades of 150 ms or less and colour changes may still run when motion is stopped; the panel and popovers may open from opacity 0 | 2026-10-10 decision, clarified by Yuval 2026-12-06 |
| H11 | Never invent testimonials, customer names, logos, statistics or awards | Redesign brief |
| H12 | The panel's structure may be redesigned now, but no new panel ships until a Hebrew NVDA test has checked it | Yuval, 2026-12-06 |
| H13 | Name stays שקוף. Launcher on host sites shows the accessibility figure. Domain stays `shakuf.yuvalrahamim.com`. Site is Hebrew plus one English page | Yuval, 2026-12-06 |
| H14 | Proof on the site is limited to public install counts. No analytics; Search Console and Bing verification by DNS only | Yuval, 2026-12-06 |

## Earlier design decisions: all open since 2026-12-06

Yuval reopened all of these on 2026-12-06. They are kept here as history and as one option among the directions, not as constraints. The site is light only (decided 2026-12-06, Phase 4 gate); the widget panel follows the OS, light or dark, and installers can force one with `data-theme`.

| # | Decision | When |
|---|---|---|
| E1 | Site direction "בהיר": light, bold, geometric, cobalt `#1e4fd8`, hard offset shadows, 2 px ink outlines. Light theme only | 2026-10-10 |
| E2 | Headings in Karantina 700, body in Rubik, both self-hosted | 2026-10-13 |
| E3 | The homepage hero is the widget: a sample page plus a CSS drawing of the real panel, 16 s four-state loop, a pointer that clicks each "+". The drawing must follow the real panel's layout and strings | 2026-10-13 |
| E4 | Removed on request: the "free · open source" badge above the H1, the visible "הדגמה:" caption, the marquee, fake toggle switches | 2026-10-13 |
| E5 | The whole site is Hebrew, including the changelog; `/en/` is the one English page | 2026-10-13 |
| E6 | Nav: ראשי · מדריך התקנה · יומן גרסאות · קוד מקור + an install button | 2026-10-13 |
| E7 | The site's own widget has no named coordinator yet (open board card) | open |
