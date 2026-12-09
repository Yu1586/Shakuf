# Decision log

Newest first. Each entry: date, decision, who decided, why, what it affects.

## 2026-12-09 · Release 0.5.0 without the NVDA test; maximum disclaimers; /law/ out of draft

Yuval: "file the NVDA test for later". This overrides H12 (NVDA before a new panel ships) by his decision; the test is filed on the Robells board, with the script in `after/phase8/nvda-script.md`.
On /law/: "i dont have a lawyer… i rather be safe then sorry… claim no responsibility whatsoever". So: full as-is / no-liability / sole-responsibility / not-legal-advice / indemnity terms on /terms/, short versions on every public surface, and /law/ reduced to statements that quote or closely paraphrase its primary sources under a prominent not-legal-advice box. With that, /law/ leaves draft (the four draft steps reversed). No claim anywhere that these texts protect anyone.
Then: version 0.5.0, changelog dated 9 בדצמבר 2026, merge to main, Yuval publishes to npm (web 2FA), push main (Cloudflare deploys), IndexNow.

## 2026-12-07 · Em dashes removed from screen-reader names

Yuval: "fix the em-dash labels too". Stepper buttons now read "הגדלה, גודל טקסט" (comma, visible word first so the name starts with the visible label), links opening a new tab "…, נפתח בכרטיסייה חדשה", landmark list items "ניווט: ראשי". The three copy-lint allowlist entries for them are removed (one entry left: a quoted 0.4.1 announcement in the changelog). Tests updated; 405 pass; size unchanged at 21.15 KB.

## 2026-12-07 · Final report decisions 2, 4 and 5

Yuval: "approve 2, 4 and keep inline mode".
- **2:** `infoMissing` shortened in both packs to "פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה." / "No accessibility statement or coordinator details are set on this site." The legal sentence is gone, and so are its two copy-lint allowlist entries. Size 21.26 → 21.15 KB, updated on every page and doc.
- **4:** approved: the hide toast and the phone sheet close when focus moves to the page; below about 550 px of height the sheet keeps at least 300 px.
- **5:** inline mode (`data-inline`) stays as an installer option in 0.5.
Still open: NVDA (release gate), `/law/` wording, the panel's em-dash labels and title.

## 2026-12-07 · Bytes logged (H8)

Widget size per step: spike 20.19 KB; Phase 6 rebuild 20.25 KB; plus inline mode 20.77 KB (+0.52 KB, includes the motion bridge, whose own cost the spike measured at 47 B gzip); Phase 7 strings 20.75 KB (−0.02 KB); Phase 8 fixes 21.26 KB (+0.51 KB: focus-cover for sticky headers, the phone sheet closing on page focus, the short-screen floor, the toast closing on page focus, `data-z-index`, the early live region). 0.74 KB left under 22 KB.

## 2026-12-07 · Phase 8 fixes

Applied after the three Phase 8 test reports (`after/phase8/widget.md`, `site.md`, `constraints.md`, `copy-review.md`); the full list is `after/phase8/fixes.md` (local). Nothing was committed, bumped, published, deployed or sent to IndexNow.

- **H7 blockers fixed in the widget.**
  - Focus-cover no longer scrolls an element under a host's sticky header. It checks `scroll-padding-top` before the scroll and probes with `elementFromPoint` after it, undoing the scroll if a host bar is on top.
  - The phone sheet closes whenever a page element takes focus.
  - The hide toast closes when focus moves to the page. **design-system.md §7.13 is amended** to say so; it used to say focus moving away does not close it, which conflicted with H7.
  - The phone sheet keeps a usable height on short screens.
- **Sheet trade-off (decided by Claude within H7, Yuval may overturn).** Below about 550 px of height (400% zoom), "leave 250 px of page" yields to a floor of `min(100dvh − 16px, 300px)`, so the menu is always reachable. Below 400 px the menu's header and tabs scroll with it, as in 0.4.2. On those screens the page behind is mostly hidden while the menu is open; it returns when the menu closes. Documented in design-system.md §7.3.
- **z-index option built** (principle 17, decided at the Phase 3 gate, never built until now): `data-z-index` / `mount({ zIndex })`, an integer from 0 to 2147483647, default 2147483000, with a console warning on a bad value. Documented on /setup/reference/, setup.md, setup.en.md, README and llms.txt. Size: 21.26 KB gzip after all Phase 8 widget changes (+0.51 KB over 20.75).
- **Superseded: the Phase 3 "no iframe" rule for the hero demo.** The Phase 3 gate said the hero demo changes the whole page, with no container scope and no iframe. The 2026-12-07 scripted demo replaced it, so the rule no longer applies. The demo is an iframe with no `src` (its document is written by `home.js`), `inert` and `aria-hidden`. It changes only its own frame, and the real widget stays in the corner for the whole page. Recorded now because the 2026-12-07 entry reversed round-2 answer 6 without naming this rule.
- **`/law/` stays a draft** until Yuval approves its wording. It has `noindex`. It is out of `sitemap.xml` (and the sitemap generator), and `scripts/indexnow.mjs` will not send it. Its FAQPage JSON-LD is removed. Each place carries a comment saying the step is reversed when Yuval removes "טיוטה". Internal links to it stay.
- **Kept on purpose:** the widget's motion bridge (`html[data-motion]` → `.sk[data-motion=off]`) is a Phase 5 feature for host sites, not a leftover of the removed site pause button. Only the site's own dead `html[data-motion="paused"]` selector was removed.
- **Unsourced legal text** in README, NOTICE and DISCLAIMER.md now uses only the verified facts, in the wordings proposed in `after/phase8/constraints.md`. The widget's `infoMissing` string is unchanged: Yuval decides it.
- **Still open for Yuval:** `infoMissing`; the panel's em-dash aria-labels (N2) and the menu title against the glossary (N3); approving `/law/`; the NVDA test (H12, release gate); the version bump and changelog date at release.

## 2026-12-07 · Phase 7 accepted, Phase 8 started

Yuval: "move to phase 8". The three Phase 7 questions (remove "טיוטה" from `/law/`, the widget's `infoMissing` legal sentence, the npm README and panel em-dash labels) were not answered; they stay open and go into the final report. `/law/` stays draft. Phase 8 scope: full tests of widget and site (including after the demo resize, forced colours / Windows contrast themes, reduced motion, keyboard, hostile hosts, phones), a check of every hard constraint H1–H14, the NVDA test as far as it can be run here (otherwise a script for Yuval), fixes for what fails, and the final report.

## 2026-12-07 · Phase 7 built, at its gate

Built and checked by a fresh reviewer (2 blockers and 9 should-fixes found, all fixed). Glossary in `glossary.md` (the menu is "תפריט הנגישות"). Copy lint runs in `build:site` and fails on a hit; 7 allowlisted lines, each with a reason. Site and docs are written as if widget 0.5 is on npm, since the site deploys only after it; the changelog date `[תאריך השחרור]` is set at release. JSON-LD on every page; IndexNow key at the site root and `scripts/indexnow.mjs` (dry run unless `--send`, Yuval runs it after a deploy). `/law/` is now questions and answers, still "טיוטה"; a lint rule keeps its three facts identical to the shared partial. Open for Yuval: approve the `/law/` wording; keep or soften the widget's `infoMissing` legal sentence (predates Phase 7, not in the verified facts); the npm README and the panel's em-dash aria-labels are not yet under the rules. Release gate: the NVDA test (H12) in Phase 8 before deploy.

## 2026-12-07 · Phase 6 accepted, Phase 7 started

- **Decided by:** Yuval ("move to phase 7") after the smaller hero demo.
- **Phase 6 result:** widget 0.5 (20.77 KB, 373 tests, inline mode) and every site page rebuilt to the simple p1 design: Secular One headings, Noto Sans Hebrew body, short confident tone, a scripted pointer demo on a pharmacy sample with its own pause, no header pause, corner launcher on every page.
- **Phase 7 scope:** copy on every page and in the widget strings under the copy rules and tone B, a glossary, the copy lint wired into `build:site`, the share image redrawn, titles and descriptions, structured data, IndexNow, `llms.txt` and the setup files, and answer-ready wording for the legal question. `/law/` stays marked draft until Yuval approves its wording.

## 2026-12-07 · Homepage hero becomes a scripted demo; header pause removed

- **Said by:** Yuval: removed the hero's "משנה תצוגה. לא מתקן אתר." link; "remove עצירת תנועה button"; then "make the תפריט נגישות menu not actually working but just a demo, like a live demo of a website with a mouse interacting with it like an actual user", and replace the ceramics-class sample with "something more realistic and everyday".
- **Pause button:** removed from the header on every page. At that point the site had no animations, so nothing needed pausing; the accessibility statement was updated. H10's three stop paths now apply to the one animation the new demo adds: the OS setting, the demo's own pause button (WCAG 2.2.2 requires one for motion longer than 5 s) and the widget's stop-motion.
- **Hero:** a looping, non-interactive demo replaces the docked real panel: a pointer opens the panel on an everyday sample site and changes settings, and the page in the demo reacts. This reverses the Phase 2 answer (real panel instead of a loop) at Yuval's request. The real widget returns to its corner launcher on the homepage; the inline mode stays in the widget as an installer option.

## 2026-12-07 · Body font: Noto Sans Hebrew replaces Playpen and Assistant

- **Said by:** Yuval: "I don't like the playful font, we need to replace it", then "pick what fits the best" after a sheet of 8 body fonts under Secular One headings.
- **Picked by Claude:** Noto Sans Hebrew for all body text on every page (homepage included), replacing Playpen Sans Hebrew and Assistant. Reason: the largest and sturdiest letters at body sizes of the eight, which suits an accessibility product, and it sits well under Secular One. One body font site-wide.
- **Unchanged:** Secular One for headings, buttons and labels.

## 2026-12-07 · Simple homepage p1, short and confident tone

- **Decided by:** Yuval, on `directions/simple/` (p1, p2, p3, tones).
- **Layout:** the simplified homepage (five short parts: hero with the real panel docked beside a short sample, what visitors can change, "חשוב לדעת" with the law line, three install steps, a short footer). No ruled grid on any page; whitespace and soft surfaces separate.
- **Fonts:** p1. Secular One for headings, buttons and labels; Playpen Sans Hebrew for short homepage text. Long pages (setup, reference, law, terms, disclaimer, accessibility, changelog) use a plain print face for body text, because Playpen's Hebrew is cursive and slower to read at length. Fonts are self-hosted subsets; critical path ≤ 55 KB.
- **Tone:** B, short and confident ("האתר שלכם. התצוגה שלהם."). Very few words, still under the copy rules (impersonal, plural or neutral, no gershayim as quotes, no em dashes in Hebrew, no compliance claims).
- **Supersedes:** Heebo, the ruled grid, the lens and the dense v2 homepage layout. Turquoise stays the only colour; the warm white and sand surfaces are neutrals.
- **Next:** apply to every site page and update design-system.md to match.

## 2026-12-07 · Fonts: Playpen Sans Hebrew and Secular One

- **Decided by:** Yuval, from a sheet of 15 Hebrew fonts: "7 and 8" (Playpen Sans Hebrew, Secular One). None of the three earlier pairings (Fredoka; Suez One + Assistant; Bellefair + Noto Sans Hebrew) was liked, nor their wording or overall feel; the simpler structure was not rejected.
- **Next:** the simplified homepage in combinations of the two fonts, plus short samples of the opening in different tones, for Yuval to pick. Body-text readability of Playpen is checked, since this is an accessibility product.

## 2026-12-07 · Site feedback: too complex; language and fonts not great

- **Said by:** Yuval, after the density pass: "it's a bit too much, too complex, the language and fonts are also not so great."
- **What is too complex (his picks):** too many sections, too much text, the demo area (sample site + lens + docked panel together), and the ruled lines and grid.
- **What is wrong with the language (his picks):** too technical, stiff or formal, too long, and the message is not clear in five seconds.
- **Fonts:** Heebo is not working; show three pairings side by side on the same page.
- **Next:** a simplified homepage (fewer, shorter parts; warm plain Hebrew for site owners; a simpler demo; no ruled grid) in three font pairings, local mockups for Yuval to pick from before the site is changed. Copy rules and H1 still apply.

## 2026-12-07 · Hero: add an inline mode to the widget

- **Decided by:** Yuval, choosing "Add an inline mode to the widget" over keeping a card that opens the corner panel, or opening the panel on load.
- **Why it came up:** the panel is fixed to the screen corner, so the real widget could not sit docked in the hero's sample site as on the approved v2 page.
- **What it means:** a new widget option renders the panel inside a container the installer names, open and non-modal, with every setting still changing the whole page. It adds bytes to every install (must stay under 22 KB) and is a new installer-facing option to document.

## 2026-12-07 · Size spike: the redesigned widget fits

- **Measured:** a throwaway build with every decided feature is 20,677 B gzip (20.19 KB), against 16,617 today and the 22 KB limit (H8). Three safe savings bring it to 20,161 B. Production hardening is estimated at +150 to +400 B. Report in `spike/REPORT.md` (local).
- **Decided by Claude (technical, within approved decisions; Yuval may overturn):**
  - Adopt savings 1 to 3 (build-time short class and variable names, accent constants to 6 decimals, minified host styles); keep escaped Hebrew in the output (UTF-8 output needs UTF-8 serving on self-hosts).
  - Browser floor for the widget: Safari 14.1, Chrome 88, Firefox 85 (what the design already needs); CSS built with those targets.
  - CSS stays inside the one JS file; the build fails if `dist/` contains a `.css` file. `scripts/size.mjs` budget moves from 17 to 22 KB.
  - Focus-cover: if collapsing to the header still covers the focused element, the card hides until focus returns to it (launcher stays expanded).
  - Focus targets: toast → its undo button; after reset → "ביטול האיפוס"; after undo → reset; Escape on the hide toast → focus goes to where it was before the panel opened.
  - During the undo window the footer shows only the done line and undo (as in the specimen). The contrast chip reads "ניגודיות גבוהה" (no repeated name). The text-size description stays.

## 2026-12-07 · Phase 5 gate approved

- **Decided by:** Yuval ("Go"), after the specimen screenshots.
- **Approved:** [design-system.md](design-system.md) with the 2026-12-07 answers.
- **Next:** Phase 6 rebuild on `redesign/phase-1`, in this order: a bundle size spike and characterisation tests of today's widget first, then the widget, then the site. Nothing is published or deployed.

## 2026-12-07 · Phase 5 open questions answered

- **Decided by:** Yuval, on the questions in [design-system.md](design-system.md) §11 after the independent review (28 findings, all fixed).
- **Bundle:** H8 raised from about 20 KB to about 22 KB gzip, one file, so undo, focus-cover and hide-for-visit all stay. Measured projection 19.2 to 21.5 KB (worst case 26.6); a size spike comes before the Phase 6 panel rebuild and every added KB is logged.
- **Default accent:** turquoise #007C80 instead of blue #0B5FFF, with a changelog note for installs that never set a colour.
- **Launcher:** rounded tile (16 px corners) in the installer's colour with a two-tone white and ink ring, instead of the disc.
- **Every other recommendation accepted as written** (§11 Q1, Q2, Q5 to Q15): blue focus ring kept; errors in ink with ✕, no red; focus-cover (scroll, then flip side, then collapse); full-height side card on short screens; tabs and layer chips replace jump chips (NVDA test decides); announcements add the position; disclaimer 15 px always present; hide-for-visit in sessionStorage until the tab closes, the host's last show or hide call wins; panel in px; site drops JetBrains Mono; the ten small behaviour changes in Q13; no install-count placeholder until a source exists; host box unhideable.

## 2026-12-06 · Phase 4 gate approved

- **Decided by:** Yuval ("Looks right") on `directions/c-premium/v2-light.html`.
- **Direction for the rebuild:** C "layers", homepage v2: Heebo variable, a ruled grid of thin lines instead of boxed cards, the hero as words plus the install line over a real-size sample site with the panel docked in its corner and a lens; site light only; turquoise and neutrals only; the logo as it is; the panel light and dark following the visitor's OS.
- **Next:** Phase 5, the design system, built from that page.

## 2026-12-06 · Site light only, one colour

- **Decided by:** Yuval: "Let's do one color. Keep it light." Clarified: the site has only a light theme; the widget panel still follows the visitor's OS (light or dark); turquoise is the only colour.
- **Changes:** this reverses round 1's "dark theme following the OS" for the site only. The yellow limitation band and the yellow "does not do" cell go; the limitation note keeps its prominence with weight and a turquoise rule. Turquoise plus neutrals everywhere on the site.
- **Built:** `directions/c-premium/v2-light.html` (local).

## 2026-12-06 · Phase 4 premium pass: v2 chosen

- **Decided by:** Yuval, looking at the three homepage tops: "Second picture looks the best."
- **Chosen (v2):** Heebo variable (300 to 900) for the whole site, about 42 KB of fonts on the critical path; a visible grid of thin ruled lines instead of boxed cards; the hero is words and the install line on top, then a real-size sample website with the panel docked in its corner as on a real site, and a lens that shows that site "through the layer" with the visitor's settings applied.
- **Not chosen:** v1 (Secular One and Assistant, ruled 12-column grid) and v3 (Frank Ruhl Libre and Noto Sans Hebrew, editorial sheets). Claude had recommended v3 with v2's stage; Yuval preferred v2 as a whole.
- **Dark brand colour (panel only, see the entry above):** turquoise, as in Yuval's round-3 pick (combo-t); the mint variant is dropped.
- **Next:** Phase 4 gate, then Phase 5 (design system) builds tokens, type scale and components from v2.

## 2026-12-06 · Phase 4 round 3 feedback: "still feels off and cheap"

- **Said by:** Yuval, on the combined palette (turquoise light, near-black dark).
- **Claude's read:** the page has drifted into a generic template (identical bordered cards, cramped hero with miniature mockups, gimmicky offset button shadows), the layers idea has faded, and the type is weak (single-weight Secular One, thin Assistant).
- **Next:** a fresh senior designer builds three homepage variants in `directions/c-premium/` that keep every locked decision (logo, colours, layers idea, real-panel hero) and differ in typography, composition and how the layers appear, so Yuval can point at what feels premium.

## 2026-12-06 · Phase 4 round 3: colour picked

- **Decided by:** Yuval: "I like the טורקיז רענן logo and its white theme, and נייר ועלה ירוק dark theme."
- **Light theme:** Fresh turquoise as built (turquoise logo, clean white, one sunny yellow).
- **Dark theme:** Paper & one green's neutral near-black surfaces. Open: whether the dark brand stays turquoise (one brand hue, Claude's recommendation) or uses paper's emerald; both variants built for him to compare.

## 2026-12-06 · Phase 4 round 2: colours rejected, no purple

- **Decided by:** Yuval ("I don't like the colours"; all three round-2 palettes are wrong).
- **Direction for colour:** no purple anywhere (the wordmark's coloured ק takes the new brand colour; its shape stays). Mood: "fresh and bright" and "calm and natural" (clean light surfaces, fresh green/turquoise or muted sage/slate).
- **Next:** round 3 builds five palettes in that space, switchable on every page, plus a one-page comparison sheet.

## 2026-12-06 · Phase 4 round 1: direction C chosen, to be refined

- **Decided by:** Yuval: "C is the direction and I really like the logo, but something feels a bit sloppy and not professional. Professional doesn't necessarily mean serious and not lively or character, but something feels off; maybe also the colours are not the best and it feels a bit overwhelming."
- **Keeps:** direction C "שכבות" (layers, transparency as visual language, lively, with character) and its mark.
- **Round 2 fixes:** whatever reads as sloppy or unprofessional (diagnosed first by a fresh critic), a calmer overall density, and better colours. Professional here means precise and controlled, not serious or lifeless.
- **A and B:** kept as reference; individual ideas may be borrowed if they help C.

## 2026-12-06 · Phase 3 gate approved, Phase 4 started

- **Decided by:** Yuval (gate questions).
- **Live problems: no patch now.** The seven live problems in [audit-summary.md](audit-summary.md) ship with the rebuild, not as a 0.4.x patch. (Claude recommended patching first; the host-CSS leak affects every 0.4.2 install and the WCAG 2.1 claim is a public factual error until then.)
- **44 px targets apply to the site too** (H7 extended).
- **Bundle ceiling: about 20 KB gzip, one file** (H8 updated). No lazy second file.
- **Hero demo changes the whole page:** the visitor's choice applies to the site they are on; no container scope, no iframe.
- **Installers get a z-index option;** /setup/'s "never `data-z-index`" text changes.
- **Hover movement is site animation under H10:** it stops by all three paths (colour changes may stay).
- **/terms/ stays impersonal:** "the project" / "שקוף" as the subject, no named person.
- **How Phase 4 runs:** three agents, one direction each (A "מסמך" civic editorial, B "מכשיר" precise instrument, C "שכבות" bold layers), each building a token board, homepage, panel states, install page with configurator, one legal explainer and a rationale. Mockups stay local (gitignored) until Yuval picks; a fresh critic checks all three against the constraints before he sees them.

## 2026-12-06 · Phase 3 audit done, at gate

- **Decided by:** Claude (proposal); waits for Yuval.
- **Output:** [audit-summary.md](audit-summary.md): 198 findings, 14 S1 merging into 8 problems, 7 of them live today (panel unreadable under ordinary host CSS; SI 5568 stated as WCAG 2.1; law table reading as partial compliance; unsourced legal mechanics; false claims in the accessibility statement; pause control misses two animations; copy button pastes placeholder contact details).
- **Verification:** all 14 S1 re-checked by a fresh agent (12 confirmed, 2 partly); 27 S2/S3 sampled by another (all reproduced; 2 severities one level high; 2 S2s are planning inputs).
- **Proposed:** fix the live problems in a small patch on a separate branch from `main` before the redesign ships; Yuval decides.

## 2026-12-06 · Phase 2 approved, Phase 3 (audit) started

- **Decided by:** Yuval ("go ahead").
- **How Phase 3 runs:** nine audit agents, one dimension each, sharing `audit/_BRIEF.md` (local). Every finding needs evidence (file:line, measurement, screenshot or quote) and cites a principle, constraint or WCAG 2.2 criterion. Severity S1–S4, effort S/M/L. Local server and three test hosts (hostile CSS, plain English, dark Hebrew) in `audit/_tools/`. Fresh agents verify a sample of findings before the gate. Nothing in `site/` or `widget/` changes in this phase.

## 2026-12-06 · Round-2 answers (Yuval)

Full list at the end of [questions-round-2.md](questions-round-2.md). What they change:

- **Panel:** non-modal (no focus trap); target WCAG 2.2 AA (H7 updated); accent colours adjusted for contrast and shown live on /setup/; new: undo after "reset all" and hide-launcher-for-session; no custom launcher replacement (H13 stands).
- **Site:** a real working panel replaces the hero loop; /setup/ splits into install and reference pages; Hebrew `/setup.md` plus a machine-facing English file; move away from Rubik.
- **Search:** IndexNow yes; AI training crawlers allowed; wordpress.org plugin later.
- **Copy:** impersonal voice (neither "אנחנו" nor first person); neutral/plural H1; proper quotation marks; copy lint in `build:site`.
- **Motion:** H10 clarified: short fades and colour changes may run when stopped; panel and popovers may open from opacity 0; site content never does.

## 2026-12-06 · Phase 2 research done, at gate

- **Decided by:** Claude (proposal); waits for Yuval's approval.
- **Output:** 22 local reports with dated sources, a local gallery (`research/index.html`), 66 principles in [principles.md](principles.md), 17 questions in [questions-round-2.md](questions-round-2.md).
- **Checks:** a fresh agent re-fetched 66 cited claims (59 supported, 4 partly, 2 unreachable, 0 unsupported; 11 reports grade A, 11 grade B). A second fresh agent tested 16 key claims: 12 confirmed, 2 partly, 1 unverifiable (UN logo licence), 1 wrong (Karantina is by Rony Koch, not Yanek Iontef; `site/style.css:40` carries the wrong credit and is fixed in the rebuild).
- **Corrections applied to principles:** Commission FAQ cited at its new address; shadow-DOM `color-scheme` behaviour now stated from a Chrome 158 test; H10 reading moved to question 17.

## 2026-12-06 · Phase 1 gate approved, Phase 2 started

- **Decided by:** Yuval ("yes, start phase 2").
- **How Phase 2 runs:** 22 research agents, one per product or topic, all on public pages only (no sign-ups). Shared brief and an inspect tool (screenshots, light/dark, measured CSS) live in `research/` (gitignored). Products: Linear, Notion, Jira/Atlassian DS, Monday/Asana, ClickUp/Todoist/Google Tasks (Material 3), Stripe, Vercel/Geist, Raycast/Superhuman, Figma. Topics: global overlays, Israeli widgets, embedded-widget craft, install/onboarding flows, premium-vs-cheap rules, design systems and tokens, a11y standards, SEO, GEO, copy and voice, Hebrew/RTL, motion and dark mode, brand identity.
- **Why the category agents:** Yuval does not know the competitors, so the widget agents capture their open panels for him to react to.

## 2026-12-06 · Round-1 answers (Yuval)

Full answers under each question in [questions-round-1.md](questions-round-1.md). What they change:

- **Everything from earlier rounds is open** (E1 to E6 in [constraints.md](constraints.md)): style, fonts, hero drawing, nav, all can be replaced.
- **Dark theme** for the site and the panel, following the OS setting.
- **Bundle limit** may rise as far as the panel needs, with every KB justified (was a hard 17 KB ceiling).
- **Panel structure may change now.** The Hebrew NVDA test checks the new panel before it ships (was: no structural change before the test).
- **Name stays שקוף**, logo is open. The launcher on host sites keeps the accessibility figure.
- **Domain stays** `shakuf.yuvalrahamim.com`. **Languages stay** Hebrew + one English page.
- **Proof:** only public install counts. No named sites, no testimonials.
- **Explainer pages** (Regulation 35, "is a widget enough", SI 5568) are part of Phase 7; lawyer-dependent parts wait.
- **Measurement:** Search Console and Bing by DNS. No analytics.
- **Public repo:** only design docs and decisions go into git. Research, audit and screenshots stay local, gitignored.
- **Devices:** none beyond this PC; emulation plus Windows browsers. **Reviewer:** Yuval only.
- **Success** = the cited answer on the Israeli law, Yuval's reputation, the honest-tool standard. All five reader groups matter, unranked.
- **Competitors and craft references:** no prior opinion. Phase 2 must present them visually so Yuval can react, not ask him to name favourites.

## 2026-12-06 · Redesign work lives on branch `redesign/phase-1`

- **Decided by:** Claude, per the brief ("dedicated branch, small reviewable commits, no merge or deploy without approval").
- **Why:** `main` is what Cloudflare Pages deploys. Nothing on this branch is pushed or merged without Yuval's approval.

## 2026-12-06 · The brief applies to Shakuf, adapted

- **Decided by:** Yuval, answering "which project is this brief for?" (options were Robells, Shakuf adapted, or both). Answer: Shakuf, adapted.
- **Why it was asked:** the brief describes a task-management SaaS (sign-up, sidebar, console, Linear/Jira as competitors), which matches Robells, not Shakuf.
- **Affects:** every phase. The mapping is in [00-scope.md](00-scope.md). Earlier design decisions (direction "בהיר", Karantina, widget-in-hero, all-Hebrew site) are open for review; the round-1 questions ask how far.
