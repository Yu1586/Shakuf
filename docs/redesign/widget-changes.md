# Widget changes from 0.4.2 (Phase 6 rebuild)

Every change a visitor or an installer can see, from 0.4.2 to the rebuilt
widget on `redesign/phase-1`, 2026-12-07. Sources: `design-system.md` §7–§11 and
the decision log, 2026-12-07. The version is not bumped yet.

Not changed: the 14 features and what each does to the page; the storage key
`shakuf:prefs:v1` and its format; every `data-*` option and `mount()` option
from 0.4.2, their names, defaults (except the accent) and validation; the
8 positions and the offset range; the `window.shakuf` API; language detection
and following `<html lang>`; the navigation lists; the site-info rows; the
disclaimer and attribution text; printing never shows the widget.

## Visitor-visible

### Launcher
- A rounded 56 px tile in place of the circle, with a two-tone ring (white
  inside, ink outside) so it shows on any page colour.
- Default colour `#007C80` (turquoise) in place of `#0b5fff`.
- On a pale accent the icon is ink `#0F1E22` in place of `#111111`.
- On a phone it hides while the panel is open.

### Panel shell
- New look throughout: tokens, type and spacing from the design system.
- System font stack (`system-ui`, Segoe UI, Noto Sans Hebrew and others) in
  place of Arial first.
- A dark theme. It follows the OS setting, unless the installer forces one with
  `data-theme`.
- Header: the Shakuf mark (22 px), the title, and a close button that shows ✕
  and the word "סגירה" / "Close". It used to be an icon with an `aria-label`.
- Layouts by viewport:
  - The default card scrolls as a whole, with the header and tabs stuck.
  - Where the card can be at least 580 px tall, it pins: only the settings area
    scrolls.
  - 480 px wide or less: a bottom sheet that leaves at least 250 px of page
    visible.
  - Short and wide screens (560 px tall or less, wider than 480 px): a
    full-height card beside the launcher, never over it.

### Organisation
- The five groups are tabs: טקסט · צבע · תנועה · ניווט · באתר (Text · Colour ·
  Motion · Navigation · Site). Before, the groups were stacked sections behind
  "jump" chips.
- The group names are shorter: "צבע וניגודיות" became "צבע", "תנועה ומיקוד"
  became "תנועה" and "נגישות באתר" became "באתר". English changed the same way.
- The selected tab is remembered while the page stays open.
- "השכבה שלך" (Your layer), new, at the top:
  - one chip per active change, and pressing a chip turns that change off;
  - "עוד n" / "פחות" shows the rest;
  - a count, for example "2 שינויים".

### Controls
- Toggle rows show the state word "פועל" / "כבוי" (On / Off) and are 64 px tall.
- Steppers show "level · n מתוך m" and a segmented meter. The buttons read
  "− הקטנה" / "+ הגדלה", not bare − / +.
- Contrast options are rows with a tick on the chosen one.

### Reset, undo and hiding
- "איפוס כל ההגדרות" is `aria-disabled` when nothing is on.
  - Pressing it then does nothing and announces nothing. Before, it always
    announced.
- After a reset, "ביטול האיפוס" (Undo reset) restores the previous settings.
  - Any other change drops the undo.
  - `reset()` from the API is still final.
- "הסתרת הכפתור" (Hide the button), new:
  - it hides the launcher until the tab is closed;
  - a toast appears where the launcher was, with "ביטול" (Undo);
  - the toast closes on Undo, on Escape, on a press outside the widget, or when
    focus moves to the page (Phase 8). Closing it keeps the button hidden.

### Focus and keyboard
- The panel is non-modal: Tab can leave it while it is open. It is a
  `role="region"`; it was `role="dialog"` with `aria-modal="true"` and a focus
  trap.
- On open, focus goes to the panel title. Before, it went to the panel
  container.
- Tabs use one Tab stop and the arrow keys: ← is next in RTL, → in LTR; Home
  and End go to the ends.
- Escape closes, in this order:
  1. the hide toast;
  2. an open navigation list (focus goes to its button);
  3. the panel.

  Escape on the host page is not handled. Before, Escape inside the panel closed
  it at once, even with a list open.
- Where focus lands:
  - reset moves it to "ביטול האיפוס";
  - undo moves it back to reset;
  - removing a chip moves it to the next chip, else the count;
  - hiding moves it to the toast's Undo;
  - Undo in the toast moves it to the launcher;
  - Escape on the toast moves it to where focus was before the panel opened. If
    that was the launcher (now hidden), focus goes back to the document.
- On close, focus returns to where it was when the panel opened, but only if
  focus is still in the widget. A visitor who has moved onto the page keeps
  their place.
- Focus-cover (WCAG 2.2 SC 2.4.11): when a page element under the card takes
  focus, the widget tries each step in turn:
  1. scroll the page;
  2. move the card to the other side;
  3. fold the card to its header;
  4. if the header still covers the element, hide the card until focus comes
     back.
- On a phone, any page element taking focus closes the bottom sheet, including
  focus that wraps through the browser's own UI (Phase 8).
- Focus-cover never scrolls a page element above the page's
  `scroll-padding-top`, or under a host's fixed or sticky bar (checked with
  `elementFromPoint` after the scroll); it flips the card instead. Its own
  scroll is instant, even on a smooth-scrolling host, and an element that takes
  focus off screen is checked again once the browser's scroll to it settles
  (Phase 8).
- When the "באתר" tab has nothing focusable (no statement link, phone or email
  set), its tab panel is a Tab stop, so the missing-details notice is reached in
  focus mode (Phase 8).

### Screen-reader announcements
- The format changed from "label — value" to "label: value". For example,
  "גופן קריא: פועל" and "גודל טקסט: גדול, 2 מתוך 4".
- Failures read "label: לא ניתן להחיל את ההגדרה" / "label: could not be applied".
- The reset message gains a full stop: "כל ההגדרות אופסו." / "All settings reset.".
- New messages:
  - "האיפוס בוטל." (Reset undone.);
  - "הכפתור הוסתר עד סוף הביקור." (The button is hidden until the end of this
    visit.);
  - "הכפתור מוצג שוב." (The button is shown again.).
- Announcements wait for 250 ms without another press, so a burst of presses is
  announced once, with its last state. Before, the delay was one animation
  frame.
- The live region is still in the light DOM, still `role="status"`. It is
  created, empty, at the visitor's first change, and filled 250 ms later, so it
  is in the accessibility tree before its first message (Phase 8; nothing is
  created on load).
- The navigation counts use the singular for one: "כותרת אחת בעמוד", "1 heading
  on this page" (Phase 8). An open list is refilled when the menu reopens.

### Text
- The missing-details notice is impersonal and states no legal duty: "פרטי הצהרת
  הנגישות ורכז הנגישות לא הוגדרו באתר הזה." / "No accessibility statement or
  coordinator details are set on this site." The second sentence, about what
  Israeli law requires, is removed (not in the verified sources). It used to start "בעל האתר לא הגדיר…" / "The site owner
  has not provided…".

### Motion
- Panel motion follows one switch. It stops when:
  - the OS asks for reduced motion;
  - the widget's own "עצירת אנימציות" is on;
  - the page sets `html[data-motion="paused"]` (new).

## Installer-visible

- **Default accent** `#007C80`, was `#0b5fff`:
  - the launcher uses the installer's colour exactly;
  - inside the panel, the colour is adjusted per theme, lightness only, so state
    marks, text, the chosen-option tint and the focus ring keep their contrast
    on any input (eight guarantees, `ui/accent.ts`).
- **`data-theme` / `theme`** (new):
  - `light` or `dark` forces the panel theme;
  - `auto` or absent follows the OS;
  - any other value is ignored with `[shakuf] theme ignored: <value>`.
- **`sessionStorage` key `shakuf:hidden:v1`** (new), written only by the
  visitor's "הסתרת הכפתור":
  - while it is set, the launcher starts hidden;
  - the host's `show()` clears it and shows the launcher;
  - `hide()` never writes it;
  - the host's last `show()` / `hide()` call wins.

  Before, the widget wrote nothing to `sessionStorage`.
- **Host box**:
  - `#shakuf-root` now carries `display: block`, `opacity: 1` and
    `visibility: visible` inline, all `!important` (Q15), so page CSS can no
    longer hide the widget;
  - to hide it, use `data-hidden` or `hide()`;
  - `position: fixed` is unchanged, and neither it nor the z-index is
    `!important`.
- **`data-z-index` / `zIndex`** (new, Phase 8; principle 17, decided at the
  Phase 3 gate):
  - the stacking level of `#shakuf-root` (launcher, card and toast), and in
    inline mode of the `#shakuf-ruler` host; the inline panel stays in the flow;
  - default 2147483000, as before;
  - an integer from 0 to 2147483647, written inline on the host;
  - anything else is ignored with `[shakuf] z-index ignored: <value>`;
  - use: lower it so the site's own dialogs or cookie banner sit above the
    widget.
- **Phone sheet height on short screens** (Phase 8): the sheet is at most
  `max(min(70dvh, 100dvh − 250px), min(100dvh − 16px, 300px))`. On screens
  under about 550 px tall (400% zoom) the floor wins over "leave 250 px of
  page", so the menu is always reachable; below 400 px the header and tabs
  scroll with the sheet. See design-system.md §7.3.
- **Card width** (Phase 8): `min(380px, 100vw − inline offset − 16px)`, so an
  offset over 100 px no longer pushes the card off a 481–580 px screen.
- **Panel header** is a `div`, not `<header>` (Phase 8), so the page gets no
  second `banner` landmark.
- **CSS custom properties moved**:
  - `--accent` and `--accent-fg` are gone from `#shakuf-root`;
  - the launcher colour is now `--sk-launch` / `--sk-launch-fg` on the `.sk`
    wrapper inside the shadow root;
  - they are written only for a non-default accent;
  - in the built file these names are shortened.
- **Placement**:
  - the launcher and panel no longer carry inline `top` / `right` /
    `inset-inline-*` styles;
  - placement is `data-pos` and `--sk-off` on `.sk`, applied by the stylesheet;
  - the 8 positions, the offset range and how logical positions flip with the
    language are the same.
- **Shadow DOM structure**:
  - the shadow root holds `<style>`, one `div.sk` wrapper (launcher, panel,
    toast) and the reading ruler;
  - the panel is a `<section>`;
  - in `dist/` every class except `sk` is shortened to one or two letters;
  - anything that selected the 0.4.2 classes (`.launcher`, `.panel`, `.toggle`
    and others) no longer matches.
- **Browser floor**: Safari 14.1, Chrome 88, Firefox 85. The panel CSS is built
  for those targets with lightningcss (a new devDependency, build time only).
- **Size**: `dist/shakuf.js` is 21.14 KB gzip (18.77 KB brotli), measured on
  2026-12-07 after the Phase 8 fixes (focus-cover, sheet floor, toast, z-index,
  tab stop, singular counts), which cost 0.51 KB over the Phase 7 build's
  20.75 KB. Inline mode cost 0.52 KB gzip over the rebuild's 20.25 KB. 0.4.2 measured
  16,617 bytes gzip and 14,666 brotli (`spike/REPORT.md`). The budget is now 22 KB (decision log, H8). It is still one file:
  the build fails if `dist/` has a `.css` file.
- **Type** `WidgetConfig` gains `theme: 'light' | 'dark' | 'auto' | null` and
  `inline: Element | string | null`, and in Phase 8 `zIndex: number`.
  `normalizeConfig({})` includes `theme: null`, `inline: null` and
  `zIndex: 2147483000`.
- **Inline mode** (new): `data-inline="<css selector>"` on the script tag, or
  `mount({ inline: Element | selector })`.
  - The panel renders inside the target, in the page flow (`#shakuf-root` is
    `position: relative; height: 100%` there), always open and non-modal.
  - No corner launcher, no close button, no "הסתרת הכפתור". Placement, the
    layouts, the phone sheet and focus-cover do not apply. Focus is not moved on
    mount.
  - The panel is as wide as the target and at most as tall: a shorter target
    scrolls it; a target with no set height gets the panel's natural height.
  - Every feature still applies to the whole page. The reading ruler is drawn
    from a second fixed host, `#shakuf-ruler`, in the mount target, so a
    transformed or clipping container cannot trap it. Storage, announcements,
    the motion bridge, `data-theme` and the accent are unchanged.
  - API: `open()` focuses the panel title and scrolls it into view (nothing
    while hidden); `close()` is a no-op, and `toggle()` acts as `open()`;
    `hide()` / `show()` hide and show the inline panel, and `hidden` reports
    it; `data-hidden` / `hidden: true` start it hidden. The session hide key is
    not read or written.
  - Escape closes an open navigation list and is consumed; with none open it is
    left to the page.
  - A target that is missing, an invalid selector or a detached element: one
    console warning (`[shakuf] data-inline matched no element: <sel>. Showing
    the launcher instead.`, or the matching wording) and the normal launcher.
