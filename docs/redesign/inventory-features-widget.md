# Shakuf widget: feature inventory (redesign Phase 1)

Regression checklist for the redesign. Built by reading every file in `packages/core/src/` and `packages/core/test/` at commit `6e8453e` (branch `redesign/phase-1`, package version 0.4.2). Nothing was run. Behaviour is taken from the code, and where a statement is an inference from code rather than something stated or tested, it says so.

**Paths.** All `file:line` references are relative to `packages/core/src/` unless they start with `test/` (meaning `packages/core/test/`) or name a repo-root file.

**Persistence.** Unless a row says otherwise, "persisted" means the single localStorage key `shakuf:prefs:v1` on the host site's origin, holding a JSON object `{ featureId: level }` with only levels > 0 (`storage.ts:12`, `storage.ts:74-89`). An all-zero state removes the key.

**Test column.** Three values are used, because most features are only covered by the all-features sweep:
- `reversal only (widget.test.ts:55)` means the feature is switched on at max by `setPrefs(allAtMax())` and the test proves `reset()` restores the DOM. It does **not** check the feature's visible effect or its panel control.
- A named test means that behaviour is asserted directly.
- `untested` means no test in `packages/core/test/` exercises it.

The suite in `widget.test.ts:55` ("every feature at max, then reset, leaves the page as it was"), `widget.test.ts:81` ("destroy removes every trace") and `widget.test.ts:95` ("never writes ARIA, roles or alt onto the host page") all use `allAtMax()`, so every feature id gets the same reversal coverage. No test clicks any panel control.

---

## 1. Visitor-facing features

The registry is `features/index.ts:69-206`. Display order in the panel is registry order within each group. Groups render in the order text, color, motion, nav, info (`ui/panel.ts:114-120`). Every feature is applied through `A11yWidget.setLevel` (`widget.ts:291-314`), which clamps to `0..max`, runs `apply` inside `tryApply` (`widget.ts:279-289`), saves, and re-syncs the panel.

### 1.1 Group "טקסט" / "Text" (`group: 'text'`)

| ID | Item | Type | Where | Levels (he / en) | What it does to the host page | Persisted | Reversible how | Test |
|---|---|---|---|---|---|---|---|---|
| W-001 | Text size (`textSize`) | stepper, max 4, has description | `features/index.ts:72-81`; scaler `host/text-scaler.ts:46-241` | 0 "רגיל" / "Normal" (no change); 1 "מוגדל" / "Enlarged" ×1.15; 2 "גדול" / "Large" ×1.3; 3 "גדול מאוד" / "Very large" ×1.5; 4 "הגדול ביותר" / "Largest" ×1.75 (`text-scaler.ts:17`, `he.ts:148`, `en.ts:131`) | Writes inline `font-size: <base×factor>px !important` (2 decimals) on every HTML-namespace element in `<body>` that has its own non-blank text node, plus every INPUT, TEXTAREA, SELECT, BUTTON, OPTION (`text-scaler.ts:81-110`, `:163-168`). Skips SCRIPT, STYLE, NOSCRIPT, CANVAS, IFRAME (`:29`), all SVG and MathML (namespace check `:87`), and `#shakuf-root` (`:92`). Base size is the computed px measured once with no scaling active (`:149-160`). Cycle is undo, measure, write (`:131-146`, `:212-217`). While level > 0: a MutationObserver on `body` (childList, subtree) rescans on the next animation frame when nodes are added (`:179-201`), and a `resize` listener re-measures after 200 ms if `innerWidth` changed (`:69-78`). | yes, `textSize: 1..4` | Level 0 calls `reset()` (`:220-240`): restores each element's original inline `font-size` and its `!important` priority, removes a `style=""` it left empty, forgets disconnected nodes, disconnects observer and resize listener. | Scaler: `test/round2.test.ts:116-187` ("re-measures from the new base size", "ignores height-only resizes", "coalesces a burst of resize events", "leaves no listener behind after reset"). Reversal: `widget.test.ts:55` (also asserts `!important` priority on the p, `:66`). Persistence: `widget.test.ts:325`. Stepper UI: untested. |
| W-002 | Line spacing (`lineHeight`) | stepper, max 2 | `features/index.ts:82-90`; CSS `host/host-styles.ts:115-116` | 0 "רגיל" / "Normal"; 1 "מוגדל" / "Increased"; 2 "רחב" / "Wide" (`he.ts:149`, `en.ts:132`) | `html[data-shakuf-line="1|2"]`. `line-height: 1.6` / `2` `!important` on `body *` except the icon list `svg, svg *, i, [class*="icon"], [class*="Icon"], [class*="fa-"], .material-icons` (`host-styles.ts:21`) and `#shakuf-root`. | yes | level 0 removes the attribute | reversal only (widget.test.ts:55); persistence `widget.test.ts:325`, `:337` |
| W-003 | Letter spacing (`letterSpacing`) | stepper, max 2 | `features/index.ts:91-99`; CSS `host-styles.ts:118-119` | as W-002 | `html[data-shakuf-letter="1|2"]`: `letter-spacing: 0.12em` / `0.2em` `!important`, same exclusions as W-002. | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-004 | Word spacing (`wordSpacing`) | stepper, max 2 | `features/index.ts:100-108`; CSS `host-styles.ts:121-122` | as W-002 | `html[data-shakuf-word="1|2"]`: `word-spacing: 0.16em` / `0.3em` `!important`, same exclusions. | yes | remove attribute | reversal only (widget.test.ts:55); persistence `widget.test.ts:337` |
| W-005 | Readable font (`readableFont`) | toggle, has description | `features/index.ts:109-116`; CSS `host-styles.ts:127-129` | off / on | `html[data-shakuf-font="readable"]`: `font-family: Arial, "Segoe UI", Tahoma, sans-serif !important` on `body *` minus the icon list and `#shakuf-root`. No webfont, no request. | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-006 | Align text / remove justification (`textAlign`) | toggle, has description | `features/index.ts:117-124`; CSS `host-styles.ts:134-137` | off / on | `html[data-shakuf-align="start"]`: `text-align: start; text-justify: none` `!important` on every `body *` except `#shakuf-root`. The icon list is **not** excluded here. Hebrew label says "align right"; English label says "Remove justified text" (deliberate, `en.ts:18-22`). | yes | remove attribute | reversal only (widget.test.ts:55) |

### 1.2 Group "צבע וניגודיות" / "Colour and contrast" (`group: 'color'`)

| ID | Item | Type | Where | Levels (he / en) | What it does to the host page | Persisted | Reversible how | Test |
|---|---|---|---|---|---|---|---|---|
| W-007 | Contrast (`contrast`) | choice (one of 4 aria-pressed buttons), no description | `features/index.ts:131-142` | 0 "רגיל" / "Normal"; 1 "ניגודיות גבוהה" / "High contrast"; 2 "צבעים הפוכים" / "Inverted colours"; 3 "גווני אפור" / "Greyscale" | Sets `html[data-shakuf-contrast]` to `high`, `invert` or `mono`. **high** is a palette, not a filter (`host-styles.ts:195-220`): `body` and `body *` (except `#shakuf-root`, SVG and SVG children via zero-specificity `:where`) get `background-color:#000; background-image:none; color:#fff; border-color:#fff; text-shadow:none; box-shadow:none`; links `#ffe600`, visited links `#ffb3ff`; button/input/select/textarea `#000` bg, `#fff` text, `2px solid #fff` border; any `:focus-visible` gets `3px solid #ffe600`, offset 2px. **invert** sets `--shakuf-invert: invert(1)` (`:156`) feeding the composed filter on `<html>` (`:166-171`); `img` and `video` get `filter: invert(1)` to cancel it (`:179-182`). **mono** sets `--shakuf-invert: grayscale(1)` (`:157`). The stored level is unchanged from 0.4.0 when this was a stepper (`features/index.ts:127-130`). | yes, `contrast: 1..3` | level 0 removes attribute | `widget.test.ts:113` ("high contrast keeps links yellow", asserts link `rgb(255, 230, 0)` and paragraph not yellow). Mono: `widget.test.ts:65` asserts the attribute at max. Invert, choice UI: untested. Clamp on load: `widget.test.ts:325` (`contrast: 9` loads as 3). |
| W-008 | Colour saturation (`saturation`) | stepper, max 2 | `features/index.ts:143-153` | 0 "רגיל" / "Normal"; 1 "רוויה מופחתת" / "Reduced saturation"; 2 "רוויה מוגברת" / "Increased saturation" | `html[data-shakuf-saturation="low|high"]` sets `--shakuf-sat: saturate(0.5)` / `saturate(1.6)` (`host-styles.ts:158-159`) feeding the same composed `filter` on `<html>` (`:166-171`). | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-009 | Highlight links (`highlightLinks`) | toggle, has description | `features/index.ts:154-161`; CSS `host-styles.ts:226-235` | off / on | `html[data-shakuf-links="1"]`: every `body a` gets `text-decoration: underline; text-underline-offset: 2px; outline: 2px solid currentColor; outline-offset: 2px` `!important`; on `:focus-visible` outline width 4px, offset 4px. | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-010 | Hide images (`hideImages`) | toggle, no description | `features/index.ts:162-168`; CSS `host-styles.ts:246-252` | off / on | `html[data-shakuf-images="hidden"]`: `img` and `picture` get `opacity: 0 !important` (layout and alt text kept); every `body *` gets `background-image: none !important`. `video`, inline `svg`, `canvas`, `iframe` are not hidden (`:243-245`). | yes | remove attribute | reversal only (widget.test.ts:55) |

### 1.3 Group "תנועה ומיקוד" / "Motion and focus" (`group: 'motion'`)

| ID | Item | Type | Where | Levels | What it does to the host page | Persisted | Reversible how | Test |
|---|---|---|---|---|---|---|---|---|
| W-011 | Stop animations (`stopMotion`) | toggle, has description | `features/index.ts:171-181`; CSS `host-styles.ts:63-95`; media `features/index.ts:30-57` | off / on | Two effects. (1) `html[data-shakuf-motion="off"]`: every `body *:not(#shakuf-root)` and its `::before`/`::after` get `animation-duration: .01ms; animation-delay: 0s; animation-iteration-count: 1; transition-duration: .01ms; transition-delay: 0s; scroll-behavior: auto` `!important` (animations run to their end state, not removed). `html` and `body` themselves get `scroll-behavior: auto` and the same duration and count values. If `motionExclude` is set, matches and their descendants are skipped via `:not(:is(sel)):not(:is(sel) *)` (`:67`). (2) `pauseMedia(true)`: every `video, audio` outside `#shakuf-root` present at the moment of the click is paused, and if it had `autoplay` the property is cleared and the element remembered in a WeakSet (`features/index.ts:33-57`). Media added later is not paused by script. Also makes nav-list jumps scroll instantly (`nav/outline.ts:156-164`). | yes | level 0 removes attribute and restores `autoplay` on remembered elements. Paused media is **not** resumed (deliberate, `features/index.ts:40-44`). | reversal only (widget.test.ts:55), which also asserts `video.autoplay` false while on and true after reset (`:67`, `:78`). CSS effect and `motionExclude` selector output: untested (only `safeSelector` validation, `test/pure.test.ts:94-103`). |
| W-012 | Highlight keyboard focus (`focusOutline`) | toggle, has description | `features/index.ts:182-189`; CSS `host-styles.ts:259-264` | off / on | `html[data-shakuf-focus="strong"]`: every `body *:not(#shakuf-root)` on `:focus` **and** `:focus-visible` gets `outline: 4px solid #ff8c00; outline-offset: 3px; box-shadow: 0 0 0 8px rgba(0,0,0,0.65)` `!important`. Because `:focus` is included, mouse clicks also show the ring. | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-013 | Large mouse cursor (`bigCursor`) | toggle, no description | `features/index.ts:190-196`; CSS `host-styles.ts:268-281` | off / on | `html[data-shakuf-cursor="big"]`: `body *` gets a 48×48 black-with-white-stroke arrow SVG data-URI cursor, hotspot `6 2`, fallback `auto`; `a`, `button`, `[role="button"]` get a 48×48 hand SVG, hotspot `12 2`, fallback `pointer`. | yes | remove attribute | reversal only (widget.test.ts:55) |
| W-014 | Reading ruler (`readingGuide`) | toggle, has description | `features/index.ts:197-204`; `host/reading-guide.ts:9-76`; CSS `ui/styles.ts:382-394` | off / on | Adds `div.a11y-reading-guide` (`aria-hidden="true"`) inside the widget's shadow root, **not** in the page, and no `<html>` attribute. Starts `hidden` until the first placement (`reading-guide.ts:25`). Follows `pointermove` `clientY` (passive, on `window`) and `focusin` on the host page (capture, on `document`), centring on the focused element's box; focus inside the widget is ignored (`:54-59`). Moves via inline `transform: translateY(Npx)`, throttled to one per animation frame (`:31-41`). Band: 40px tall, `margin-top:-20px`, `rgba(255,214,0,0.28)` fill, 2px `rgba(0,0,0,0.55)` top and bottom borders, `pointer-events:none`, `z-index:2147483001`. | yes | level 0 removes both listeners and the element (`reading-guide.ts:63-70`) | reversal only (widget.test.ts:55). Following pointer and focus: untested. |

### 1.4 How each control type behaves in the panel

| ID | Item | Where | Expected behaviour | Persisted | Reversible how | Test |
|---|---|---|---|---|---|---|
| W-015 | Toggle control (W-005, W-006, W-009 to W-014) | `ui/panel.ts:190-228`; CSS `ui/styles.ts:173-221` | `<button class="toggle" aria-pressed aria-label="{label}">` containing the label span, optional `.toggle-desc` span wired by `aria-describedby`, and a decorative `.switch` (`aria-hidden`). Click flips 0 and 1 and announces `announceOn` / `announceOff`. If `setLevel` fails, nothing is announced by the panel (the widget announces `featureFailed`). Pressed state: accent border, surface background, knob moved 18px toward the end edge (direction-aware, `styles.ts:220-221`). | yes | press again | untested (no test clicks a toggle) |
| W-016 | Stepper control (W-001 to W-004, W-008) | `ui/panel.ts:230-311`; CSS `ui/styles.ts:262-296` | `div.stepper role="group" aria-labelledby` the label, `aria-describedby` the description when present (only `textSize` has one). Controls row in DOM order: decrease button "−" (U+2212), value span, increase button "+". Each button's `aria-label` is `"{decrease|increase} — {label}"` and `aria-describedby` is the value span, so the current value is read as its description. Below: one `.step-dot` per level 1..max (`aria-hidden`), lit for `i < level`. At level 0 the decrease button has `aria-disabled="true"`; at max the increase button does. Buttons are never `disabled`, so they stay in the Tab order. Pressing at a bound does nothing and announces nothing (`panel.ts:270-273`). Otherwise announces `announceLevel(label, "{stepLabel}, {stepOf(n,max)}")`, e.g. "גודל טקסט — גדול, 2 מתוך 4". | yes | press the other button, or reset | untested |
| W-017 | Choice control (W-007 only) | `ui/panel.ts:320-355`; CSS `ui/styles.ts:227-233` | Wrapper reuses `div.stepper role="group"` with a label span. Options in a two-column grid, each `<button class="toggle choice" aria-pressed aria-label="{option}">`. Exactly one is pressed (level 0 shows "רגיל" pressed). Pressing a non-zero option that is already pressed returns to 0. Pressing "רגיל" at 0 does nothing (no announcement). Pressed option: bold, accent border, and a "✓" painted with `::after` in the accent colour (kept out of the accessible name by `aria-label`). Announces `announceLevel(label, option)`, e.g. "ניגודיות — רגיל" when cleared. A `description` on a choice feature would be ignored: `buildChoice` never reads it. | yes | press the pressed option, press "רגיל", or reset | untested |
| W-018 | Level clamping and error isolation | `widget.ts:279-314`, `:335-343`, `:345-362`, `:454-467` | `setLevel` rounds and clamps to `0..maxLevel` (`features/index.ts:234-238`: stepper `max`, choice `options.length-1`, toggle 1). If `apply` throws: the error is logged as `[shakuf] feature "{id}" failed:`, the previous level is restored in state, the panel is re-synced, `featureFailed(label)` is announced, nothing is saved. On boot (`applyAll`) a throwing feature is left at 0 and the rest still apply; nothing is announced. On reset each feature's `apply(0)` is isolated, then all `data-shakuf-*` attributes are swept, the scaler reset and the ruler removed. | state in memory; saved only on success | n/a | untested (no test makes a feature throw) |

### 1.5 Interactions between features

| ID | Interaction | Where | Behaviour |
|---|---|---|---|
| W-019 | Contrast (invert/mono) × saturation | `host-styles.ts:156-171` | One composed declaration: `filter: var(--shakuf-invert, invert(0)) var(--shakuf-sat, saturate(1)) !important` on `<html>`, so both apply together. Fallbacks are identity functions, not `none` (`:161-165`). Invert + reduced = `invert(1) saturate(0.5)`. Mono + either saturation level = `grayscale(1) saturate(x)`, where the saturate step acts on an already-grey image (inference: no visible effect). |
| W-020 | High contrast × saturation | `host-styles.ts:166-171`, `:195-203` | High contrast is a palette, not a filter, so when saturation is also on the filter is `invert(0) saturate(x)` on top of the black/white palette. |
| W-021 | Contrast modes are mutually exclusive | `features/index.ts:137-141` | All three write the same `data-shakuf-contrast` attribute. |
| W-022 | Filters reach the widget itself | `host-styles.ts:8-12` | Invert, mono and saturation filters are on `<html>`, so the launcher and panel are filtered too (deliberate). The high-contrast palette does not reach the widget (all rules exclude `#shakuf-root`, and the panel is in a shadow root). |
| W-023 | Invert re-inversion scope | `host-styles.ts:173-182` | Only `img` and `video` are re-inverted. CSS background images, inline SVG, `canvas`, `iframe` stay inverted. `picture` is deliberately not matched (double cancellation). |
| W-024 | High contrast × highlight links | `host-styles.ts:211`, `:226-231` | Links are `#ffe600`, plus underline and a 2px `currentColor` (yellow) outline. |
| W-025 | High contrast × focus outline | `host-styles.ts:207-210`, `:259-264` | Without W-012, high contrast draws a 3px yellow focus ring. With W-012, the orange 4px rule wins (same specificity, later in source) and its 8px box-shadow beats high contrast's `box-shadow:none` (higher specificity). |
| W-026 | High contrast × hide images | `host-styles.ts:198`, `:250-252` | Both clear `background-image`; no conflict. |
| W-027 | Stop motion × navigation jump | `nav/outline.ts:156-164` | Jump scroll is `auto` when `data-shakuf-motion="off"` or the OS reports `prefers-reduced-motion: reduce`, otherwise `smooth`. |
| W-028 | Text size × spacing/font exclusions | `text-scaler.ts:87-92`, `host-styles.ts:21` | Spacing and readable font skip the icon list (`i`, `[class*=icon]`, `.material-icons`, `svg`); text size skips only SVG/MathML and five tag names, so a ligature icon element with its own text (e.g. `<i class="material-icons">home</i>`) is scaled (inference from code). |
| W-029 | Reading ruler × panel | `ui/styles.ts:392`, `reading-guide.ts:54-59` | The band's `z-index:2147483001` sits inside the host's stacking context above the panel (which has no z-index), so when the pointer is over the panel the band paints across it (inference from CSS). Focus inside the panel does not move the band. |


---

## 2. Panel chrome

| ID | Item | Where | Expected behaviour | Persisted | Reversible how | Test |
|---|---|---|---|---|---|---|
| W-030 | Shadow host `#shakuf-root` | `widget.ts:30`, `:65-77`, `:107-144` | `<div id="shakuf-root" dir="rtl|ltr">` with an **open** shadow root, appended to the mount target (W-086). Inline `position: fixed; z-index: 2147483000` (not `!important`, so a host can still override with `!important`), and inline custom properties `--accent` and `--accent-fg`. The shadow root holds one `<style>` (PANEL_STYLES), the launcher, the panel once built, and the reading ruler when on. | no | `destroy()` removes it | `widget.test.ts:124` (single host), `:81` (removed on destroy) |
| W-031 | Launcher position | `widget.ts:156-179`, `:194`; `config.ts:5-17` | Eight values: `bottom-right` (default), `bottom-left`, `top-right`, `top-left`, and logical `bottom-start`, `bottom-end`, `top-start`, `top-end`. Written inline as `{top|bottom}:{offset}px;{left|right|inset-inline-start|inset-inline-end}:{offset}px;`. Logical values resolve against the host element's `dir`, so they swap sides when the widget language changes, with no re-render. | no (config) | n/a | Default bottom 20px: `test/round2.test.ts:76` ("mount() options pass through it"). Validation of `middle` and `top-start`: `test/round2.test.ts:31`. Rendering of the other seven positions: untested. |
| W-032 | Launcher offset | `config.ts:112`, `:237-242` | Default 20 (px). Accepts 0 to 200 inclusive, from a number or numeric string; anything else warns `offset ignored: …` and uses 20. Applied to both edges of the corner. | no | n/a | `test/round2.test.ts:31` (−5, 500, "abc" → 20; 0 → 0; "32" → 32) |
| W-033 | Launcher accent | `config.ts:3`, `:79-81`, `:252`; `widget.ts:107-110`; `ui/color.ts:43-49` | Default `#0b5fff`. Only `#rgb` or `#rrggbb` (case-insensitive) is accepted; anything else warns `accent ignored: …` and uses the default. `--accent-fg` is computed by `foregroundFor`: `#ffffff` if its contrast with the accent is ≥ its contrast with `#111111`, else `#111111`. Used for launcher background, header background, pressed borders, switch fill, dots, choice tick, button hover. | no | n/a | Validation: `test/round2.test.ts:31`, `:76`. `foregroundFor`: `test/pure.test.ts:76-92`. That `--accent-fg` is applied: untested. |
| W-034 | Launcher button | `widget.ts:181-197`; `ui/dom.ts:53-75`; CSS `ui/styles.ts:91-110` | `<button type="button" class="launcher" aria-label="{launcherLabel}" aria-expanded="false" lang="{he|en}">` with the universal-access SVG icon (head circle plus body path, `currentColor`, `aria-hidden`, 32×32). 56×56 circle. Click calls `toggle()`. While open: `aria-expanded="true"`, `aria-label` becomes `launcherLabelClose`. No visible text, no `title`, no `aria-controls`, no `aria-haspopup`. Hover scales to 1.06. | no | n/a | aria-expanded flips: `widget.test.ts:219`. `lang` follows language: `widget.test.ts:195`. Labels: untested. |
| W-035 | Launcher hidden / shown | `widget.ts:76`, `:402-416`; `config.ts:183`, `:258` | `hidden` config (or `data-hidden`) starts with the launcher's `hidden` attribute set. `hide()` closes the panel first, then hides; `show()` unhides; `hidden` getter reads it. Applied preferences are untouched. Not persisted by the widget. `open()` still works while the launcher is hidden. | no | `show()` | Config parsing only (`test/round2.test.ts:31`: `"true"` string → false, `true` → true). `hide`/`show`: untested. |
| W-036 | Panel container | `ui/panel.ts:84-127`; `widget.ts:366-380`, `:174-177`; CSS `ui/styles.ts:113-126` | Built lazily on first `open()`, then cached and hidden/shown with the `hidden` attribute (`[hidden]{display:none !important}`, `styles.ts:72`). `<div class="panel" role="dialog" aria-modal="true" aria-labelledby="{title id}" tabindex="-1" lang dir>`. Layout: header, scrolling body (chips + five sections), fixed footer. Inline placement: same horizontal edge and offset as the launcher; vertical edge at `offset + 56 + 12` px; `max-height: min(720px, calc(100vh - {2×offset+68}px))`, repeated with `100dvh`. Width `min(370px, calc(100vw - 24px))`. Re-synced (`panel.sync()`) on every open and after every state change. | no | close | Open/closed via `hidden`: `widget.test.ts:219`. Placement: untested. |
| W-037 | Header and title | `ui/panel.ts:97-110`; CSS `ui/styles.ts:128-138` | `div.header` on the accent background with `--accent-fg` text, containing `<h2 class="title">` "תפריט נגישות" / "Accessibility menu" and the close button. Not sticky; it sits outside the scrolling body (except at max-height ≤ 520px, W-075). | no | n/a | untested (axe run covers structure, `widget.test.ts:303`) |
| W-038 | Close button | `ui/panel.ts:98-103`; `ui/dom.ts:77-79`; CSS `ui/styles.ts:139-152` | `<button class="close" aria-label="סגירה|Close">` with an X icon (22×22). 44×44. Click calls `close()`. Focus ring uses `--accent-fg`, offset −4px. | no | n/a | untested (Escape path is tested instead) |
| W-039 | Section chips | `ui/panel.ts:51-61`, `:138-162`; CSS `ui/styles.ts:236-259` | Sticky row at the top of the body: `div.chips role="group" aria-label="מעבר לקטע|Jump to section"`, five buttons in group order ("טקסט", "צבע", "תנועה", "ניווט", "באתר"). Click: focuses that section's `h3.group-title` (it has `tabindex="-1"`) with `preventScroll`, then sets `scrollTop` on the body, or on the panel when the body does not overflow, so the section top lands just under the chips. Never scrolls the host document. No current-section indicator, no `aria-current`. | no | n/a | untested |
| W-040 | Section headings | `ui/panel.ts:164-170`, `:172-186` | Each section is `<section class="group" aria-labelledby>` headed by `<h3 class="group-title" tabindex="-1">`. Headings are out of the Tab order and focusable only by script (chips). | no | n/a | Text in English: `widget.test.ts:181` |
| W-041 | Navigation section | `ui/panel.ts:359-370` | Heading "ניווט" / "Navigation", hint paragraph "בחירת פריט תדלג אליו בעמוד", then three expandable lists in order: headings, landmarks, links. | no | n/a | untested |
| W-042 | Expandable list button | `ui/panel.ts:372-438`; `ui/dom.ts:81-83`; CSS `ui/styles.ts:299-330` | `<button class="nav-btn" aria-expanded="false" aria-controls="{list id}">` containing the label span, a count span, and a chevron icon (18×18). Accessible name therefore includes the count, e.g. "רשימת כותרות 2 כותרות בעמוד" (inference from DOM order). Click toggles: on expand, the page is read fresh and the `<ul class="nav-list">` (max-height 240px, own scroll) is filled; on collapse it is hidden. The count text is refreshed on every `panel.sync()`, i.e. on every open and every control change. The list content is refreshed only on expand. Expanded state survives close and reopen. The chevron has no expanded-state style. | no | press again | untested |
| W-043 | Headings list | `nav/outline.ts:35-51` | `h1`-`h6` and `[role="heading"]` in document order, visible only (W-047), non-empty label. Label: `aria-label` if present, else whitespace-collapsed `textContent`, cut at 80 characters plus "…" (`outline.ts:28-33`). Level from the tag, else `aria-level`, else 2. Each item is indented with inline `padding-inline-start: {(level−1)×12+10}px`. | no | n/a | untested |
| W-044 | Landmarks list | `nav/outline.ts:53-102` | Matches `header, nav, main, aside, footer, form[aria-label], section[aria-label], section[aria-labelledby]` and the roles banner, navigation, main, complementary, contentinfo, search, form, region. `header`/`footer` inside `article, section, aside, main` are skipped. Role: `role` attribute, else implicit tag role, else `region`. Name: localised `landmarkNames[role]`, own-property only (a `role="constructor"` falls back to the region name). Label `"{roleName} — {aria-label}"` when `aria-label` is set, else `roleName` alone. `aria-labelledby` text is not resolved. | no | n/a | untested |
| W-045 | Links list | `nav/outline.ts:104-114` | Every visible `a[href]` with a non-empty label (same label rule as W-043). Not indented. | no | n/a | untested |
| W-046 | Empty list state | `ui/panel.ts:397-402`; CSS `ui/styles.ts:330` | When a read returns nothing: one `<li>` with `span.nav-empty` "לא נמצאו פריטים בעמוד זה" / "No items found on this page"; count reads e.g. "0 כותרות בעמוד". | no | n/a | untested |
| W-047 | Visibility filter for lists | `nav/outline.ts:22-26` | Excludes anything inside `#shakuf-root`, elements with the `hidden` attribute or `aria-hidden="true"` on the element itself (ancestors are not checked), and elements with no box (`offsetWidth`, `offsetHeight` and client rects all zero). | no | n/a | untested |
| W-048 | Activating a list item | `ui/panel.ts:404-416`; `nav/outline.ts:116-165` | Item is `<button class="nav-item">`. Click: (1) `close()`, which returns focus to where it came from; (2) `jumpTo(element)`: if the target has no `tabindex`, adds `tabindex="-1"` and removes it on the target's first `blur`; focuses it with `preventScroll`; `scrollIntoView({block:'center'})`, smooth unless W-027 applies; (3) announces `navJumped(label)`, e.g. "מעבר אל כותרת משנה". Temporary `tabindex` attributes still present at `destroy()` are swept by `clearJumpTargets()` (`widget.ts:531`). | no | blur removes `tabindex` | untested |
| W-049 | Site-accessibility section ("נגישות באתר" / "Site accessibility") | `ui/panel.ts:442-499`; CSS `ui/styles.ts:333-344` | Rows render only for configured values, in this order: (1) statement link `<a href="{statementUrl}">הצהרת הנגישות של האתר</a>`, same tab, no `target`; (2) "רכז נגישות: {name}" as text; (3) "טלפון: {phone}", a `tel:{E.164}` link when `telHref` can normalise it, else plain text (W-050); (4) "דוא״ל: {email}" as `mailto:{email}` link. Labels are muted; link colour `#0a48c2`. | no | n/a | Statement URL present in axe run (`widget.test.ts:303`); rows: untested |
| W-050 | Phone normalisation | `ui/phone.ts:49-93` | Displayed text is exactly what was configured. `href` is `+972…` for Israeli numbers in any common form (`03-…`, `050-…`, `+972 …`, `00972…`, `972…`, `+972 0 …`), `+{digits}` for other international numbers (8 to 15 digits), and empty (no link) for prose, service numbers (`*6050`, `1-800`) and anything with a `+` not at the front. | no | n/a | `test/pure.test.ts:8-30` |
| W-051 | "Info missing" state | `ui/panel.ts:491-496`; CSS `ui/styles.ts:336-344` | When statement URL, coordinator name, phone and email are **all** absent (after validation, so a rejected `javascript:` URL counts as absent), shows `p.info-missing`: "בעל האתר לא הגדיר פרטי הצהרת נגישות ורכז נגישות. הדין הישראלי מחייב אתרים רבים לפרסם הצהרת נגישות ולמנות רכז נגישות." Any one value suppresses it. Grey box with a 4px start-side border. | no | configure any one value | untested |
| W-052 | Reset button | `ui/panel.ts:503-512`; `widget.ts:345-362`; CSS `ui/styles.ts:348-358` | Full-width `button.reset` "איפוס כל ההגדרות" / "Reset all settings" at the top of the footer. Click: clears state and storage, runs every feature's `apply(0)` (isolated), removes every `data-shakuf-*` attribute on `<html>`, resets the scaler, removes the ruler, re-syncs the panel, then announces "כל ההגדרות אופסו". The announcement is unconditional, including when a feature threw while undoing. Focus stays on the button. | storage key removed | n/a | Reset effect via API: `widget.test.ts:55`. Button click and announcement: untested. |
| W-053 | Disclaimer | `ui/panel.ts:514-523`; CSS `ui/styles.ts:365-366` | Always rendered, not configurable: `<p class="disclaimer"><strong>כלי זה מתאים תצוגה בלבד</strong> ואינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.</p>` (English: "**This tool adjusts display only** and does not ensure conformance with SI 5568 or substitute for making this site accessible."). | no | cannot be removed | `widget.test.ts:296` ("always shows the disclaimer", matches `5568`) |
| W-054 | Attribution line | `ui/panel.ts:525-564`; `brand.ts:18-53`; CSS `ui/styles.ts:371-379` | `<p class="by">`, centred, with a top rule. Hebrew: "תוסף " + product link + " נבנה בהתנדבות על ידי " + author link. English: product link + " built as a volunteer project by " + author link (empty `byPrefix` adds no leading space). Product link text: `byName` config, else "שקוף" (he) or "Shakuf" (en); `href`: `byUrl` config, else `https://shakuf.yuvalrahamim.com`. Author link: "יובל רחמים" / "Yuval Rahamim" → `https://yuvalrahamim.com/`, not configurable. Both links: `target="_blank"`, `rel="noopener noreferrer"`, `aria-label="{text} — נפתח בכרטיסייה חדשה"` / "— opens in a new tab". Bold, `#0a48c2`. The row itself cannot be removed. | no | n/a | `byUrl` scheme validation: `test/round2.test.ts:31`. Rendering: untested. |
| W-055 | Language resolution | `i18n/index.ts:53-72`; `widget.ts:63` | `data-lang` / `lang` config, else `<html lang>`, else Hebrew. Only the primary subtag is read; `he*` and `en*` are recognised, anything else counts as absent. `navigator.language` is ignored. | no | n/a | `parseLang`: `test/pure.test.ts:61-74`; English render: `widget.test.ts:181` |
| W-056 | Following `<html lang>` at runtime | `widget.ts:213-251` | Unless `data-lang`/`lang` is a recognised language, a MutationObserver watches `lang` on `<html>` (not `dir`). On a real change: host `dir`, launcher `lang` and `aria-label`, live-region `lang`/`dir` are updated; a built panel is discarded and rebuilt; if it was open it is closed and reopened (focus returns to the new panel container; expanded lists and scroll position are lost). | no | n/a | `widget.test.ts:195` ("follows <html lang> at runtime, including an open panel") |
| W-057 | `setLanguage()` pin | `widget.ts:487-495` | Accepts any `he*`/`en*` tag; unknown tags are ignored silently. Disconnects the observer permanently for this instance, then relanguages if changed. | no | n/a | `widget.test.ts:208` |
| W-058 | Direction (RTL/LTR) | `widget.ts:65`, `:230`; `ui/panel.ts:93-94`; CSS `ui/styles.ts:44`, `:60`, `:212`, `:220-221` | Hebrew: host and panel `dir="rtl"`; English: `dir="ltr"`. `:host` has `all: initial` and `direction: rtl`, overridden by `:host([dir="ltr"])`. Text alignment is `start`. Stepper DOM order is decrease, value, increase, so in RTL "−" sits on the right. Switch knob rests on the start edge and moves 18px toward the end (`translateX(18px)` LTR, `-18px` RTL). Logical positions (W-031) follow `dir`. | no | n/a | `dir="ltr"` on panel: `widget.test.ts:181` |
| W-059 | Live region | `a11y/announcer.ts:11-102` | `<div id="shakuf-live" role="status" aria-live="polite" aria-atomic="true" lang dir>` in the light DOM, visually hidden by inline clip styles, appended to the mount target (or `body`). Created lazily on the first announcement, not at mount. Each `announce()` empties it, sets the text on the next animation frame, and empties it again 4000 ms later. Re-tagged on language change. Removed on `destroy()`. | no | n/a | Removed on destroy: `widget.test.ts:81`. Content: untested. |

### 2.1 Every announced string

All go through `announce()` into W-059. Nothing is announced on page load, on open or close, on chip use, on `setPrefs()`, on a language switch, or when a stepper or choice press is a no-op.

| ID | Trigger | Where | Hebrew template | English template |
|---|---|---|---|---|
| W-060 | Toggle turned on | `ui/panel.ts:215-217` | `{label} — פועל` | `{label} — on` |
| W-061 | Toggle turned off | `ui/panel.ts:215-217` | `{label} — כבוי` | `{label} — off` |
| W-062 | Stepper changed | `ui/panel.ts:277-282` | `{label} — {levelName}, {n} מתוך {max}` | `{label} — {levelName}, {n} of {max}` |
| W-063 | Choice changed (including back to 0) | `ui/panel.ts:340` | `{label} — {option}` | `{label} — {option}` |
| W-064 | A feature threw on a panel press | `widget.ts:307` | `{label} — לא ניתן להחיל את ההגדרה` | `{label} — could not be applied` |
| W-065 | Reset pressed | `ui/panel.ts:509-512` | `כל ההגדרות אופסו` | `All settings reset` |
| W-066 | Navigation item activated | `ui/panel.ts:411-415` | `מעבר אל {name}` | `Jumped to {name}` |

---

## 3. UI states

| ID | State | Where | Expected behaviour | Test |
|---|---|---|---|---|
| W-070 | Closed, never opened | `widget.ts:75-77`, `:366-380` | Only the launcher exists in the shadow root; the panel is not built until the first `open()`. Stored preferences are already applied (`applyAll`, `widget.ts:94`), silently. | Restore on mount: `widget.test.ts:325` |
| W-071 | Open | `widget.ts:497-509` | Panel shown, synced, launcher `aria-expanded="true"` with the close label, focus trap active, focus on the panel container on the next animation frame. Calling `open()` again is a no-op. | `widget.test.ts:219` |
| W-072 | Closed after open | `widget.ts:511-522` | Panel `hidden`, launcher label and `aria-expanded` restored, trap removed, focus returned (W-097). The panel DOM is kept, including expanded lists and scroll position. | `widget.test.ts:219` |
| W-073 | Viewing a section | `ui/panel.ts:138-162` | Any of the five sections can be brought under the chips by a chip; otherwise by scrolling the body. No section state is stored. | untested |
| W-074 | Navigation list expanded / collapsed / empty | `ui/panel.ts:372-438` | See W-042, W-046. | untested |
| W-075 | Short viewport (height ≤ 520px) | CSS `ui/styles.ts:157-160`; `widget.ts:173-177` | The whole panel scrolls (`overflow-y:auto`) instead of only the body, so header and footer can scroll away; the body loses its own scroll. In all heights the inline `max-height` caps the panel to the viewport minus `2×offset+68` px. | untested (jsdom has no layout) |
| W-076 | Narrow viewport | CSS `ui/styles.ts:115` | Panel width `calc(100vw − 24px)` below 394px viewport width. Chips wrap (`flex-wrap`). The panel sits `offset` px from the launcher's side, so on a viewport narrower than 394px its far edge is `24 − offset` px from the other side and goes off-screen when `offset` > 24 (inference from `styles.ts:115` and `widget.ts:174-175`). | untested |
| W-077 | Missing configuration | `config.ts:236-266`; `ui/panel.ts:494-496`, `:529-532` | No `data-*` at all: bottom-right, 20px, `#0b5fff`, Hebrew unless `<html lang>` says English, info-missing message (W-051), default attribution. | Defaults: `test/round2.test.ts:11` |
| W-078 | Invalid configuration | `config.ts:212-221`, `:97-142` | Each rejected value warns in the console and falls back (messages in section 5.4); the widget still mounts. | `test/round2.test.ts:31`, `:68`, `:76` |
| W-079 | A feature throws | `widget.ts:279-314` | See W-018 and W-064. Other features and the panel keep working. | untested |
| W-080 | Storage unavailable or throwing | `storage.ts:23-37`, `:62-98` | Probed once per page with key `__a11y_probe__`. If the probe throws, nothing is read or written and preferences live only for the page. If a later write throws, it is swallowed. Corrupt JSON or wrong shapes load as `{}`; values that are not integers 0..10 are dropped (`storage.ts:51-60`), then clamped per feature on apply. | `widget.test.ts:346` ("survives storage that throws"), `test/round2.test.ts:94` (probe once), `test/pure.test.ts:32-59` (`sanitizePrefs`), clamp `widget.test.ts:325` |
| W-081 | First visit with `initialPrefs` | `widget.ts:57-59`, `:100` | Used only when storage is empty; sanitised, applied, then saved like a normal preference. | `widget.test.ts:337` |
| W-082 | Reduced motion (OS setting) | CSS `ui/styles.ts:396-398`; `nav/outline.ts:161` | Inside the widget: `* { transition: none !important; animation: none !important }` (launcher hover scale, switch slide). Jumps scroll instantly. The host page is **not** changed: W-011 is never switched on automatically. | untested |
| W-083 | Forced colours (Windows High Contrast) | CSS `ui/styles.ts:402-409` | Switch track uses `Canvas` with `CanvasText` border and knob; pressed track `Highlight` with `HighlightText` knob; lit dots `Highlight`; choice tick `Highlight`. Nothing else has a forced-colours rule (launcher, pressed toggle border, chips, disabled stepper buttons rely on system defaults). | untested |
| W-084 | Print | CSS `ui/styles.ts:411` | `:host { display: none !important }`: launcher and panel do not print. The host stylesheet has no media guard, so active `data-shakuf-*` effects and inline font sizes apply to the printout (inference from `host-styles.ts`). | untested |
| W-085 | Hebrew page vs English page | `i18n/index.ts:68-72` | Every string, `dir`, attribution names, landmark names and level names switch together. A page with any other `lang` (e.g. `ar`) gets Hebrew. | `widget.test.ts:181`, `:195` |
| W-086 | Mounted into a custom target | `config.ts:127-142`; `widget.ts:84-86`; `announcer.ts:23-27` | `data-mount` / `mount` selector: host and live region are appended to the first match. Invalid selector or no match: warns and uses `<body>`. The selector is resolved once at mount. | untested |
| W-087 | Launcher hidden by config or API | see W-035 | Panel can still be opened by API. | untested |
| W-088 | No `document.currentScript` (module script, injected tag) | `config.ts:46-49`, `:159-164` | Script-tag build warns once and ignores every `data-*` attribute; widget mounts with defaults. | untested |
| W-089 | Mounted twice / second copy of the script | `widget.ts:546-551` | Same-bundle second `mount()` returns the existing instance. A different copy finding `#shakuf-root` throws `[shakuf] Widget already mounted on this page.`; `auto.ts` catches and logs `[shakuf] mount failed:`. | `widget.test.ts:124`, `:132` |
| W-090 | `mount()` before `<body>` | `widget.ts:552-560` | Throws `[shakuf] mount() called before <body> exists. …` before touching the page. `auto.ts` waits for `DOMContentLoaded` when `readyState` is `loading` (`auto.ts:115-119`). | untested |
| W-091 | After `destroy()` | `widget.ts:525-540` | Panel closed, observer off, everything reset (storage cleared), ruler removed, jump-target `tabindex` swept, live region, host and host stylesheet removed. `mount()` can run again. | `widget.test.ts:81`, `:140` |
| W-092 | Text size on, page content changes | `text-scaler.ts:179-201` | New nodes are scaled on the next frame. Any `childList` change under `body` with added nodes triggers a full undo/measure/write pass, including the widget's own live-region text writes (inference: `announce()` replaces the region's text node). | untested |

---

## 4. Keyboard

| ID | Key / situation | Where | Expected behaviour | Test |
|---|---|---|---|---|
| W-093 | Enter / Space on any control | native `<button>` elements throughout `ui/panel.ts` | Activates it. Every control is a `<button type="button">`; links are `<a href>`. | untested |
| W-094 | Escape while open | `a11y/focus-trap.ts:53-59`, `:89` | Handled on the shadow root in the capture phase: `preventDefault`, `stopPropagation`, `close()`. Works from any element inside the shadow root, including the launcher and an expanded list (it closes the whole panel, not just the list). Not handled when focus is on the host page. | `widget.test.ts:219` |
| W-095 | Tab / Shift+Tab while open | `a11y/focus-trap.ts:60-82`, `:13-24` | Cycles through focusable, visible elements inside the panel only (`a[href]`, enabled buttons and inputs, `[tabindex]` not −1). Tab on the last wraps to the first; Shift+Tab on the first, or on the panel container itself, wraps to the last. With no focusable items, Tab is swallowed. The launcher is outside the cycle. | `widget.test.ts:239` |
| W-096 | Focus on open | `a11y/focus-trap.ts:91-93` | The panel container (`tabindex="-1"`) receives focus on the next animation frame, so the dialog name is read first. Its `:focus` outline is suppressed; `:focus-visible` shows an inset 3px ring. | `widget.test.ts:219` (`activeElement` is the panel) |
| W-097 | Focus return on close | `a11y/focus-trap.ts:42-51`, `:96-122` | Returns to the element focused when the panel opened: `shadowRoot.activeElement` first (the launcher, when opened from it), else `document.activeElement` (a host-page control, when opened by API). If that element is gone (`isConnected` false), focus is not moved. If the focus call does not land, focus goes to the launcher. After `hide()` the launcher is hidden right after focus returns to it (see Observations). | `widget.test.ts:219` (returns to launcher) |
| W-098 | Chip activation | `ui/panel.ts:147-158` | Focus moves to the chosen section heading. | untested |
| W-099 | List item activation | `ui/panel.ts:411-415` | Panel closes, focus moves to the page target (W-048). | untested |
| W-100 | Arrow keys, Home, End, shortcuts | n/a | Not handled anywhere. No roving tabindex: every chip, option and button is its own Tab stop. No global keyboard shortcut opens the widget. | n/a |
| W-101 | Click outside the panel | n/a | Does not close it. There is no backdrop and the host page is not made inert, despite `aria-modal="true"`. | n/a |


---

## 5. Integration surface

### 5.1 Script-tag `data-*` attributes and `mount()` options

One validator, `normalizeConfig` (`config.ts:236-266`), handles both paths. Script-tag values are read from `document.currentScript` captured at module evaluation (`config.ts:46-49`, `:171-185`); `mount()` options override them key by key (`widget.ts:52`). Attribute names are the camelCase keys with each capital turned into `-lowercase` (`config.ts:176`). Values are trimmed; an empty value counts as absent.

| ID | `data-*` | `mount()` key | Default | Validation / normalisation | Where used | Test |
|---|---|---|---|---|---|---|
| W-102 | `data-position` | `position` | `bottom-right` | One of the 8 values in W-031, else warn `position ignored: {v}` | `widget.ts:156-179` | `test/round2.test.ts:31` |
| W-103 | `data-offset` | `offset` | `20` | Number 0..200, else warn `offset ignored: {v}` | `widget.ts:157` | `test/round2.test.ts:31` |
| W-104 | `data-accent` | `accent` | `#0b5fff` | `^#([0-9a-f]{3}\|[0-9a-f]{6})$`i, else warn `accent ignored: {v}` | `widget.ts:107-110` | `test/round2.test.ts:31`, `:76` |
| W-105 | `data-statement-url` | `statementUrl` | none | Resolved against `document.baseURI`; only `http:`, `https:`, `mailto:`, `tel:` kept (as absolute `href`), else warn `statement-url ignored: {v}` | `ui/panel.ts:447-453` | `test/round2.test.ts:31`, `:76` |
| W-106 | `data-coordinator-name` | `coordinatorName` | none | Trimmed string or number; other types ignored silently | `ui/panel.ts:454-461` | `test/round2.test.ts:31` |
| W-107 | `data-coordinator-phone` | `coordinatorPhone` | none | Trimmed text; link form via `telHref` (W-050) | `ui/panel.ts:462-481` | `test/pure.test.ts:8` |
| W-108 | `data-coordinator-email` | `coordinatorEmail` | none | Trimmed text only; **not** validated as an address | `ui/panel.ts:482-489` | untested |
| W-109 | `data-by-url` | `byUrl` | `https://shakuf.yuvalrahamim.com` | Same as statement URL; warn `by-url ignored: {v}` | `ui/panel.ts:532` | `test/round2.test.ts:31` |
| W-110 | `data-by-name` | `byName` | "שקוף" / "Shakuf" | Trimmed text | `ui/panel.ts:531` | untested |
| W-111 | `data-mount` | `mount` | `<body>` | Trimmed text; resolved at mount by `querySelector`; invalid → warn `data-mount is not a valid CSS selector: {v}`; no match → warn `data-mount matched no element: {v}. Falling back to <body>.` | `config.ts:127-142`; `widget.ts:84-86` | untested |
| W-112 | `data-motion-exclude` | `motionExclude` | none | Rejected (warn, treated as absent) if it contains `{` or `}` (`data-motion-exclude may not contain braces: {v}`) or `querySelector` throws (`data-motion-exclude is not a valid CSS selector: {v}`). Baked into the host stylesheet once; a change needs destroy and re-mount (`host-styles.ts:286-300`). Excludes matches **and their descendants** from W-011's CSS only; media pausing still applies to them. | `host-styles.ts:63-95` | `test/pure.test.ts:94-103`, `test/round2.test.ts:31` (validation only) |
| W-113 | `data-lang` | `lang` | `<html lang>`, then `he` | Trimmed text; `parseLang` at use. A recognised value also stops the runtime observer (`widget.ts:214`). | `widget.ts:63`, `:213-226` | untested via config; `parseLang` tested |
| W-114 | `data-hidden` | `hidden` | `false` | Attribute present → `true` unless its value is exactly `false`. Via `mount()` only a boolean `true` counts. | `widget.ts:76` | `test/round2.test.ts:31` |
| W-115 | (none) | `initialPrefs` | `null` | Must be a non-array object, else `null`; levels sanitised later (W-081) | `widget.ts:57-59` | `widget.test.ts:337`, `test/round2.test.ts:31` |

### 5.2 JavaScript API

| ID | Surface | Where | Behaviour | Test |
|---|---|---|---|---|
| W-116 | `mount(config?)` | `widget.ts:546-573` | Returns the singleton `A11yWidget`; later calls return it unchanged (config ignored). Throws if another `#shakuf-root` exists or `<body>` is missing. Dispatches `shakuf:ready` before returning. | `widget.test.ts:124`, `:132`, `:140` |
| W-117 | `unmount()` | `widget.ts:575-578` | `destroy()` on the singleton, then clears it. | used in every test's `afterEach` |
| W-118 | `shakuf:ready` event | `widget.ts:568-570`; typed in `auto.ts:69-71` | `CustomEvent` on `document` (not `window`), synchronous, `detail` is the `A11yWidget` instance (not the `ShakufApi` wrapper). Fires before `window.shakuf` is assigned (`auto.ts:101-105`), and only for listeners already attached. | `widget.test.ts:148` |
| W-119 | `window.shakuf` (script-tag build only) | `auto.ts:25-96`, `:105` | Hand-written wrapper. `open()`, `close()`, `toggle()`, `hide()`, `show()`, `hidden` (getter), `reset()`, `getPrefs()` (a copy), `setPrefs(prefs)` (replace, not merge; unknown ids and out-of-range levels dropped or clamped; every feature re-applied including at 0), `setLanguage(lang)` (pins), `lang` (getter), `destroy()` (unmounts and `delete window.shakuf`). | untested (no test imports `auto.ts`) |
| W-120 | `A11yWidget` class (npm) | `widget.ts:32-541` | Same public members as W-119, with `destroy()` not touching `window.shakuf`. Constructor is exported, but constructing it directly bypasses the singleton and the duplicate check. | Most `widget.test.ts` tests use the instance |
| W-121 | Feature ids accepted by `setPrefs` / stored | `features/index.ts:69-206` | `textSize` 0..4, `lineHeight` 0..2, `letterSpacing` 0..2, `wordSpacing` 0..2, `readableFont` 0..1, `textAlign` 0..1, `contrast` 0..3, `saturation` 0..2, `highlightLinks` 0..1, `hideImages` 0..1, `stopMotion` 0..1, `focusOutline` 0..1, `bigCursor` 0..1, `readingGuide` 0..1. These ids and level meanings are a stored-data contract (`shakuf:prefs:v1`). | `widget.test.ts:325` |
| W-122 | npm exports | `index.ts:7-9`; `packages/core/package.json` `exports`, `main`, `module`, `types`, `unpkg`, `jsdelivr`, `sideEffects` | Package `@shakuf-widget/widget`. `"."` → `dist/index.js` (ESM) exporting `A11yWidget`, `mount`, `unmount` and types `WidgetConfig`, `Lang`. `"./dist/shakuf.js"` → the IIFE script build (also `unpkg`/`jsdelivr` default). Only `dist/shakuf.js` is marked as having side effects. Importing the ESM entry outside a browser does not throw. | `test/node-import.test.ts:13-30` |
| W-123 | Globals | `auto.ts:105`; `packages/core/tsup.config.ts:66-68` | The IIFE build declares `var __A11yIL__` at script top level (an empty module namespace, since `auto.ts` exports only types), plus `window.shakuf`. | untested |

### 5.3 Everything the widget writes to the host page

| ID | Footprint | Where | Removed by |
|---|---|---|---|
| W-124 | `<style id="shakuf-host-styles">` appended to `<head>` | `host-styles.ts:284-300` | `destroy()` (`widget.ts:534`) |
| W-125 | `<div id="shakuf-root">` in the mount target, inline `position`, `z-index`, `--accent`, `--accent-fg`, `dir` | `widget.ts:65`, `:107-144` | `destroy()` |
| W-126 | `<div id="shakuf-live">` in the mount target | `announcer.ts:29-63` | `destroy()` |
| W-127 | `data-shakuf-line`, `-letter`, `-word`, `-font`, `-align`, `-contrast`, `-saturation`, `-links`, `-images`, `-motion`, `-focus`, `-cursor` on `<html>` | `host-styles.ts:303-307` | feature at 0; `reset()` sweeps every `data-shakuf-*` (`host-styles.ts:310-315`) |
| W-128 | Inline `font-size … !important` on text elements | `text-scaler.ts:163-168` | text size 0, reset, destroy |
| W-129 | `autoplay` cleared on `video`/`audio` | `features/index.ts:45-48` | stop motion off, reset, destroy |
| W-130 | Media paused | `features/index.ts:39` | never resumed |
| W-131 | Temporary `tabindex="-1"` on a jump target | `nav/outline.ts:140-153` | target's blur; `destroy()` |
| W-132 | Listeners: `pointermove` on window and `focusin` on document (ruler); `resize` on window and a body MutationObserver (text size); `<html lang>` MutationObserver; `keydown` capture on the shadow root (open panel); `blur` once on a jump target | `reading-guide.ts:61-62`; `text-scaler.ts:198-200`; `widget.ts:216-220`; `focus-trap.ts:89`; `outline.ts:145-152` | feature off, close, destroy |

### 5.4 Console output and thrown errors

| ID | Message | Level | Where |
|---|---|---|---|
| W-133 | `[shakuf] document.currentScript is unavailable, so data-* options on the script tag are ignored. Load the widget with a classic <script defer> tag, or pass options to mount().` | warn | `config.ts:159-164` |
| W-134 | `[shakuf] {position\|statement-url\|accent\|by-url} ignored: {value}` | warn | `config.ts:212-221` |
| W-135 | `[shakuf] offset ignored: {value}` | warn | `config.ts:239-242` |
| W-136 | `[shakuf] data-motion-exclude may not contain braces: {value}` / `… is not a valid CSS selector: {value}` | warn | `config.ts:97-110` |
| W-137 | `[shakuf] data-mount is not a valid CSS selector: {value}` / `data-mount matched no element: {value}. Falling back to <body>.` | warn | `config.ts:127-142` |
| W-138 | `[shakuf] feature "{id}" failed:` + error | error | `widget.ts:284-286` |
| W-139 | `[shakuf] mount failed:` + error | error | `auto.ts:106-112` |
| W-140 | `[shakuf] Widget already mounted on this page.` | thrown | `widget.ts:550` |
| W-141 | `[shakuf] mount() called before <body> exists. Call it after DOMContentLoaded, or load the script with defer.` | thrown | `widget.ts:557-559` |

### 5.5 CSP and platform requirements (derived from the code)

| ID | Need | Why | Where |
|---|---|---|---|
| W-142 | `script-src` allowing the CDN or self-hosted file | the widget is one classic script | `auto.ts` |
| W-143 | `style-src 'unsafe-inline'` (or equivalent) | a `<style>` element is injected into `<head>`, and another into the shadow root; there is no nonce option in `WidgetConfig` | `host-styles.ts:294-300`; `widget.ts:69-71` |
| W-144 | `style-src-attr` / inline style attributes | `setAttribute('style', …)` for list-item indentation through `el()`; the rest of the inline styles are CSSOM writes (`style.cssText`, `style.setProperty`, `style.x`) on the host, launcher, panel, live region, ruler and scaled text | `ui/panel.ts:408` via `ui/dom.ts:23`; `widget.ts:108-109`, `:142-143`, `:194`, `:376`; `announcer.ts:48-59`; `reading-guide.ts:39`; `text-scaler.ts:166` |
| W-145 | `img-src data:` | large-cursor SVGs are `data:image/svg+xml` URLs | `host-styles.ts:268-281` |
| W-146 | No `connect-src`, no `eval`, no `innerHTML` | no network requests (asserted by test), nodes built with `createElement`/`textContent`, so it is Trusted-Types-safe | `ui/dom.ts:1-29`; `widget.test.ts:159` |
| W-147 | Browser features relied on | Shadow DOM (open), `MutationObserver`, `requestAnimationFrame`, `CustomEvent`, `:is()`, `:where()`, `:focus-visible`, `inset-inline-*`, `dvh` (with `vh` fallback), `forced-colors` media query. Build target `es2019` (`tsup.config.ts`). | various |

---

## 6. Visual design as it is now

### 6.1 Panel and launcher tokens (`ui/styles.ts`)

Custom properties on `:host` (`ui/styles.ts:26-36`), plus two set at runtime:

| Token | Value | Line | Note |
|---|---|---|---|
| `--bg` | `#ffffff` | 28 | panel, toggle, chip-row, reset backgrounds |
| `--fg` | `#1a1a1a` | 29 | body text; comment says 16.1:1 on white |
| `--fg-muted` | `#545454` | 30 | descriptions, counts, labels, disclaimer; comment says 7.4:1 |
| `--border` | `#595959` | 31 | step buttons, reset, chip hover, info-missing bar; comment says 7.0:1 |
| `--border-soft` | `#c9c9c9` | 32 | panel border, dividers, toggle/chip/stepper/nav borders, unlit dots |
| `--surface` | `#f4f5f7` | 33 | hover and pressed backgrounds, footer, step buttons |
| `--focus` | `#0b5fff` | 34 | focus ring; fixed, does not follow the configured accent |
| `--radius` | `10px` | 35 | panel corner only |
| `--accent` | config (default `#0b5fff`) | `widget.ts:108` | |
| `--accent-fg` | `#ffffff` or `#111111` | `widget.ts:109` | picked by `foregroundFor` (6.3) |

Every other hard-coded value:

| Element | Property: value | Line |
|---|---|---|
| `:host` | `all: initial`; `font-family: Arial, "Segoe UI", Tahoma, sans-serif`; `font-size: 16px`; `line-height: 1.5`; `letter-spacing: normal`; `word-spacing: normal`; `direction: rtl`; `text-align: start`; `position: fixed`; `z-index: 2147483000` | 37-50 (`HOST_Z_INDEX` at 23) |
| `:host([dir="ltr"])` | `direction: ltr` | 60 |
| `*` | `box-sizing: border-box` | 62 |
| `[hidden]` | `display: none !important` | 72 |
| `button` | `font: inherit; color: inherit; direction: inherit; cursor: pointer; background: none; border: none; margin: 0` | 74-82 |
| `:focus-visible` (all) | `outline: 3px solid var(--focus); outline-offset: 2px; border-radius: 4px` | 84-88 |
| `.launcher` | `width/height: 56px; border-radius: 50%; background: var(--accent); color: var(--accent-fg); box-shadow: 0 2px 10px rgba(0,0,0,0.35); transition: transform 0.15s ease` | 91-102 |
| `.launcher:hover` | `transform: scale(1.06)` | 103 |
| `.launcher:focus-visible` | `outline: 3px solid #fff; outline-offset: 0; box-shadow: 0 0 0 6px #1a1a1a` | 109 |
| `.launcher svg` | `32px × 32px` | 110 |
| `.panel` | `width: min(370px, calc(100vw - 24px)); max-height: min(82vh, 720px)` (always overridden inline, see Observations); `border: 1px solid var(--border-soft); border-radius: var(--radius); box-shadow: 0 8px 40px rgba(0,0,0,0.28); overflow: hidden` | 113-124 |
| `.panel:focus` / `:focus-visible` | `outline: none` / `3px solid var(--focus)`, offset `-3px` | 125-126 |
| `.header` | `gap: 8px; padding: 12px 16px; background: var(--accent); color: var(--accent-fg)` | 128-137 |
| `.title` | `font-size: 18px; font-weight: 700; margin: 0` | 138 |
| `.close` | `44px × 44px; border-radius: 8px` | 139-146 |
| `.close:hover` | `background: rgba(0,0,0,0.16)` | 147 |
| `.close:focus-visible` | `outline-color: var(--accent-fg); outline-offset: -4px` | 151 |
| `.close svg` | `22px × 22px` | 152 |
| `.body` | `overflow-y: auto; overscroll-behavior: contain; padding: 0 0 8px` | 154 |
| `@media (max-height: 520px)` | panel `overflow-y: auto`; body `overflow: visible; flex: none` | 157-160 |
| `.group` | `border-bottom: 1px solid var(--border-soft); padding: 10px 16px 14px`; last one no border | 162-163 |
| `.group-title` | `font-size: 13px; font-weight: 700; color: var(--fg-muted); margin: 4px 0 10px; letter-spacing: 0.04em` | 164-170 |
| `.toggle` | `min-height: 44px; gap: 12px; padding: 8px 10px; border: 2px solid var(--border-soft); border-radius: 8px; background: var(--bg); margin-bottom: 8px` | 173-186 |
| `.toggle:hover`, pressed | `background: var(--surface)`; pressed adds `border-color: var(--accent)` | 187-191 |
| `.toggle-label` | `font-size: 15px` | 192 |
| `.toggle-desc` | `font-size: 12.5px; color: var(--fg-muted); margin-top: 2px` | 193 |
| `.switch` | `44px × 26px; border-radius: 13px; background: #6b6b6b; border: 2px solid transparent; transition: background 0.15s ease` | 195-204 |
| `.switch` pressed | `background: var(--accent)` | 205 |
| `.switch::after` (knob) | `top: 2px; inset-inline-start: 2px; 18px × 18px; border-radius: 50%; background: #fff; transition: transform 0.15s ease` | 206-218 |
| knob pressed | `translateX(18px)`; RTL `translateX(-18px)` | 220-221 |
| `.choices` | `grid-template-columns: 1fr 1fr; gap: 8px` | 227 |
| `.choice` | `margin-bottom: 0`; pressed `font-weight: 700`; pressed `::after { content: "✓"; color: var(--accent); font-weight: 700 }` | 228-233 |
| `.chips` | `position: sticky; top: 0; z-index: 1; gap: 6px; padding: 8px 16px; background: var(--bg); border-bottom: 1px solid var(--border-soft)` | 236-246 |
| `.chip` | `flex: 1 1 auto; min-height: 44px; padding: 4px 10px; border: 2px solid var(--border-soft); border-radius: 999px; font-size: 13px; font-weight: 700` | 247-256 |
| `.chip:hover` | `background: var(--surface); border-color: var(--border)` | 257 |
| `.group-title:focus-visible` | `outline-offset: 4px` | 259 |
| `.stepper` | `margin-bottom: 12px` | 262 |
| `.stepper-label` | `font-size: 15px; margin-bottom: 2px` | 263 |
| `.stepper-desc` | `font-size: 12.5px; color: var(--fg-muted); margin-bottom: 6px` | 264 |
| `.stepper-controls` | `gap: 8px; border: 2px solid var(--border-soft); border-radius: 8px; padding: 4px` | 265-272 |
| `.step-btn` | `44px × 44px; border-radius: 6px; font-size: 22px; font-weight: 700; background: var(--surface); border: 2px solid var(--border)` | 273-284 |
| `.step-btn:hover` (enabled) | `background: var(--accent); color: var(--accent-fg); border-color: var(--accent)` | 291 |
| `.step-btn[aria-disabled="true"]` | `opacity: 0.4; cursor: not-allowed` | 292 |
| `.step-value` | `font-size: 14px; font-weight: 700` | 293 |
| `.step-dots` / `.step-dot` / `.on` | `gap: 3px; margin-top: 4px` / `22px × 4px; border-radius: 2px; background: var(--border-soft)` / `background: var(--accent)` | 294-296 |
| `.nav-btn` | `min-height: 44px; padding: 8px 10px; border: 2px solid var(--border-soft); border-radius: 8px; margin-bottom: 8px; font-size: 15px`; hover `var(--surface)` | 299-311 |
| `.nav-btn svg` | `18px × 18px` | 315 |
| `.nav-count` | `font-size: 12.5px; color: var(--fg-muted)` | 316 |
| `.nav-list` | `margin: 0 0 10px; max-height: 240px; overflow-y: auto` | 317 |
| `.nav-item` | `min-height: 40px; padding: 8px 10px; border-radius: 6px; font-size: 14px; border: 1px solid transparent`; hover `var(--surface)` + `var(--border-soft)` | 319-328 |
| `.nav-item` indent (inline) | `padding-inline-start: {(level−1)×12+10}px` | `ui/panel.ts:408` |
| `.nav-hint` | `font-size: 12.5px; color: var(--fg-muted); margin: 0 0 6px` | 329 |
| `.nav-empty` | `font-size: 13px; color: var(--fg-muted); padding: 6px 10px` | 330 |
| `.info-row` / `a` / `.info-label` | `font-size: 14px; margin-bottom: 6px` / `color: #0a48c2` / `color: var(--fg-muted)` | 333-335 |
| `.info-missing` | `font-size: 13px; line-height: 1.55; color: var(--fg-muted); background: var(--surface); border-inline-start: 4px solid var(--border); padding: 10px 12px; border-radius: 6px` | 336-344 |
| `.footer` | `border-top: 1px solid var(--border-soft); padding: 12px 16px; background: var(--surface)` | 347 |
| `.reset` | `min-height: 44px; border: 2px solid var(--border); border-radius: 8px; background: var(--bg); font-size: 15px; font-weight: 700; margin-bottom: 10px`; hover accent background, `--accent-fg` text, accent border | 348-358 |
| `.disclaimer` | `font-size: 12px; line-height: 1.6; color: var(--fg-muted); margin: 0`; `strong` `color: var(--fg)` | 365-366 |
| `.by` / `.by a` | `font-size: 12.5px; color: var(--fg-muted); margin: 12px 0 0; padding-top: 12px; border-top: 1px solid var(--border-soft); text-align: center` / `color: #0a48c2; font-weight: 700` | 371-379 |
| `.a11y-reading-guide` | `position: fixed; inset-inline: 0; top: 0; height: 40px; margin-top: -20px; background: rgba(255,214,0,0.28); border-top/bottom: 2px solid rgba(0,0,0,0.55); pointer-events: none; z-index: 2147483001; will-change: transform` | 382-394 |
| reduced motion | `* { transition: none !important; animation: none !important }` | 396-398 |
| forced colours | see W-083 | 402-409 |
| print | `:host { display: none !important }` | 411 |
| Panel placement (inline) | vertical offset `offset + 56 + 12` px; `max-height: min(720px, calc(100vh|100dvh − (2×offset+68)px))` | `widget.ts:168-177` |
| Live region (inline) | `position:absolute; width:1px; height:1px; margin:-1px; padding:0; overflow:hidden; clip:rect(0 0 0 0); clip-path:inset(50%); white-space:nowrap; border:0` | `announcer.ts:48-59` |

Icons (`ui/dom.ts`): generic icons use `viewBox 0 0 24 24`, `fill none`, `stroke currentColor`, `stroke-width 2`, round caps and joins (`:34-50`). Close is two diagonals (`:77-79`); chevron is `M6 9l6 6 6-6` (`:81-83`); the launcher icon is a filled head circle (cx 12, cy 4.2, r 2.2) plus a filled body path (`:53-75`). There are no transitions or animations other than the launcher scale and the switch slide; no other z-index values.

### 6.2 Host-page values (`host/host-styles.ts`)

| Feature | Values | Lines |
|---|---|---|
| Icon exclusion list | `svg, svg *, i, [class*="icon"], [class*="Icon"], [class*="fa-"], .material-icons` | 21 |
| Line spacing | `1.6`, `2` | 115-116 |
| Letter spacing | `0.12em`, `0.2em` | 118-119 |
| Word spacing | `0.16em`, `0.3em` | 121-122 |
| Readable font | `Arial, "Segoe UI", Tahoma, sans-serif` | 128 |
| Align | `text-align: start; text-justify: none` | 135-136 |
| Filters | `invert(1)`, `grayscale(1)`, `saturate(0.5)`, `saturate(1.6)`; identity fallbacks `invert(0)`, `saturate(1)`; media `invert(1)` | 156-182 |
| High contrast | background `#000`, text and borders `#fff`, links `#ffe600`, visited `#ffb3ff`, controls `2px solid #fff`, focus `3px solid #ffe600` offset `2px` | 195-220 |
| Highlight links | underline offset `2px`; outline `2px solid currentColor` offset `2px`; focused `4px` / offset `4px` | 226-235 |
| Hide images | `opacity: 0`; `background-image: none` | 246-252 |
| Stop motion | `.01ms` durations, `0s` delays, iteration count `1`, `scroll-behavior: auto` | 75-93 |
| Strong focus | `outline: 4px solid #ff8c00; outline-offset: 3px; box-shadow: 0 0 0 8px rgba(0,0,0,0.65)` | 261-263 |
| Large cursor | SVG 48×48, viewBox `0 0 32 32`, fill `#000`, stroke `#fff` width 1.5; arrow hotspot `6 2` + `auto`; hand hotspot `12 2` + `pointer` | 268-281 |

### 6.3 Contrast picking (`ui/color.ts`)

`parseHex` (`:10-21`) expands `#rgb` and reads `#rrggbb`; `luminance` (`:24-30`) is the WCAG relative-luminance formula with the 0.03928 threshold; `contrastRatio` (`:32-40`) returns `(L1+0.05)/(L2+0.05)` and returns `1` for unparsable input; `foregroundFor` (`:43-49`) returns `#ffffff` when white's ratio against the accent is greater than or equal to near-black `#111111`'s, otherwise `#111111`. It is used once, for `--accent-fg` (`widget.ts:109`). Nothing checks the accent itself against the white panel background, although the accent is drawn on white as the switch fill, lit dots, pressed borders and the choice tick. Tests: `test/pure.test.ts:76-92`.

---

## 7. Every user-facing string

From `i18n/he.ts` and `i18n/en.ts`. `{x}` marks a function parameter. "Unused" means no reference in `src/` outside the packs.

| Key | he.ts | en.ts | Hebrew | English | Used at |
|---|---|---|---|---|---|
| launcherLabel | 16 | 26 | פתיחת תפריט נגישות | Open accessibility menu | `widget.ts:185`, `:234`, `:517` |
| launcherLabelClose | 17 | 27 | סגירת תפריט נגישות | Close accessibility menu | `widget.ts:234`, `:505` |
| panelTitle | 18 | 28 | תפריט נגישות | Accessibility menu | `ui/panel.ts:107` |
| close | 19 | 29 | סגירה | Close | `ui/panel.ts:101` |
| reset | 20 | 30 | איפוס כל ההגדרות | Reset all settings | `ui/panel.ts:507` |
| resetDone | 21 | 31 | כל ההגדרות אופסו | All settings reset | `ui/panel.ts:511` |
| on | 22 | 32 | פועל | On | **unused** |
| off | 23 | 33 | כבוי | Off | **unused** |
| decrease | 24 | 34 | הקטנה | Decrease | `ui/panel.ts:257` |
| increase | 25 | 35 | הגדלה | Increase | `ui/panel.ts:263` |
| groupText | 28 | 38 | טקסט | Text | `ui/panel.ts:43` |
| groupColor | 29 | 39 | צבע וניגודיות | Colour and contrast | `ui/panel.ts:44` |
| groupMotion | 30 | 40 | תנועה ומיקוד | Motion and focus | `ui/panel.ts:45` |
| groupNav | 31 | 41 | ניווט | Navigation | `ui/panel.ts:46` |
| groupInfo | 32 | 42 | נגישות באתר | Site accessibility | `ui/panel.ts:47` |
| chipsLabel | 37 | 45 | מעבר לקטע | Jump to section | `ui/panel.ts:143` |
| chipText | 38 | 46 | טקסט | Text | `ui/panel.ts:55` |
| chipColor | 39 | 47 | צבע | Colour | `ui/panel.ts:56` |
| chipMotion | 40 | 48 | תנועה | Motion | `ui/panel.ts:57` |
| chipNav | 41 | 49 | ניווט | Navigation | `ui/panel.ts:58` |
| chipInfo | 42 | 50 | באתר | Site | `ui/panel.ts:59` |
| textSize | 45 | 53 | גודל טקסט | Text size | `features/index.ts:76` |
| textSizeDesc | 46 | 54 | הגדלת הטקסט באתר בלי לשנות את העיצוב שלו | Enlarges the text without changing the site's design | `features/index.ts:77` |
| lineHeight | 47 | 55 | מרווח שורות | Line spacing | `features/index.ts:86` |
| letterSpacing | 48 | 56 | מרווח אותיות | Letter spacing | `features/index.ts:95` |
| wordSpacing | 49 | 57 | מרווח מילים | Word spacing | `features/index.ts:104` |
| readableFont | 50 | 58 | גופן קריא | Readable font | `features/index.ts:113` |
| readableFontDesc | 51 | 59 | החלפת הגופן באתר בגופן ברור וקריא | Replaces the site font with a clear, legible one | `features/index.ts:114` |
| textAlign | 58 | 60 | יישור טקסט לימין | Remove justified text | `features/index.ts:121` |
| textAlignDesc | 59 | 61 | ביטול יישור דו-צדדי, שעלול להקשות על הקריאה | Cancels justified alignment, which can make reading harder | `features/index.ts:122` |
| contrast | 62 | 64 | ניגודיות | Contrast | `features/index.ts:135` |
| contrastHigh | 63 | 65 | ניגודיות גבוהה | High contrast | `features/index.ts:136` |
| contrastInvert | 64 | 66 | צבעים הפוכים | Inverted colours | `features/index.ts:136` |
| contrastMono | 65 | 67 | גווני אפור | Greyscale | `features/index.ts:136` |
| saturation | 66 | 68 | רוויית צבע | Colour saturation | `features/index.ts:147` |
| saturationLow | 67 | 69 | רוויה מופחתת | Reduced saturation | `features/index.ts:150` |
| saturationHigh | 68 | 70 | רוויה מוגברת | Increased saturation | `features/index.ts:150` |
| highlightLinks | 69 | 71 | הדגשת קישורים | Highlight links | `features/index.ts:158` |
| highlightLinksDesc | 70 | 72 | סימון כל הקישורים בקו תחתון ובמסגרת | Underlines and outlines every link | `features/index.ts:159` |
| hideImages | 71 | 73 | הסתרת תמונות | Hide images | `features/index.ts:166` |
| stopMotion | 74 | 76 | עצירת אנימציות | Stop animations | `features/index.ts:175` |
| stopMotionDesc | 75 | 77 | עצירת תנועה, הבהובים וניגון אוטומטי | Stops movement, flashing and autoplay | `features/index.ts:176` |
| focusOutline | 76 | 78 | הדגשת מיקוד מקלדת | Highlight keyboard focus | `features/index.ts:186` |
| focusOutlineDesc | 77 | 79 | מסגרת בולטת סביב הרכיב שנמצא במיקוד | A prominent outline around the focused element | `features/index.ts:187` |
| bigCursor | 78 | 80 | סמן עכבר גדול | Large mouse cursor | `features/index.ts:194` |
| readingGuide | 79 | 81 | סרגל קריאה | Reading ruler | `features/index.ts:201` |
| readingGuideDesc | 80 | 82 | פס אופקי שעוקב אחר העכבר ומסייע במעקב אחר השורה | A horizontal bar that follows the pointer to help track the line | `features/index.ts:202` |
| navHeadings | 83 | 85 | רשימת כותרות | Headings list | `ui/panel.ts:366` |
| navLandmarks | 84 | 86 | רשימת אזורים | Landmarks list | `ui/panel.ts:367` |
| navLinks | 85 | 87 | רשימת קישורים | Links list | `ui/panel.ts:368` |
| navEmpty | 86 | 88 | לא נמצאו פריטים בעמוד זה | No items found on this page | `ui/panel.ts:399` |
| navOpen | 87 | 89 | הצגה | Show | **unused** |
| navHint | 88 | 90 | בחירת פריט תדלג אליו בעמוד | Choosing an item jumps to it on the page | `ui/panel.ts:363` |
| navCountHeadings | 89 | 91 | `{n} כותרות בעמוד` | `{n} headings on this page` | `ui/panel.ts:366` |
| navCountLandmarks | 90 | 92 | `{n} אזורים בעמוד` | `{n} landmarks on this page` | `ui/panel.ts:367` |
| navCountLinks | 91 | 93 | `{n} קישורים בעמוד` | `{n} links on this page` | `ui/panel.ts:368` |
| navJumped | 92 | 94 | `מעבר אל {name}` | `Jumped to {name}` | `ui/panel.ts:414` |
| landmarkNames.banner | 94 | 96 | כותרת עליונה | Header | `nav/outline.ts:92-95` |
| landmarkNames.navigation | 95 | 97 | ניווט | Navigation | same |
| landmarkNames.main | 96 | 98 | תוכן ראשי | Main content | same |
| landmarkNames.complementary | 97 | 99 | תוכן משלים | Complementary content | same |
| landmarkNames.contentinfo | 98 | 100 | כותרת תחתונה | Footer | same |
| landmarkNames.search | 99 | 101 | חיפוש | Search | same |
| landmarkNames.form | 100 | 102 | טופס | Form | same |
| landmarkNames.region | 101 | 103 | אזור | Region | same (also the fallback) |
| statementLink | 105 | 107 | הצהרת הנגישות של האתר | This site's accessibility statement | `ui/panel.ts:450` |
| coordinator | 106 | 108 | רכז נגישות | Accessibility coordinator | `ui/panel.ts:457` (rendered with `: ` after it) |
| coordinatorPhone | 107 | 109 | טלפון | Phone | `ui/panel.ts:475` (with `: `) |
| coordinatorEmail | 108 | 110 | דוא״ל | Email | `ui/panel.ts:485` (with `: `) |
| infoMissing | 109-110 | 111-112 | בעל האתר לא הגדיר פרטי הצהרת נגישות ורכז נגישות. הדין הישראלי מחייב אתרים רבים לפרסם הצהרת נגישות ולמנות רכז נגישות. | The site owner has not provided accessibility statement or coordinator details. Israeli law requires many websites to publish an accessibility statement and appoint an accessibility coordinator. | `ui/panel.ts:495` |
| disclaimerShort | 120 | 115 | כלי זה מתאים תצוגה בלבד | This tool adjusts display only | `ui/panel.ts:519` (bold) |
| disclaimerLong | 121-122 | 116-117 | ואינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר. | and does not ensure conformance with SI 5568 or substitute for making this site accessible. | `ui/panel.ts:521` |
| byPrefix | 126 | 120 | תוסף | (empty string) | `ui/panel.ts:561` |
| byMiddle | 128 | 121 | נבנה בהתנדבות על ידי | built as a volunteer project by | `ui/panel.ts:562` |
| newTab | 129 | 122 | נפתח בכרטיסייה חדשה | opens in a new tab | `ui/panel.ts:546`, `:553` (as `{name} — {newTab}`) |
| featureFailed | 137 | 125 | `{label} — לא ניתן להחיל את ההגדרה` | `{label} — could not be applied` | `widget.ts:307` |
| announceOn | 138 | 126 | `{label} — פועל` | `{label} — on` | `ui/panel.ts:216` |
| announceOff | 139 | 127 | `{label} — כבוי` | `{label} — off` | `ui/panel.ts:216` |
| announceLevel | 140 | 128 | `{label} — {level}` | `{label} — {level}` | `ui/panel.ts:278`, `:340` |
| stepOf | 142 | 129 | `{n} מתוך {max}` | `{n} of {max}` | `ui/panel.ts:280` |
| levelOff | 143 | 130 | רגיל | Normal | `features/index.ts:136`, `:150` |
| levelNames[0..4] | 148 | 131 | רגיל · מוגדל · גדול · גדול מאוד · הגדול ביותר | Normal · Enlarged · Large · Very large · Largest | `features/index.ts:79` (text size) |
| spacingNames[0..2] | 149 | 132 | רגיל · מוגדל · רחב | Normal · Increased · Wide | `features/index.ts:15-18` (line, letter, word spacing) |

Visible text that lives outside the packs:

| Text | Where | Note |
|---|---|---|
| `−` (U+2212 minus sign) | `ui/panel.ts:259` | decrease button glyph |
| `+` | `ui/panel.ts:265` | increase button glyph |
| `✓` | `ui/styles.ts:233` | CSS `content` on the pressed choice |
| `…` | `nav/outline.ts:32` | appended to list labels longer than 80 characters |
| `: ` | `ui/panel.ts:457`, `:475`, `:485` | after the info labels |
| ` — ` | `ui/panel.ts:257`, `:263`, `:546`, `:553`; `nav/outline.ts:99` | joins stepper button names, link labels, landmark role and name |
| `, ` | `ui/panel.ts:280` | between level name and position in the stepper announcement |
| שקוף / Shakuf | `brand.ts:27`, `:36` | default product link text |
| יובל רחמים / Yuval Rahamim | `brand.ts:40`, `:42` | author link text, not configurable |
| `https://shakuf.yuvalrahamim.com`, `https://yuvalrahamim.com/` | `brand.ts:38`, `:52` | link targets |

---

## Observations

Facts from the code; nothing here was run in a browser.

**Inconsistencies**
1. `saturation` is a stepper whose levels are not degrees of one thing: "+" from 0 goes to "רוויה מופחתת" (reduced), then "רוויה מוגברת" (increased) (`features/index.ts:143-153`). The comment at `features/index.ts:127-130` gives exactly this reason for turning `contrast` into a choice.
2. The panel's stylesheet `max-height: min(82vh, 720px)` (`ui/styles.ts:116`) is always overridden by the inline `max-height` written by `widget.ts:174-177`.
3. Focus ring colour `--focus: #0b5fff` (`ui/styles.ts:34`) and the link colour `#0a48c2` (`ui/styles.ts:334`, `:379`) are fixed and do not follow the configured accent. The default accent equals `--focus`, which is why the close button needed a special case (`ui/styles.ts:148-151`). With a custom accent, any other control sitting on the accent header would have the same issue (only Close is there today).
4. `types.ts:107` says the accent "Must meet 4.5:1 on white". Nothing enforces it; `foregroundFor` only picks the text colour on the accent (6.3).
5. `readingGuideDesc` says the bar follows the mouse/pointer; it also follows keyboard focus (`host/reading-guide.ts:54-59`).
6. `stopMotionDesc` promises to stop "הבהובים" (flashing) and autoplay. The code covers CSS animations and transitions, and media present at the moment of the click (`features/index.ts:33-57`, `host-styles.ts:63-95`). GIFs, canvas, JS-driven animation and media inserted afterwards are not covered.
7. The `textAlign` rule does not use the icon exclusion list that the spacing and font rules use (`host-styles.ts:134` vs `:115-129`).
8. `README.md` lists only the four physical positions and omits `data-mount`, `data-lang`, `data-hidden`, `data-by-url`, `data-by-name`, `initialPrefs`, `window.shakuf` and `shakuf:ready` (`README.md:43-52`).
9. Comments in `types.ts:27`, `:34`, `:36`, `:50` still say these strings are Hebrew; they are now language-dependent.
10. `buildChoice` reuses the `.stepper` class for its wrapper (`ui/panel.ts:322`), and choice buttons reuse `.toggle` (`:331`).
11. Warning names are inconsistent: `position ignored`, `accent ignored` and `offset ignored` use the option name, `statement-url ignored` and `by-url ignored` use the attribute name without `data-`, and `data-mount …` / `data-motion-exclude …` use the full attribute name even when the value came from `mount()` (`config.ts:100`, `:107`, `:134`, `:140`, `:219`, `:240`, `:245-253`).
12. The `tsup.config.ts` comment says the script build leaks "no globals … beyond a single namespaced key", but it defines `window.__A11yIL__` (`tsup.config.ts:68`) and `auto.ts:105` also sets `window.shakuf`.
13. The `shakuf:ready` detail is the raw `A11yWidget`, not the `ShakufApi` wrapper. Calling `detail.destroy()` removes the widget but leaves `window.shakuf` in place, pointing at a destroyed instance (`widget.ts:568-570`, `auto.ts:91-94`).

**Dead code**
14. String keys `on`, `off` and `navOpen` (`he.ts:22-23`, `:87`; `en.ts:32-33`, `:89`) are never read.
15. `HostContext.announce` (`types.ts:27-28`) is passed to every feature (`widget.ts:260`) but no feature calls it.
16. `:host { position: fixed; z-index: 2147483000 }` (`ui/styles.ts:49-50`) is kept as documentation and fallback only; the comment says the inline values from `widget.ts:141-144` are what take effect. The focus-trap selector also lists `input`, `select` and `textarea` (`a11y/focus-trap.ts:16-18`), which the panel never renders.

**Possibly broken or fragile (inferred from code, not observed)**
17. `hide()` calls `close()` first, which returns focus to the launcher, and then sets the launcher `hidden` (`widget.ts:402-408`). If the launcher had focus, focus is then on a hidden element and drops to the document. The comment at `:404-405` describes the opposite intent.
18. With text size on, every `announce()` writes text into the live region, which is under `body`, so the scaler's MutationObserver sees added nodes and runs a full page rescan; it happens again when the region is cleared 4 s later (`announcer.ts:72-80`, `text-scaler.ts:181-197`). The scaler also does not skip `#shakuf-live` (`text-scaler.ts:92`).
19. `panel.sync()` runs after every control press, and each sync re-reads headings, landmarks and links from the whole page to refresh the counts (`ui/panel.ts:433-435`, `widget.ts:312`).
20. An expanded navigation list is not refreshed on reopen, so its items can be stale while its count is fresh (`ui/panel.ts:390-435`).
21. The live region is created on the first `announce()` and filled one frame later (`announcer.ts:29-63`, `:75-76`), so the first announcement goes into a region that did not exist a frame before (some screen readers ignore live regions that are inserted and filled together).
22. `aria-modal="true"` (`ui/panel.ts:90`) with no inert host page and no click-outside close; Escape works only while focus is inside the shadow root (`a11y/focus-trap.ts:89`).
23. List visibility checks `aria-hidden` only on the element itself, not ancestors, so items inside an `aria-hidden` container are listed (`nav/outline.ts:24`).
24. Landmarks named by `aria-labelledby` are listed with the generic role name only (`nav/outline.ts:96`).
25. The reading ruler's z-index puts it above the open panel (`ui/styles.ts:392`).
26. The language observer watches `lang` only, not `dir` (`widget.ts:219`). A language switch while the panel is open rebuilds it, losing expanded lists and scroll position (`widget.ts:246-250`).
27. Reset announces "כל ההגדרות אופסו" even when a feature failed to undo itself (`ui/panel.ts:509-512`, `widget.ts:356`).
28. `coordinatorEmail` is not validated and goes straight into `mailto:` (`config.ts:251`, `ui/panel.ts:486`).
29. On a viewport narrower than 394px, the panel's far edge sits `24 − offset` px from the viewport edge, so it overflows when `offset` > 24 (`ui/styles.ts:115`, `widget.ts:174-175`).
30. The nav-list chevron has no expanded-state style (`ui/styles.ts:299-330`).
31. Host-page effects have no `@media screen` guard, so they print (`host-styles.ts:113-282`).

**Untested behaviour** (no test in `packages/core/test/` exercises these)
32. Any click on a panel control: toggles, steppers (including `aria-disabled` at bounds), choice re-press, chips, close button, reset button, navigation lists and jumps.
33. Every announcement (W-060 to W-066) and the live region's content and timing.
34. Error isolation and rollback (W-018, W-079).
35. Visible effect of every feature except high-contrast link colour; the invert and saturation composition; the `motionExclude` selector in the generated CSS; the reading ruler.
36. The site-accessibility section, the info-missing state, phone links in the panel, attribution text, links, `rel` and transliteration.
37. `hide()`, `show()`, `toggle()`, `data-hidden` rendering, the seven non-default positions, `--accent-fg` application, `data-mount` and its fallback, `readConfig` / `document.currentScript` parsing, `warnIfScriptUnknown`.
38. The whole `auto.ts` path: `window.shakuf`, its `destroy()` removing the global, `DOMContentLoaded` start, `mount failed` logging.
39. Focus return to a host-page element when opened by API; focus fallback to the launcher.
40. Reduced motion, forced colours, print, short and narrow viewports (CSS only; jsdom has no layout, as `vitest.config.ts` notes).
41. The text scaler's MutationObserver rescan of added content.
