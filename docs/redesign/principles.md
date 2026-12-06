# Principles we adopt (Phase 2 output)

Drawn from 22 research reports written 2026-12-06 (local, `research/`, gitignored) and checked by two independent verification passes (`research/_verification.md`, `research/_source-audit.md`). Every principle has a test. Where the research disagreed, the choice and the reason are stated. Items marked **(decision)** wait for Yuval at the Phase 2 gate; see [questions-round-2.md](questions-round-2.md).

Surfaces: **P** panel · **L** launcher · **S** site · **I** install flow · **B** brand · **C** copy · **A** accessibility · **G** SEO/GEO.

## 1. Honesty is the product (C, S, P, G)

1. **No sentence anywhere ties a feature to compliance or protection.** The panel's strings contain none of תקן, WCAG, 5568, עמידה, חוק, תביע except the statement link. *Test: grep of `i18n/he.ts` and `en.ts`.* The Israeli market leader puts compliance claims inside panel buttons; this is where Shakuf differs most visibly.
2. **What the tool does not do sits beside what it does, at the same weight,** in the hero, on /setup/ before the snippet, and on every page that mentions the law. *Test: each such page's first screen contains the limitation line.*
3. **Every number is exact, sourced and dated.** Bundle size comes from the build; install counts come from npm/jsDelivr with an "as of" date; no other statistics. Two numbers on the site never disagree. *Test: a build check compares site figures with `scripts/size.mjs` output; grep finds one value per figure.* (The site says "15 KB" today; the real size is 16.23 KB.)
4. **No diagnosis-named profiles, no assistive-technology detection, no selling inside the panel.** If presets come, they are named by effect ("טקסט גדול וברור"), never by condition. No chat, lead form, badge, upsell or vendor logo above the controls.
5. **No certification imagery** in brand or UI: no checkmark seal, shield, badge or laurel.
6. **Quote primary sources.** Legal explainers cite and link gov.il, the regulation text and the Commission's FAQ (which says a toolbar does not exempt a site and that the Commission gives no seal), with dates. The Commission FAQ (dated 24.12.2025, checked in a browser 2026-12-06) now lives at https://www.gov.il/he/pages/website_accessibility_faq; cite that address.

## 2. The panel (P, L, A)

7. **The visitor sees the page change while adjusting it.** Desktop: a floating card about 380 px wide, anchored 16 px above the launcher, page fully visible. Phone: a bottom sheet capped near 70% of the viewport, no scroll lock, at least 250 px of page visible. *Test: measured at 1440×900, 1280×720, 390×844.* (Competing chat widgets go full-screen on phones; that is wrong for this product.)
8. **Modal or non-modal is chosen explicitly** (decision): WAI-ARIA says a focus trap and `aria-modal` require an inert, obscured page, which conflicts with principle 7.
9. **Every control is at least 44×44 px, has a visible full-phrase label that equals its accessible name, and keeps that label in both states.** State lives in `aria-pressed`/`aria-checked` or the stepper's visible value. No icon-only controls. *Test: a bounding-box and name dump of the open panel (tool exists: `research/_tools/panel-measure.js`).*
10. **Toggles apply in the same frame, with no save step,** and fast repeated presses end in the right state with one Hebrew announcement of the final value. *Test: unit test firing 20 activations ends with one live-region message.*
11. **Steppers show their value as text and change in fixed steps; no range sliders.** Their direction (which side is "+") is settled in the NVDA test, since the platform guides disagree for Hebrew.
12. **Quiet chrome.** One filled button style, accent only on the launcher, selected states and focus; neutrals carry everything else (accent under about 10% of the panel's area); at most one hairline between groups; no stacked shadows.
13. **Panel type is Hebrew-first and large enough.** Body text at least 15 px with line-height at least 1.4; the font stack does not start with Arial, whose Hebrew is the smallest measured. *Test: computed sizes in a panel dump; no Hebrew glyph in a fallback font.*
14. **Direction comes from language** (config, then `<html lang>`, then Hebrew), all layout uses logical properties, and only directional icons mirror; the accessibility figure, checkmarks and logo do not.
15. **Keyboard grammar is complete and shown.** Tab and arrows move, Enter/Space act, Escape closes a sub-view first and then the panel, focus returns to the launcher, and the panel lists its keys. No global single-key shortcuts; no browser keys overridden.
16. **The launcher stays the accessibility figure (H13), 56 px, 20 px from the corner on desktop and 16 px on phones plus safe-area,** becomes the close control in place when open, never animates or opens on its own, and keeps at least 3:1 against white, black and mid-grey host pages through a two-tone edge.
17. **Visitors can hide the launcher for the current session;** it returns on the next page load. Installers can choose side, offset and z-index.
18. **Reset can be undone** for as long as its confirmation is visible.
19. **Before the first interaction the widget adds only the launcher:** no timers, observers, greeting or network requests.

## 3. Colour and theme (P, S, B, A)

20. **One `tokens.json` (DTCG 2025.10 format) feeds both the site's `:root` and the panel's token block;** a small build script generates both, and a test fails on drift or raw hex outside the token block.
21. **Two token layers only:** about 10 primitives and about 14 role tokens (bg, surface, raised, fg, fg-muted, border, border-strong, focus, accent, on-accent, accent-soft, danger, ok, shadow). Components never use primitives.
22. **The installer's one accent colour generates the panel palette for light and dark.** Hue is kept; OKLCH lightness moves until text pairs reach 4.5:1 and non-text pairs 3:1. A prototype does this in 898 B gzip and passed 3,000 random colours. *Test: unit test over at least 1,000 random accents in both themes.* Whether the panel may visibly change a colour the installer chose is a **(decision)**.
23. **Dark mode follows the OS, on the site and in the panel, in CSS only** (no script, no toggle, no flash). The panel sets `color-scheme: light dark` and its tokens on an inner wrapper inside the shadow root so the host page's `color-scheme` cannot leak in (tested in Chrome 158: `color-scheme` and `light-dark()` inherit from the host unless the shadow tree sets its own, and `:host{all:initial}` resets it to `normal`, which would pin the panel to light colours; `@font-face` inside a shadow root is ignored, so fonts load from the document). Installers may override with `data-theme="auto|light|dark"`. No competitor in the category, global or Israeli, has a dark panel.
24. **Dark is designed, not inverted:** raised surfaces get lighter, surfaces are tinted near-black (never #000), text is off-white, body text aims at 7:1, the panel gets a faint 1 px light ring so its edge shows on dark hosts, and the brand accent gets its own dark value (cobalt #1e4fd8 measures 2.68:1 on dark and fails).
25. **Hover, focus and pressed are state layers** of the content colour (about 8%, 10%, 10%; disabled 38%), so any accent works; in `forced-colors` they become real outlines and borders.
26. **Focus is a visible `:focus-visible` ring of at least 2 px at 3:1,** on its own token rather than the accent, never animated, never hidden under a sticky header or the launcher.
27. **WCAG 2.x ratios are the pass/fail test.** APCA may be consulted at design time; its code is not bundled.

## 4. Motion (P, L, S, A)

28. **Nothing frequent animates.** Toggles, steppers and focus change instantly or with a colour fade of 100 ms or less. Only opening and closing the panel moves: enter at most 240 ms ease-out, exit at most 160 ms, interruptible, from the launcher's corner, no overshoot.
29. **Reduced motion means reduce, not remove:** movement and scaling go to zero, short fades (150 ms or less) and colour changes stay. The three stop paths (OS setting, on-page pause, the widget's motion control) all set the same tokens. Whether these short fades, and an opacity start when the panel opens, are allowed under H10 is round-2 question 17.
30. **No reveal-on-scroll, no `transition: all`, no animation of layout properties, no motion library.** Nothing on load starts invisible.
31. **Proposed tokens:** 100 / 160 / 240 ms, `cubic-bezier(0.2, 0, 0, 1)` for enter, an ease-in for exit, and at most one non-overshooting `linear()` spring.

## 5. Site and install flow (S, I, C)

32. **The homepage demo is a real, operable panel on a sample page,** not a looping animation (learning by doing beat checklists and tours in Superhuman's onboarding data).
33. **The first step is on the homepage:** the copyable `<script>` line and its copy button sit on the first screen at desktop and phone widths.
34. **/setup/ is short; reference lives below a clear "done" line or on its own page.** The "check it worked" heading starts within about 2,500 px at 1440 (today the page is about 10,100 px).
35. **A configurator builds the snippet** from the installer's own values (statement URL, coordinator name, phone, email, position, accent, language, pinned version) with no network, no submit and no stored data; empty fields are left out. No copy button ever puts sample values on the clipboard.
36. **A "check it worked" step follows the paste,** then a symptom-to-fix list (cache, editor vs published site, CSP, block themes, z-index).
37. **Platform tabs match each platform's current help pages,** with the check date recorded, and are linkable by URL hash.
38. **AI agents get a one-click prompt and an agent file:** a prompt card with its copy button outside any disclosure, and a Hebrew `/setup.md` with ask, install, verify and report-back sections, linked from `llms.txt`.
39. **Calm over coverage:** one H1 per page, at most two typefaces, one accent hue, one call-to-action label used everywhere, no section with more than one headline claim.
40. **Docs anatomy:** breadcrumb, H1, one-line summary that is also the meta description, contents list, sections, FAQ where real, next-step link, visible "last updated" date.
41. **Changelog** gets a date rail, one-line title per release and grouped added/improved/fixed lists, each entry linkable.

## 6. Type and brand (B, S)

42. **Hebrew face first in every stack;** total critical-path font weight at most 55 KB (today 65 KB). Rubik is now the gov.il typeface, which risks reading as a government service; the site moves away from Rubik (Yuval, 2026-12-06); Phase 4 shows three pairings.
43. **No italics in Hebrew, no negative tracking on Hebrew, no tracking on body or labels;** emphasis by weight. Hebrew body line-height 1.5–1.6, headings 1.05–1.2.
44. **Left-to-right runs** (code, versions, URLs, phone numbers, "SI 5568") are isolated with `dir="ltr"` or `<bdi>` and never break mid-name.
45. **The mark is designed at 16 px first** and shows "transparent" with a real knockout hole, not alpha, so it survives one-colour, forced-colors, print and dark. Three artworks only: colour, one-colour ink, one-colour white. (Today's pale segment measures 1.13:1 at favicon size and disappears.)
46. **Complete favicon set** with a dark-mode rule in the SVG, a 32 px `.ico`, apple-touch icon and light/dark `theme-color`.
47. **OG images legible at 300 px wide,** one per page type, rendered at build time, under 300 KB; Hebrew titles start and end in Hebrew.

## 7. Copy (C)

48. **Say the measured fact or say nothing; describe what the reader will see happen;** no adjectives scoring Shakuf (חכם, מתקדם, פשוט, מהיר).
49. **One term per thing,** fixed in a glossary (launcher, panel, feature, setting; "תוסף" only for Shakuf).
50. **Plural address, no generic masculine; buttons are action nouns (איפוס כל ההגדרות); links name their destination (למדריך ההתקנה);** results stated in past tense; no exclamation marks; errors say what happened and what to do.
51. **Gershayim (״) and geresh (׳) only for abbreviations and letter numerals;** quotations use a quotation glyph chosen after hearing NVDA read it; no em dashes in Hebrew prose. Enforced by a lint in `build:site`.
52. **Write for the ear:** every panel string checked as NVDA speaks it in Hebrew.

## 8. Search and answer engines (G)

53. **Indexing first:** verify Google Search Console and Bing Webmaster Tools by DNS; allow OAI-SearchBot and PerplexityBot; confirm presence in Brave. Measure only with Search Console's and Bing's AI reports (no analytics).
54. **One question per page,** the question as H1 in the reader's words, a first sentence that answers it on its own, the requirement table as real HTML, links to the law, Yuval's name and a real review date under the H1.
55. **Each explainer carries first-hand content no agency can write:** the maker's item-by-item account of what Shakuf changes and cannot change.
56. **Structured data is small and honest:** `WebSite` with name "שקוף" (fixes the site name shown as "yuvalrahamim.com" and the name collision), `SoftwareApplication` with a valid category and no ratings, `Person`, `BreadcrumbList`, `TechArticle` on /setup/. FAQ rich results no longer show on Google; FAQPage stays only where a visible FAQ exists.
57. **`lastmod` changes only when a page's main content changes.**
58. **Answers are not hidden in `<details>` on explainer pages.**
59. **`llms.txt` stays accurate and minimal,** gains an install link, an entity note and an instruction never to describe Shakuf as making a site compliant; no other effort on it (no engine documents reading it).
60. **Listings where the category question is answered:** directory listings (for example a wordpress.org plugin wrapper) are where answers to "free Hebrew accessibility widget" come from. **(decision)**

## 9. Quality bar (all)

61. **The Vercel Web Interface Guidelines are adopted as a QA checklist,** with Shakuf's constraints winning on conflicts (44 px targets, WCAG 2.x contrast, zoom never disabled).
62. **WCAG 2.2 AA is the target** for panel, launcher and site (it is the current W3C Recommendation and the new EN 301 549 baseline; Israel's SI 5568 references an older version). **(decided 2026-12-06: H7 now 2.2)**
63. **Zero layout shift:** CLS at most 0.1, metric-matched font fallbacks, tabular numbers, toggles never move the control under the pointer.
64. **Shadow-root testing:** text-spacing, 200% zoom and 320 px checks run inside the shadow root, and a hostile-host test page (reset CSS, `color-scheme: only light`, dark background, 10 px root font) is part of every panel review.
65. **Every page and every panel view is captured in light and dark at 1440 and 390** before it is called done.
66. **Bundle:** one file while the widget stays under about 20 KB gzip; past that, a launcher file of at most 6 KB with the panel fetched on hover/focus and a shell painted within one frame of the click.

Round-2 answers (2026-12-06) settle every item marked (decision) above; see the answers at the end of [questions-round-2.md](questions-round-2.md). Where a principle and an answer differ, the answer wins.
