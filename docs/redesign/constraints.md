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
| H7 | The widget itself meets WCAG 2.1 AA: keyboard, focus trap, Escape, live announcements in Hebrew, 44 px targets, reduced motion | README |
| H8 | Widget bundle ≤ 17 KB gzip (today 16.23). Raising the ceiling is Yuval's call; the default is to cut, not raise | Board card on 0.5.0 features |
| H9 | Site loads nothing from third parties: strict CSP, self-hosted fonts, no analytics, no external images. The privacy page's no-collection claim depends on it | `site/_headers`, terms page |
| H10 | Every site animation can be stopped three ways (OS setting, the on-page pause control, the widget's own motion control), and nothing starts at opacity 0 | 2026-10-10 decision |
| H11 | Never invent testimonials, customer names, logos, statistics or awards | Redesign brief |
| H12 | Do not change what a screen reader hears first in the panel (presets, bottom sheet, reordering) before the Hebrew NVDA test | Board card 0.5.0 |

## Earlier design decisions (open to review only if Yuval says so)

| # | Decision | When |
|---|---|---|
| E1 | Site direction "בהיר": light, bold, geometric, cobalt `#1e4fd8`, hard offset shadows, 2 px ink outlines. Light theme only | 2026-10-10 |
| E2 | Headings in Karantina 700, body in Rubik, both self-hosted | 2026-10-13 |
| E3 | The homepage hero is the widget: a sample page plus a CSS drawing of the real panel, 16 s four-state loop, a pointer that clicks each "+". The drawing must follow the real panel's layout and strings | 2026-10-13 |
| E4 | Removed on request: the "free · open source" badge above the H1, the visible "הדגמה:" caption, the marquee, fake toggle switches | 2026-10-13 |
| E5 | The whole site is Hebrew, including the changelog; `/en/` is the one English page | 2026-10-13 |
| E6 | Nav: ראשי · מדריך התקנה · יומן גרסאות · קוד מקור + an install button | 2026-10-13 |
| E7 | The site's own widget has no named coordinator yet (open board card) | open |
