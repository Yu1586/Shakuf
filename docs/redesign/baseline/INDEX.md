# Redesign baseline ("before") screenshots

187 shots, 37.3 MB, JPEG quality 75, taken 2026-12-06T09:40:41.666Z from branch `redesign/phase-1` (commit 6e8453e) with headless Chrome 158. Failures: none.

## How to take the matching "after" set

From the repo root, with Node 22+ and Google Chrome installed (no npm packages needed):

```sh
node docs/redesign/baseline/capture.mjs --out docs/redesign/after
```

Options: `--quality <n>` (default 75, same as this set), `--chrome <path to chrome.exe>` (default `C:\Program Files\Google\Chrome\Application\chrome.exe`, or `$CHROME`), `--repo <root>`, `--only <regex>` to retake just the files whose path matches (merges into the existing `manifest.json`). It takes about 6 minutes. The script serves `site/` itself on a random port (directories serve `index.html`, unknown paths serve `404.html` with status 404), so run `npm run build:site` first if the partials changed. It writes `site/`, `widget/` and `manifest.json` into the output folder; this INDEX.md was then written by hand from the manifest plus notes after looking at the images.

## How the shots were taken

- Every shot is a fresh navigation with the origin's localStorage cleared first, then: load event, `document.fonts.ready`, wait for `window.shakuf`, 800 ms settle, the state setup, 500 ms settle, capture.
- Viewport height is 900 everywhere. 375 is emulated as a phone (`mobile: true`, touch, Android Chrome UA); 768 and up are desktop. Device scale factor 1.
- **Reduced motion is ON for every shot** (`prefers-reduced-motion: reduce`) so the 16 s hero loop does not make the baseline flaky, except: the four `hero-motion-*` frames (motion on, every animation paused via the Web Animations API at 0/4/8/12 s into the loop), the two `motion-paused` shots (the page's pause control is hidden under reduced motion) and `feature__stop-motion`. A side effect: the header's "עצירת תנועה" button is hidden in all reduced-motion shots; see the hero frames for the header as most visitors see it.
- "full page" shots use `captureBeyondViewport`. Fixed elements (the widget launcher) are painted once, at their viewport position relative to the top of the page, so the launcher shows up around y=840 in the middle of the hero on full-page shots; that is a capture artefact, not a layout bug. Pages no taller than the viewport (404) are taken as plain viewport shots because Chrome shifted those sideways.
- Focus shots: Tab pressed N times via `Input.dispatchKeyEvent`, viewport capture. The note column names the focused element (the first four stops are all in the header).
- Every UI click (phone menu, pause control, launcher, section chips, nav list buttons) is a real mouse press via `Input.dispatchMouseEvent`, not a scripted `.click()`. A scripted click makes Chrome treat the focus that follows as `:focus-visible`, which paints focus rings a mouse user never sees. Pointer is then parked at the bottom-left corner.
- The panel is opened by clicking the launcher; sections and lists by clicking the panel's own chips and list buttons inside `#shakuf-root`'s shadow root. Features are set with `window.shakuf.setPrefs()`. Panel shots are viewport shots. Scrollbars are hidden (`--hide-scrollbars`), so inner scroll areas show no scrollbar.
- Feature shots: one feature at a time on `/` at 1280, panel closed, full page, except `focus-highlight` (Tab x3 first), `big-cursor` and `reading-guide` (mouse moved to mid-viewport first), which are viewport shots.

## Not captured / N/A

- `<details>` exist only on `/` (1) and `/setup/` (8); the "all open" state is not applicable to the other pages.
- The phone menu exists only at 760 px and below, so it is shot at 375 only (768 already shows the full nav).
- The motion pause control only exists on `/` (`body.has-motion`) and only without reduced motion.
- The `.info-missing` block cannot render on this site: both `/` and `/en/` set `data-statement-url`, so the "info" section shows the statement link instead. The served HTML was deliberately not altered to force it.
- Big cursor: headless screenshots do not include the mouse cursor, so `feature__big-cursor` looks like the default page.
- Hide images: the homepage has no `<img>` content, so `feature__hide-images` shows no change.

## Things that look odd (summary)

See the Notes column for where each one shows up. Judged from viewport shots where it matters: full-page shots paint the fixed launcher at y≈840 (see above), so that launcher position does not count as an overlap.

1. **Dark mode: no reaction at all.** All eight `*__1280__dark` shots are byte-identical to the matching light ones.
2. **Two accessibility panels on screen at once (home).** The hero's static mock of the panel, with its own launcher, stays on screen beside the real panel whenever that is open, at 1280 and 375. At 375, with the panel closed, the mock's blue title bar peeks in at the bottom of the first screen and reads like a real UI bar (`widget/home__375__launcher-closed`).
3. **The fixed launcher covers content on phones.** It sits over the end of text lines at 375: the hero disclaimer (`home__375__motion-paused`), the footer disclaimer (`404__375__menu-open`), and the changelog body (`changelog__375__menu-open`).
4. **In the English panel the chip row wraps.** At both 1280 and 375 "Site" drops to its own full-width second row, so the sticky header takes about 50 px more height than in Hebrew.
5. **The headings list clips a wrapped item mid-line.** `.nav-list` is a 240 px inner scroll box. On `/` (10 headings) the last visible long heading is cut through its second line. With scrollbars hidden in these shots, nothing signals that there is more.
6. **The panel body is short on a phone.** At 375 only about 360 px of controls are visible between the sticky chips and the footer (the reset button plus the disclaimer, about 180 px).
7. **Forced colours: the launcher loses its button shape.** The circle disappears, leaving a bare glyph over page text at the bottom corner. The hero's decorative blue and black shapes keep their colours.
8. **High contrast: the comparison table's icons lose their meaning.** The ✗ and ✓ icons all render as plain white dots, so only the text carries the yes/no meaning.
9. **Invert: the semantic colours flip.** Red "no" turns cyan and the green "yes" row turns dark purple. This is expected for a colour inversion, but it is worth knowing for the redesign.
10. **Text size 4 at 1280.** The hero H1 wraps to three lines. The hero's mock panel overlaps the mock "sample page" card more; that card's last text line runs under the mock panel, which also happens mid-loop at 8 s and 12 s.
11. **The changelog is one very long page.** It is about 10,700 px at 1280 and longer on phones. Its only in-page link is the skip link: there is no version index or table of contents.
12. **The phone menu items are shrink-wrapped.** Each link is a pill as wide as its text, so the open menu is a ragged stack of different widths.
13. **Site-wide narrow text column** (an observation, not a bug). Page content sits in a centred `.wrap-text` measure while the header spans the wide `.wrap`. At 1280/1920 the H1 starts well inside the brand's edge on every inner page, and on the near-empty 404 it looks unanchored.

| File | Page | Width | State | KB | Notes |
|---|---|---|---|---|---|
| [home__375__light.jpg](site/home__375__light.jpg) | home | 375 | light, reduced motion, full page | 312 | The hero shows a static mock of the panel with its own launcher (see odd #2 for when it competes with the real one). |
| [home__768__light.jpg](site/home__768__light.jpg) | home | 768 | light, reduced motion, full page | 362 | The hero shows a static mock of the panel with its own launcher (see odd #2 for when it competes with the real one). |
| [home__1280__light.jpg](site/home__1280__light.jpg) | home | 1280 | light, reduced motion, full page | 396 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. The hero shows a static mock of the panel with its own launcher (see odd #2 for when it competes with the real one). |
| [home__1920__light.jpg](site/home__1920__light.jpg) | home | 1920 | light, reduced motion, full page | 423 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. The hero shows a static mock of the panel with its own launcher (see odd #2 for when it competes with the real one). |
| [setup__375__light.jpg](site/setup__375__light.jpg) | setup | 375 | light, reduced motion, full page | 341 |  |
| [setup__768__light.jpg](site/setup__768__light.jpg) | setup | 768 | light, reduced motion, full page | 827 |  |
| [setup__1280__light.jpg](site/setup__1280__light.jpg) | setup | 1280 | light, reduced motion, full page | 870 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [setup__1920__light.jpg](site/setup__1920__light.jpg) | setup | 1920 | light, reduced motion, full page | 928 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [changelog__375__light.jpg](site/changelog__375__light.jpg) | changelog | 375 | light, reduced motion, full page | 1186 | One very long page (about 10.7k px at 1280); the only in-page link is the skip link (odd #11). |
| [changelog__768__light.jpg](site/changelog__768__light.jpg) | changelog | 768 | light, reduced motion, full page | 1336 | One very long page (about 10.7k px at 1280); the only in-page link is the skip link (odd #11). |
| [changelog__1280__light.jpg](site/changelog__1280__light.jpg) | changelog | 1280 | light, reduced motion, full page | 1404 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. One very long page (about 10.7k px at 1280); the only in-page link is the skip link (odd #11). |
| [changelog__1920__light.jpg](site/changelog__1920__light.jpg) | changelog | 1920 | light, reduced motion, full page | 1480 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. One very long page (about 10.7k px at 1280); the only in-page link is the skip link (odd #11). |
| [disclaimer__375__light.jpg](site/disclaimer__375__light.jpg) | disclaimer | 375 | light, reduced motion, full page | 249 |  |
| [disclaimer__768__light.jpg](site/disclaimer__768__light.jpg) | disclaimer | 768 | light, reduced motion, full page | 271 |  |
| [disclaimer__1280__light.jpg](site/disclaimer__1280__light.jpg) | disclaimer | 1280 | light, reduced motion, full page | 315 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [disclaimer__1920__light.jpg](site/disclaimer__1920__light.jpg) | disclaimer | 1920 | light, reduced motion, full page | 332 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [terms__375__light.jpg](site/terms__375__light.jpg) | terms | 375 | light, reduced motion, full page | 324 |  |
| [terms__768__light.jpg](site/terms__768__light.jpg) | terms | 768 | light, reduced motion, full page | 351 |  |
| [terms__1280__light.jpg](site/terms__1280__light.jpg) | terms | 1280 | light, reduced motion, full page | 393 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [terms__1920__light.jpg](site/terms__1920__light.jpg) | terms | 1920 | light, reduced motion, full page | 440 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [accessibility__375__light.jpg](site/accessibility__375__light.jpg) | accessibility | 375 | light, reduced motion, full page | 185 |  |
| [accessibility__768__light.jpg](site/accessibility__768__light.jpg) | accessibility | 768 | light, reduced motion, full page | 202 |  |
| [accessibility__1280__light.jpg](site/accessibility__1280__light.jpg) | accessibility | 1280 | light, reduced motion, full page | 225 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [accessibility__1920__light.jpg](site/accessibility__1920__light.jpg) | accessibility | 1920 | light, reduced motion, full page | 253 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [en__375__light.jpg](site/en__375__light.jpg) | en | 375 | light, reduced motion, full page | 246 |  |
| [en__768__light.jpg](site/en__768__light.jpg) | en | 768 | light, reduced motion, full page | 267 |  |
| [en__1280__light.jpg](site/en__1280__light.jpg) | en | 1280 | light, reduced motion, full page | 297 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [en__1920__light.jpg](site/en__1920__light.jpg) | en | 1920 | light, reduced motion, full page | 321 | The launcher painted mid-hero at about y=840 is a full-page capture artefact. |
| [404__375__light.jpg](site/404__375__light.jpg) | 404 | 375 | light, reduced motion, full page | 38 |  |
| [404__768__light.jpg](site/404__768__light.jpg) | 404 | 768 | light, reduced motion, full page | 45 |  |
| [404__1280__light.jpg](site/404__1280__light.jpg) | 404 | 1280 | light, reduced motion, full page | 52 | The content column is narrower than the header grid, which is site-wide (odd #13); on this near-empty page it looks unanchored. |
| [404__1920__light.jpg](site/404__1920__light.jpg) | 404 | 1920 | light, reduced motion, full page | 58 | The content column is narrower than the header grid, which is site-wide (odd #13); on this near-empty page it looks unanchored. |
| [home__1280__dark.jpg](site/home__1280__dark.jpg) | home | 1280 | prefers-color-scheme: dark, reduced motion, full page | 396 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [setup__1280__dark.jpg](site/setup__1280__dark.jpg) | setup | 1280 | prefers-color-scheme: dark, reduced motion, full page | 870 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [changelog__1280__dark.jpg](site/changelog__1280__dark.jpg) | changelog | 1280 | prefers-color-scheme: dark, reduced motion, full page | 1404 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [disclaimer__1280__dark.jpg](site/disclaimer__1280__dark.jpg) | disclaimer | 1280 | prefers-color-scheme: dark, reduced motion, full page | 315 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [terms__1280__dark.jpg](site/terms__1280__dark.jpg) | terms | 1280 | prefers-color-scheme: dark, reduced motion, full page | 393 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [accessibility__1280__dark.jpg](site/accessibility__1280__dark.jpg) | accessibility | 1280 | prefers-color-scheme: dark, reduced motion, full page | 225 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [en__1280__dark.jpg](site/en__1280__dark.jpg) | en | 1280 | prefers-color-scheme: dark, reduced motion, full page | 297 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [404__1280__dark.jpg](site/404__1280__dark.jpg) | 404 | 1280 | prefers-color-scheme: dark, reduced motion, full page | 52 | Byte-identical to the matching __1280__light shot: the site does not react to prefers-color-scheme (odd #1). |
| [home__375__menu-open.jpg](site/home__375__menu-open.jpg) | home | 375 | phone menu open | 37 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [setup__375__menu-open.jpg](site/setup__375__menu-open.jpg) | setup | 375 | phone menu open | 34 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [changelog__375__menu-open.jpg](site/changelog__375__menu-open.jpg) | changelog | 375 | phone menu open | 40 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). The fixed launcher covers the end of body or footer text lines (odd #3). |
| [disclaimer__375__menu-open.jpg](site/disclaimer__375__menu-open.jpg) | disclaimer | 375 | phone menu open | 37 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [terms__375__menu-open.jpg](site/terms__375__menu-open.jpg) | terms | 375 | phone menu open | 43 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [accessibility__375__menu-open.jpg](site/accessibility__375__menu-open.jpg) | accessibility | 375 | phone menu open | 38 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [en__375__menu-open.jpg](site/en__375__menu-open.jpg) | en | 375 | phone menu open | 45 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). |
| [404__375__menu-open.jpg](site/404__375__menu-open.jpg) | 404 | 375 | phone menu open | 43 | The menu pills are shrink-wrapped to their text, so the stack has a ragged edge (odd #12). The fixed launcher covers the end of body or footer text lines (odd #3). |
| [home__375__details-open.jpg](site/home__375__details-open.jpg) | home | 375 | all <details> open, full page | 333 |  |
| [home__1280__details-open.jpg](site/home__1280__details-open.jpg) | home | 1280 | all <details> open, full page | 420 |  |
| [setup__375__details-open.jpg](site/setup__375__details-open.jpg) | setup | 375 | all <details> open, full page | 850 |  |
| [setup__1280__details-open.jpg](site/setup__1280__details-open.jpg) | setup | 1280 | all <details> open, full page | 1246 |  |
| [home__375__focus-tab1.jpg](site/home__375__focus-tab1.jpg) | home | 375 | keyboard focus after Tab x1 | 43 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [home__375__focus-tab2.jpg](site/home__375__focus-tab2.jpg) | home | 375 | keyboard focus after Tab x2 | 42 | focused: a.brand "שקוף" |
| [home__375__focus-tab3.jpg](site/home__375__focus-tab3.jpg) | home | 375 | keyboard focus after Tab x3 | 42 | focused: button.nav-toggle "תפריט" |
| [home__375__focus-tab4.jpg](site/home__375__focus-tab4.jpg) | home | 375 | keyboard focus after Tab x4 | 42 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [home__1280__focus-tab1.jpg](site/home__1280__focus-tab1.jpg) | home | 1280 | keyboard focus after Tab x1 | 83 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [home__1280__focus-tab2.jpg](site/home__1280__focus-tab2.jpg) | home | 1280 | keyboard focus after Tab x2 | 83 | focused: a.brand "שקוף" |
| [home__1280__focus-tab3.jpg](site/home__1280__focus-tab3.jpg) | home | 1280 | keyboard focus after Tab x3 | 83 | focused: a "ראשי" |
| [home__1280__focus-tab4.jpg](site/home__1280__focus-tab4.jpg) | home | 1280 | keyboard focus after Tab x4 | 83 | focused: a "מדריך התקנה" |
| [setup__375__focus-tab1.jpg](site/setup__375__focus-tab1.jpg) | setup | 375 | keyboard focus after Tab x1 | 43 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [setup__375__focus-tab2.jpg](site/setup__375__focus-tab2.jpg) | setup | 375 | keyboard focus after Tab x2 | 43 | focused: a.brand "שקוף" |
| [setup__375__focus-tab3.jpg](site/setup__375__focus-tab3.jpg) | setup | 375 | keyboard focus after Tab x3 | 43 | focused: button.nav-toggle "תפריט" |
| [setup__375__focus-tab4.jpg](site/setup__375__focus-tab4.jpg) | setup | 375 | keyboard focus after Tab x4 | 43 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [setup__1280__focus-tab1.jpg](site/setup__1280__focus-tab1.jpg) | setup | 1280 | keyboard focus after Tab x1 | 56 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [setup__1280__focus-tab2.jpg](site/setup__1280__focus-tab2.jpg) | setup | 1280 | keyboard focus after Tab x2 | 56 | focused: a.brand "שקוף" |
| [setup__1280__focus-tab3.jpg](site/setup__1280__focus-tab3.jpg) | setup | 1280 | keyboard focus after Tab x3 | 56 | focused: a "ראשי" |
| [setup__1280__focus-tab4.jpg](site/setup__1280__focus-tab4.jpg) | setup | 1280 | keyboard focus after Tab x4 | 56 | focused: a "מדריך התקנה" |
| [changelog__375__focus-tab1.jpg](site/changelog__375__focus-tab1.jpg) | changelog | 375 | keyboard focus after Tab x1 | 55 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [changelog__375__focus-tab2.jpg](site/changelog__375__focus-tab2.jpg) | changelog | 375 | keyboard focus after Tab x2 | 55 | focused: a.brand "שקוף" |
| [changelog__375__focus-tab3.jpg](site/changelog__375__focus-tab3.jpg) | changelog | 375 | keyboard focus after Tab x3 | 54 | focused: button.nav-toggle "תפריט" |
| [changelog__375__focus-tab4.jpg](site/changelog__375__focus-tab4.jpg) | changelog | 375 | keyboard focus after Tab x4 | 54 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [changelog__1280__focus-tab1.jpg](site/changelog__1280__focus-tab1.jpg) | changelog | 1280 | keyboard focus after Tab x1 | 90 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [changelog__1280__focus-tab2.jpg](site/changelog__1280__focus-tab2.jpg) | changelog | 1280 | keyboard focus after Tab x2 | 90 | focused: a.brand "שקוף" |
| [changelog__1280__focus-tab3.jpg](site/changelog__1280__focus-tab3.jpg) | changelog | 1280 | keyboard focus after Tab x3 | 90 | focused: a "ראשי" |
| [changelog__1280__focus-tab4.jpg](site/changelog__1280__focus-tab4.jpg) | changelog | 1280 | keyboard focus after Tab x4 | 90 | focused: a "מדריך התקנה" |
| [disclaimer__375__focus-tab1.jpg](site/disclaimer__375__focus-tab1.jpg) | disclaimer | 375 | keyboard focus after Tab x1 | 47 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [disclaimer__375__focus-tab2.jpg](site/disclaimer__375__focus-tab2.jpg) | disclaimer | 375 | keyboard focus after Tab x2 | 47 | focused: a.brand "שקוף" |
| [disclaimer__375__focus-tab3.jpg](site/disclaimer__375__focus-tab3.jpg) | disclaimer | 375 | keyboard focus after Tab x3 | 46 | focused: button.nav-toggle "תפריט" |
| [disclaimer__375__focus-tab4.jpg](site/disclaimer__375__focus-tab4.jpg) | disclaimer | 375 | keyboard focus after Tab x4 | 46 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [disclaimer__1280__focus-tab1.jpg](site/disclaimer__1280__focus-tab1.jpg) | disclaimer | 1280 | keyboard focus after Tab x1 | 68 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [disclaimer__1280__focus-tab2.jpg](site/disclaimer__1280__focus-tab2.jpg) | disclaimer | 1280 | keyboard focus after Tab x2 | 68 | focused: a.brand "שקוף" |
| [disclaimer__1280__focus-tab3.jpg](site/disclaimer__1280__focus-tab3.jpg) | disclaimer | 1280 | keyboard focus after Tab x3 | 68 | focused: a "ראשי" |
| [disclaimer__1280__focus-tab4.jpg](site/disclaimer__1280__focus-tab4.jpg) | disclaimer | 1280 | keyboard focus after Tab x4 | 68 | focused: a "מדריך התקנה" |
| [terms__375__focus-tab1.jpg](site/terms__375__focus-tab1.jpg) | terms | 375 | keyboard focus after Tab x1 | 53 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [terms__375__focus-tab2.jpg](site/terms__375__focus-tab2.jpg) | terms | 375 | keyboard focus after Tab x2 | 52 | focused: a.brand "שקוף" |
| [terms__375__focus-tab3.jpg](site/terms__375__focus-tab3.jpg) | terms | 375 | keyboard focus after Tab x3 | 52 | focused: button.nav-toggle "תפריט" |
| [terms__375__focus-tab4.jpg](site/terms__375__focus-tab4.jpg) | terms | 375 | keyboard focus after Tab x4 | 52 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [terms__1280__focus-tab1.jpg](site/terms__1280__focus-tab1.jpg) | terms | 1280 | keyboard focus after Tab x1 | 67 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [terms__1280__focus-tab2.jpg](site/terms__1280__focus-tab2.jpg) | terms | 1280 | keyboard focus after Tab x2 | 67 | focused: a.brand "שקוף" |
| [terms__1280__focus-tab3.jpg](site/terms__1280__focus-tab3.jpg) | terms | 1280 | keyboard focus after Tab x3 | 67 | focused: a "ראשי" |
| [terms__1280__focus-tab4.jpg](site/terms__1280__focus-tab4.jpg) | terms | 1280 | keyboard focus after Tab x4 | 68 | focused: a "מדריך התקנה" |
| [accessibility__375__focus-tab1.jpg](site/accessibility__375__focus-tab1.jpg) | accessibility | 375 | keyboard focus after Tab x1 | 49 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [accessibility__375__focus-tab2.jpg](site/accessibility__375__focus-tab2.jpg) | accessibility | 375 | keyboard focus after Tab x2 | 48 | focused: a.brand "שקוף" |
| [accessibility__375__focus-tab3.jpg](site/accessibility__375__focus-tab3.jpg) | accessibility | 375 | keyboard focus after Tab x3 | 48 | focused: button.nav-toggle "תפריט" |
| [accessibility__375__focus-tab4.jpg](site/accessibility__375__focus-tab4.jpg) | accessibility | 375 | keyboard focus after Tab x4 | 48 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [accessibility__1280__focus-tab1.jpg](site/accessibility__1280__focus-tab1.jpg) | accessibility | 1280 | keyboard focus after Tab x1 | 60 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [accessibility__1280__focus-tab2.jpg](site/accessibility__1280__focus-tab2.jpg) | accessibility | 1280 | keyboard focus after Tab x2 | 60 | focused: a.brand "שקוף" |
| [accessibility__1280__focus-tab3.jpg](site/accessibility__1280__focus-tab3.jpg) | accessibility | 1280 | keyboard focus after Tab x3 | 60 | focused: a "ראשי" |
| [accessibility__1280__focus-tab4.jpg](site/accessibility__1280__focus-tab4.jpg) | accessibility | 1280 | keyboard focus after Tab x4 | 60 | focused: a "מדריך התקנה" |
| [en__375__focus-tab1.jpg](site/en__375__focus-tab1.jpg) | en | 375 | keyboard focus after Tab x1 | 65 | The skip link appears over the brand logo at the start of the header. focused: a.skip "Skip to content" |
| [en__375__focus-tab2.jpg](site/en__375__focus-tab2.jpg) | en | 375 | keyboard focus after Tab x2 | 65 | focused: a.brand "Shakuf" |
| [en__375__focus-tab3.jpg](site/en__375__focus-tab3.jpg) | en | 375 | keyboard focus after Tab x3 | 65 | focused: button.nav-toggle "Menu" |
| [en__375__focus-tab4.jpg](site/en__375__focus-tab4.jpg) | en | 375 | keyboard focus after Tab x4 | 65 | focused: a.btn.btn-sm.btn-solid.header-cta "Install" |
| [en__1280__focus-tab1.jpg](site/en__1280__focus-tab1.jpg) | en | 1280 | keyboard focus after Tab x1 | 96 | The skip link appears over the brand logo at the start of the header. focused: a.skip "Skip to content" |
| [en__1280__focus-tab2.jpg](site/en__1280__focus-tab2.jpg) | en | 1280 | keyboard focus after Tab x2 | 95 | focused: a.brand "Shakuf" |
| [en__1280__focus-tab3.jpg](site/en__1280__focus-tab3.jpg) | en | 1280 | keyboard focus after Tab x3 | 95 | focused: a "English" |
| [en__1280__focus-tab4.jpg](site/en__1280__focus-tab4.jpg) | en | 1280 | keyboard focus after Tab x4 | 95 | focused: a "עברית" |
| [404__375__focus-tab1.jpg](site/404__375__focus-tab1.jpg) | 404 | 375 | keyboard focus after Tab x1 | 39 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [404__375__focus-tab2.jpg](site/404__375__focus-tab2.jpg) | 404 | 375 | keyboard focus after Tab x2 | 39 | focused: a.brand "שקוף" |
| [404__375__focus-tab3.jpg](site/404__375__focus-tab3.jpg) | 404 | 375 | keyboard focus after Tab x3 | 38 | focused: button.nav-toggle "תפריט" |
| [404__375__focus-tab4.jpg](site/404__375__focus-tab4.jpg) | 404 | 375 | keyboard focus after Tab x4 | 38 | focused: a.btn.btn-sm.btn-solid.header-cta "התקנה" |
| [404__1280__focus-tab1.jpg](site/404__1280__focus-tab1.jpg) | 404 | 1280 | keyboard focus after Tab x1 | 53 | The skip link appears over the brand logo at the start of the header. focused: a.skip "דילוג לתוכן" |
| [404__1280__focus-tab2.jpg](site/404__1280__focus-tab2.jpg) | 404 | 1280 | keyboard focus after Tab x2 | 53 | focused: a.brand "שקוף" |
| [404__1280__focus-tab3.jpg](site/404__1280__focus-tab3.jpg) | 404 | 1280 | keyboard focus after Tab x3 | 53 | focused: a "ראשי" |
| [404__1280__focus-tab4.jpg](site/404__1280__focus-tab4.jpg) | 404 | 1280 | keyboard focus after Tab x4 | 53 | focused: a "מדריך התקנה" |
| [home__1440__hero-motion-0s.jpg](site/home__1440__hero-motion-0s.jpg) | home | 1440 | motion on, hero loop frozen at 0s | 85 |  |
| [home__1440__hero-motion-4s.jpg](site/home__1440__hero-motion-4s.jpg) | home | 1440 | motion on, hero loop frozen at 4s | 87 |  |
| [home__1440__hero-motion-8s.jpg](site/home__1440__hero-motion-8s.jpg) | home | 1440 | motion on, hero loop frozen at 8s | 87 | Mid-loop, the sample card's last text line runs under the mock panel (odd #10). |
| [home__1440__hero-motion-12s.jpg](site/home__1440__hero-motion-12s.jpg) | home | 1440 | motion on, hero loop frozen at 12s | 87 | Mid-loop, the sample card's last text line runs under the mock panel (odd #10). |
| [home__1280__motion-paused.jpg](site/home__1280__motion-paused.jpg) | home | 1280 | motion on, page pause control checked | 83 |  |
| [home__375__motion-paused.jpg](site/home__375__motion-paused.jpg) | home | 375 | motion on, phone menu open, pause control checked | 35 | The launcher covers the end of the hero disclaimer line (odd #3). |
| [home__1280__launcher-closed.jpg](widget/home__1280__launcher-closed.jpg) | home | 1280 | widget launcher, panel closed | 82 |  |
| [home__1280__panel-open.jpg](widget/home__1280__panel-open.jpg) | home | 1280 | panel open, top | 86 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-section-text.jpg](widget/home__1280__panel-section-text.jpg) | home | 1280 | panel scrolled via chip to "text" | 86 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-section-color.jpg](widget/home__1280__panel-section-color.jpg) | home | 1280 | panel scrolled via chip to "color" | 90 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-section-motion.jpg](widget/home__1280__panel-section-motion.jpg) | home | 1280 | panel scrolled via chip to "motion" | 92 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-section-nav.jpg](widget/home__1280__panel-section-nav.jpg) | home | 1280 | panel scrolled via chip to "nav" | 90 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-section-info.jpg](widget/home__1280__panel-section-info.jpg) | home | 1280 | panel scrolled via chip to "info" | 90 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). statement-url is configured on this page, so the .info-missing block does not render; this shows the statement link instead |
| [home__1280__panel-nav-headings.jpg](widget/home__1280__panel-nav-headings.jpg) | home | 1280 | panel nav list "headings" expanded | 90 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). The list is a 240 px inner scroll box; the last visible heading is cut through its second line, with no scrollbar shown (odd #5). |
| [home__1280__panel-nav-landmarks.jpg](widget/home__1280__panel-nav-landmarks.jpg) | home | 1280 | panel nav list "landmarks" expanded | 84 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__1280__panel-nav-links.jpg](widget/home__1280__panel-nav-links.jpg) | home | 1280 | panel nav list "links" expanded | 85 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). |
| [home__375__launcher-closed.jpg](widget/home__375__launcher-closed.jpg) | home | 375 | widget launcher, panel closed | 42 | The mock panel's blue title bar peeks in at the bottom of the viewport and reads like a real UI bar (odd #2). |
| [home__375__panel-open.jpg](widget/home__375__panel-open.jpg) | home | 375 | panel open, top | 39 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-section-text.jpg](widget/home__375__panel-section-text.jpg) | home | 375 | panel scrolled via chip to "text" | 39 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-section-color.jpg](widget/home__375__panel-section-color.jpg) | home | 375 | panel scrolled via chip to "color" | 42 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-section-motion.jpg](widget/home__375__panel-section-motion.jpg) | home | 375 | panel scrolled via chip to "motion" | 44 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-section-nav.jpg](widget/home__375__panel-section-nav.jpg) | home | 375 | panel scrolled via chip to "nav" | 43 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-section-info.jpg](widget/home__375__panel-section-info.jpg) | home | 375 | panel scrolled via chip to "info" | 43 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). statement-url is configured on this page, so the .info-missing block does not render; this shows the statement link instead |
| [home__375__panel-nav-headings.jpg](widget/home__375__panel-nav-headings.jpg) | home | 375 | panel nav list "headings" expanded | 43 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). The list is a 240 px inner scroll box; the last visible heading is cut through its second line, with no scrollbar shown (odd #5). |
| [home__375__panel-nav-landmarks.jpg](widget/home__375__panel-nav-landmarks.jpg) | home | 375 | panel nav list "landmarks" expanded | 37 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__375__panel-nav-links.jpg](widget/home__375__panel-nav-links.jpg) | home | 375 | panel nav list "links" expanded | 38 | The hero's panel mock is on screen beside the real panel: two identical 'תפריט נגישות' panels at once (odd #2). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__1280__launcher-closed.jpg](widget/en__1280__launcher-closed.jpg) | en | 1280 | widget launcher, panel closed | 94 |  |
| [en__1280__panel-open.jpg](widget/en__1280__panel-open.jpg) | en | 1280 | panel open, top | 120 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-section-text.jpg](widget/en__1280__panel-section-text.jpg) | en | 1280 | panel scrolled via chip to "text" | 120 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-section-color.jpg](widget/en__1280__panel-section-color.jpg) | en | 1280 | panel scrolled via chip to "color" | 123 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-section-motion.jpg](widget/en__1280__panel-section-motion.jpg) | en | 1280 | panel scrolled via chip to "motion" | 126 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-section-nav.jpg](widget/en__1280__panel-section-nav.jpg) | en | 1280 | panel scrolled via chip to "nav" | 123 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-section-info.jpg](widget/en__1280__panel-section-info.jpg) | en | 1280 | panel scrolled via chip to "info" | 123 | The chip row wraps: 'Site' takes a second full-width row (odd #4). statement-url is configured on this page, so the .info-missing block does not render; this shows the statement link instead |
| [en__1280__panel-nav-headings.jpg](widget/en__1280__panel-nav-headings.jpg) | en | 1280 | panel nav list "headings" expanded | 120 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-nav-landmarks.jpg](widget/en__1280__panel-nav-landmarks.jpg) | en | 1280 | panel nav list "landmarks" expanded | 119 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__1280__panel-nav-links.jpg](widget/en__1280__panel-nav-links.jpg) | en | 1280 | panel nav list "links" expanded | 119 | The chip row wraps: 'Site' takes a second full-width row (odd #4). |
| [en__375__launcher-closed.jpg](widget/en__375__launcher-closed.jpg) | en | 375 | widget launcher, panel closed | 64 |  |
| [en__375__panel-open.jpg](widget/en__375__panel-open.jpg) | en | 375 | panel open, top | 48 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-section-text.jpg](widget/en__375__panel-section-text.jpg) | en | 375 | panel scrolled via chip to "text" | 48 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-section-color.jpg](widget/en__375__panel-section-color.jpg) | en | 375 | panel scrolled via chip to "color" | 51 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-section-motion.jpg](widget/en__375__panel-section-motion.jpg) | en | 375 | panel scrolled via chip to "motion" | 53 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-section-nav.jpg](widget/en__375__panel-section-nav.jpg) | en | 375 | panel scrolled via chip to "nav" | 51 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-section-info.jpg](widget/en__375__panel-section-info.jpg) | en | 375 | panel scrolled via chip to "info" | 51 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). statement-url is configured on this page, so the .info-missing block does not render; this shows the statement link instead |
| [en__375__panel-nav-headings.jpg](widget/en__375__panel-nav-headings.jpg) | en | 375 | panel nav list "headings" expanded | 48 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-nav-landmarks.jpg](widget/en__375__panel-nav-landmarks.jpg) | en | 375 | panel nav list "landmarks" expanded | 47 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [en__375__panel-nav-links.jpg](widget/en__375__panel-nav-links.jpg) | en | 375 | panel nav list "links" expanded | 46 | The chip row wraps: 'Site' takes a second full-width row (odd #4). On a phone only about 360 px of the panel body is visible between the sticky chips and the footer (odd #6). |
| [home__1280__forced-colors-panel-open.jpg](widget/home__1280__forced-colors-panel-open.jpg) | home | 1280 | forced-colors: active, panel open | 91 | The real launcher loses its circle and is a bare glyph over page text; the hero's decorative blue and black shapes keep their colours (odd #7). |
| [home__375__forced-colors-panel-open.jpg](widget/home__375__forced-colors-panel-open.jpg) | home | 375 | forced-colors: active, panel open | 42 | The real launcher loses its circle and is a bare glyph over page text; the hero's decorative blue and black shapes keep their colours (odd #7). |
| [feature__text-size-1__1280.jpg](widget/feature__text-size-1__1280.jpg) | home | 1280 | feature textSize=1, panel closed, full page | 450 |  |
| [feature__text-size-2__1280.jpg](widget/feature__text-size-2__1280.jpg) | home | 1280 | feature textSize=2, panel closed, full page | 499 |  |
| [feature__text-size-3__1280.jpg](widget/feature__text-size-3__1280.jpg) | home | 1280 | feature textSize=3, panel closed, full page | 590 |  |
| [feature__text-size-4__1280.jpg](widget/feature__text-size-4__1280.jpg) | home | 1280 | feature textSize=4, panel closed, full page | 701 | The hero H1 wraps to 3 lines; the hero mock panel overlaps the sample card further (odd #10). |
| [feature__line-height-1__1280.jpg](widget/feature__line-height-1__1280.jpg) | home | 1280 | feature lineHeight=1, panel closed, full page | 399 |  |
| [feature__line-height-2__1280.jpg](widget/feature__line-height-2__1280.jpg) | home | 1280 | feature lineHeight=2, panel closed, full page | 398 |  |
| [feature__letter-spacing-1__1280.jpg](widget/feature__letter-spacing-1__1280.jpg) | home | 1280 | feature letterSpacing=1, panel closed, full page | 429 |  |
| [feature__letter-spacing-2__1280.jpg](widget/feature__letter-spacing-2__1280.jpg) | home | 1280 | feature letterSpacing=2, panel closed, full page | 449 |  |
| [feature__word-spacing-1__1280.jpg](widget/feature__word-spacing-1__1280.jpg) | home | 1280 | feature wordSpacing=1, panel closed, full page | 399 |  |
| [feature__word-spacing-2__1280.jpg](widget/feature__word-spacing-2__1280.jpg) | home | 1280 | feature wordSpacing=2, panel closed, full page | 399 |  |
| [feature__readable-font__1280.jpg](widget/feature__readable-font__1280.jpg) | home | 1280 | feature readableFont=1, panel closed, full page | 402 |  |
| [feature__no-justify__1280.jpg](widget/feature__no-justify__1280.jpg) | home | 1280 | feature textAlign=1, panel closed, full page | 396 |  |
| [feature__contrast-high__1280.jpg](widget/feature__contrast-high__1280.jpg) | home | 1280 | feature contrast=1, panel closed, full page | 420 | The comparison table's ✗/✓ icons all become plain white dots (odd #8). The hero's blue shape is unchanged. |
| [feature__contrast-invert__1280.jpg](widget/feature__contrast-invert__1280.jpg) | home | 1280 | feature contrast=2, panel closed, full page | 378 | Red 'no' turns cyan and the green 'yes' row turns dark purple (odd #9). |
| [feature__contrast-mono-greyscale__1280.jpg](widget/feature__contrast-mono-greyscale__1280.jpg) | home | 1280 | feature contrast=3, panel closed, full page | 359 |  |
| [feature__saturation-low__1280.jpg](widget/feature__saturation-low__1280.jpg) | home | 1280 | feature saturation=1, panel closed, full page | 369 |  |
| [feature__saturation-high__1280.jpg](widget/feature__saturation-high__1280.jpg) | home | 1280 | feature saturation=2, panel closed, full page | 384 |  |
| [feature__highlight-links__1280.jpg](widget/feature__highlight-links__1280.jpg) | home | 1280 | feature highlightLinks=1, panel closed, full page | 406 |  |
| [feature__hide-images__1280.jpg](widget/feature__hide-images__1280.jpg) | home | 1280 | feature hideImages=1, panel closed, full page | 396 | No visible change: the homepage has no <img> content. |
| [feature__stop-motion__1280.jpg](widget/feature__stop-motion__1280.jpg) | home | 1280 | feature stopMotion=1, panel closed, motion on, full page | 396 |  |
| [feature__focus-highlight__1280.jpg](widget/feature__focus-highlight__1280.jpg) | home | 1280 | feature focusOutline=1, panel closed (viewport) | 83 | Tab x3 lands on 'ראשי'; a thick orange ring shows. |
| [feature__big-cursor__1280.jpg](widget/feature__big-cursor__1280.jpg) | home | 1280 | feature bigCursor=1, panel closed (viewport) | 82 | the cursor is not rendered in screenshots; effect not visible |
| [feature__reading-guide__1280.jpg](widget/feature__reading-guide__1280.jpg) | home | 1280 | feature readingGuide=1, panel closed (viewport) | 85 | Yellow band at the mouse position (y=450) crosses the hero headline and the mock panel. |
