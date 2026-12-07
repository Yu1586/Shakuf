/**
 * Shadow-DOM styles for the launcher and the panel (design-system.md §2.3, §4, §5, §7, §8).
 *
 * The CSS lives here as a string, never in a `.css` file: tsup extracts a
 * `.css` import into a second file, and the widget is one file (H8). The build
 * (tsup.config.ts) minifies this string with lightningcss for the widget's
 * browser floor (Safari 14.1, Chrome 88, Firefox 85) and shortens every `sk-*`
 * class and `--sk-*` property name, consistently with the TypeScript that uses
 * them. Tests and the source read it as written.
 *
 * Isolation (§8): `:host { all: initial }`, then one wrapper, `.sk`, that resets
 * itself and declares every `--sk-*` token the panel reads. The host page's
 * inherited colour, font, letter-spacing and custom properties stop there.
 * Sizes are px throughout, so a host's root font size changes nothing.
 *
 * What the widget writes on `.sk` (and nothing else does): `dir`, `lang`,
 * `data-pos`, `--sk-off`, `data-theme` (light or dark only), `data-motion=off`,
 * `data-fit=pin`, `data-flip`, `data-fold`, and the accent properties.
 *
 * Write no backticks and no dollar-brace in this string: it is a template literal.
 */

export const PANEL_STYLES = /* css */ `
:host { all: initial; position: fixed; z-index: 2147483000; }
/* The host's z-index is also written inline from data-z-index (widget.ts pinHostStacking). */
[hidden] { display: none !important; }

/* ---- Tokens: light (default) ------------------------------------------ */
/* The accent set (--sk-al … --sk-fd) defaults to the tuned turquoise presets;
   the widget overrides it inline for any other installer colour (ui/accent.ts). */
.sk {
  --sk-al: #007C80; --sk-aol: #FFFFFF; --sk-atl: #006D72; --sk-asl: #DDF4F4; --sk-fl: #2A4FB5;
  --sk-ad: #3FD0CA; --sk-aod: #141413; --sk-atd: #5ED8D2; --sk-asd: #12393A; --sk-fd: #8FB8FF;
  --sk-launch: #007C80; --sk-launch-fg: #FFFFFF;
  --sk-bg: #FFFFFF; --sk-soft: #F4F8F8; --sk-fg: #0F1E22; --sk-muted: #475A5F;
  --sk-line: #DFE8E9; --sk-edge: #6F8287;
  --sk-accent: var(--sk-al); --sk-on-accent: var(--sk-aol); --sk-accent-text: var(--sk-atl);
  --sk-accent-soft: var(--sk-asl); --sk-focus: var(--sk-fl);
  --sk-shadow: 0 0 0 1px #DFE8E9, 0 8px 24px rgb(15 30 34 / .10), 0 24px 56px rgb(15 30 34 / .12);
}

/* ---- Isolation and base ----------------------------------------------- */
/* all:initial does not reset direction, so .sk[dir] holds. color-scheme is
   declared here, after the reset, so the reset cannot wipe it. */
.sk {
  all: initial;
  display: block;
  font: 400 16px/1.45 system-ui, "Segoe UI", "Noto Sans Hebrew", "Arial Hebrew", Tahoma, Arial, sans-serif;
  color: var(--sk-fg);
  text-align: start;
  -webkit-text-size-adjust: 100%;
  color-scheme: light;
  --sk-move: 1;
  --sk-off: 20px;
  /* Card offset from its block edge (above or below the 56 px launcher plus a
     12 px gap) and from its inline edge. The short-screen layout changes both. */
  --sk-pb: calc(var(--sk-off) + 68px);
  --sk-pi: var(--sk-off);
}

/* ---- Tokens: dark, by the OS or forced by data-theme ------------------ */
@media (prefers-color-scheme: dark) {
  .sk:not([data-theme=light]) {
    --sk-bg: #242422; --sk-soft: #1B1B1A; --sk-fg: #F0F0EC; --sk-muted: #B4B4AE;
    --sk-line: #333331; --sk-edge: #85857F;
    --sk-accent: var(--sk-ad); --sk-on-accent: var(--sk-aod); --sk-accent-text: var(--sk-atd);
    --sk-accent-soft: var(--sk-asd); --sk-focus: var(--sk-fd);
    --sk-shadow: 0 0 0 1px rgb(255 255 255 / .08), 0 16px 48px rgb(0 0 0 / .55);
    color-scheme: dark;
  }
}
.sk[data-theme=dark] {
  --sk-bg: #242422; --sk-soft: #1B1B1A; --sk-fg: #F0F0EC; --sk-muted: #B4B4AE;
  --sk-line: #333331; --sk-edge: #85857F;
  --sk-accent: var(--sk-ad); --sk-on-accent: var(--sk-aod); --sk-accent-text: var(--sk-atd);
  --sk-accent-soft: var(--sk-asd); --sk-focus: var(--sk-fd);
  --sk-shadow: 0 0 0 1px rgb(255 255 255 / .08), 0 16px 48px rgb(0 0 0 / .55);
  color-scheme: dark;
}

/* ---- Motion: one token, three stop paths (§5) ------------------------- */
@media (prefers-reduced-motion: reduce) { .sk { --sk-move: 0; } }
.sk[data-motion=off] { --sk-move: 0; }

.sk *, .sk ::before, .sk ::after { box-sizing: border-box; }
:where(.sk) :where(h2, h3, p, ul) { margin: 0; font: inherit; }
:where(.sk) :where(button) {
  font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0;
  cursor: pointer; text-align: inherit;
}
:where(.sk) :where(svg) { flex: none; inline-size: 18px; block-size: 18px; }
.sk :focus-visible { outline: 3px solid var(--sk-focus); outline-offset: 2px; }

/* ---- Placement: today's 8 positions, one rule per edge (§7.1) --------- */
.sk-launch, .sk-panel, .sk-toast { position: fixed; }
.sk[data-pos^=bottom] .sk-launch, .sk[data-pos^=bottom] .sk-toast { bottom: var(--sk-off); }
.sk[data-pos^=bottom] .sk-panel { bottom: var(--sk-pb); }
.sk[data-pos^=top] .sk-launch, .sk[data-pos^=top] .sk-toast { top: var(--sk-off); }
.sk[data-pos^=top] .sk-panel { top: var(--sk-pb); }
.sk[data-pos$=right] .sk-launch, .sk[data-pos$=right] .sk-toast { right: var(--sk-off); }
.sk[data-pos$=right] .sk-panel { right: var(--sk-pi); }
.sk[data-pos$=left] .sk-launch, .sk[data-pos$=left] .sk-toast { left: var(--sk-off); }
.sk[data-pos$=left] .sk-panel { left: var(--sk-pi); }
.sk[data-pos$=start] .sk-launch, .sk[data-pos$=start] .sk-toast { inset-inline-start: var(--sk-off); }
.sk[data-pos$=start] .sk-panel { inset-inline-start: var(--sk-pi); }
.sk[data-pos$=end] .sk-launch, .sk[data-pos$=end] .sk-toast { inset-inline-end: var(--sk-off); }
.sk[data-pos$=end] .sk-panel { inset-inline-end: var(--sk-pi); }

/* Focus-cover (Q5, a11y/focus-cover.ts). data-flip moves the card to the other
   inline edge while a page element under it has focus; data-fold collapses it
   to its header, and data-fold=all hides the card until focus comes back. */
.sk[data-flip][data-pos$=right] .sk-panel { right: auto; left: var(--sk-pi); }
.sk[data-flip][data-pos$=left] .sk-panel { left: auto; right: var(--sk-pi); }
.sk[data-flip][data-pos$=start] .sk-panel { inset-inline-start: auto; inset-inline-end: var(--sk-pi); }
.sk[data-flip][data-pos$=end] .sk-panel { inset-inline-end: auto; inset-inline-start: var(--sk-pi); }
.sk[data-fold] .sk-panel > :not(.sk-head) { display: none; }
.sk[data-fold=all] .sk-panel { display: none; }

/* ---- Launcher (§7.2): a 56 px tile in the installer's exact colour ---- */
/* Two-tone ring, white inside and ink outside, so one band clears the host. */
.sk-launch {
  inline-size: 56px; block-size: 56px; border-radius: 16px;
  display: grid; place-items: center;
  background: var(--sk-launch); color: var(--sk-launch-fg);
  box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #0F1E22, 0 6px 18px rgb(0 0 0 / .22);
  transition: box-shadow 100ms;
}
.sk-launch svg { inline-size: 30px; block-size: 30px; }
.sk-launch:hover { box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #0F1E22, 0 10px 28px rgb(0 0 0 / .34); }
.sk-launch:focus-visible {
  outline: 0;
  box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 5px #0F1E22, 0 0 0 8px #FFFFFF, 0 0 0 9px #0F1E22;
}

/* ---- Panel shell (§7.3) ----------------------------------------------- */
/* The default layout, which needs no script: the whole card scrolls, with the
   header and tabs stuck and scroll padding keeping focus clear of them. */
.sk-panel {
  inline-size: min(380px, calc(100vw - var(--sk-pi) - 16px));
  max-block-size: min(720px, calc(100vh - 2 * var(--sk-off) - 68px));
  display: flex; flex-direction: column;
  background: var(--sk-bg); border-radius: 20px; box-shadow: var(--sk-shadow);
  overflow-y: auto; overscroll-behavior: contain;
  scroll-padding-block: 124px 8px;
  animation: sk-in calc(120ms + 120ms * var(--sk-move)) cubic-bezier(.2, 0, 0, 1);
}
@keyframes sk-in { from { opacity: 0; transform: translateY(calc(12px * var(--sk-move))); } }
.sk-head, .sk-tabs { position: sticky; z-index: 2; background: var(--sk-bg); }
.sk-head { inset-block-start: 0; }
.sk-tabs { inset-block-start: 64px; }
.sk-head, .sk-layer, .sk-tabs, .sk-body, .sk-foot { flex: none; }

/* Pinned card: only when the card can be at least 580 px tall (data-fit=pin). */
.sk[data-fit=pin] .sk-body {
  flex: 1 1 auto; min-block-size: 160px;
  overflow-y: auto; overscroll-behavior: contain; scroll-padding-block: 8px;
}
.sk[data-fit=pin] .sk-chips.sk-open { max-block-size: 148px; overflow-y: auto; }

/* Bottom sheet: 480 wide or less, any position. At least 250 px of page stays
   visible, except on short screens (under 550 px, e.g. 400% zoom): there the
   sheet keeps a usable 300 px, or the whole screen less 16 px, so the menu is
   always reachable. The page can be seen again by closing it or tabbing out. */
@media (max-width: 480px) {
  .sk[data-pos] .sk-launch, .sk[data-pos] .sk-toast {
    bottom: calc(16px + env(safe-area-inset-bottom, 0px)); top: auto;
  }
  .sk[data-pos] .sk-panel {
    inset: auto 0 0 0; inline-size: auto;
    max-block-size: max(min(70vh, calc(100vh - 250px)), min(calc(100vh - 16px), 300px));
    max-block-size: max(min(70dvh, calc(100dvh - 250px)), min(calc(100dvh - 16px), 300px));
    border-radius: 20px 20px 0 0;
    padding-block-end: env(safe-area-inset-bottom, 0px);
  }
  .sk[data-pos] .sk-toast { inset-inline: 16px; }
  .sk-launch[aria-expanded=true] { visibility: hidden; }
}

/* A very short sheet (400% zoom): the header and tabs (124 px) scroll with the
   card instead of sticking, so every row can come fully into view, as in 0.4.2. */
@media (max-width: 480px) and (max-height: 400px) {
  .sk[data-pos] .sk-head, .sk[data-pos] .sk-tabs { position: static; }
  .sk[data-pos] .sk-panel { scroll-padding-block: 8px; }
}

/* Short and wide: a full-height card beside the launcher, never over it. */
@media (max-height: 560px) and (min-width: 481px) {
  .sk { --sk-pb: 12px; --sk-pi: calc(var(--sk-off) + 68px); }
  .sk-panel { inline-size: min(380px, calc(100vw - var(--sk-off) - 80px)); max-block-size: calc(100vh - 24px); }
}

/* ---- Header (§7.4) ---------------------------------------------------- */
.sk-head {
  display: flex; align-items: center; gap: 12px; block-size: 64px;
  padding-block: 12px 8px; padding-inline: 20px 12px;
}
.sk-head .sk-mark { inline-size: 22px; block-size: 22px; }
.sk-mf { fill: var(--sk-fg); }
.sk-ma { fill: var(--sk-accent); }
.sk-title { flex: 1; font-size: 18px; font-weight: 700; line-height: 1.2; }
.sk-title:focus { outline: 0; }
.sk-title:focus-visible { outline: 3px solid var(--sk-focus); outline-offset: 2px; }
.sk-close {
  display: inline-flex; align-items: center; gap: 6px; min-block-size: 44px;
  padding-inline: 12px; border-radius: 10px; font-weight: 600; color: var(--sk-muted);
}
.sk-close:hover { background: var(--sk-soft); color: var(--sk-fg); }

/* ---- Your layer (§7.5) ------------------------------------------------ */
.sk-layer { margin-inline: 12px; padding: 12px; border-radius: 10px; background: var(--sk-soft); }
.sk-layer h3 { font-weight: 700; }
.sk-chips { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 8px; }
.sk-chip {
  display: inline-flex; align-items: center; gap: 6px; min-block-size: 44px;
  padding-inline: 12px 10px; border-radius: 999px; border: 1px solid var(--sk-edge);
  background: var(--sk-bg); font-size: 15px;
}
.sk-chip svg { inline-size: 16px; block-size: 16px; }
.sk-chip:hover { border-color: var(--sk-fg); }
.sk-more { font-weight: 700; padding-inline: 14px; }
.sk-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.sk-l { font-weight: 700; }
.sk-n, .sk-v, .sk-d, .sk-st, .sk-hint, .sk-empty, .sk-count {
  font-size: 15px; color: var(--sk-muted); font-variant-numeric: tabular-nums;
}

/* ---- Tabs (§7.6) ------------------------------------------------------ */
.sk-tabs { display: flex; padding: 12px 12px 0; border-block-end: 1px solid var(--sk-line); }
.sk-tab {
  flex: 1; min-block-size: 48px; display: inline-flex; align-items: center; justify-content: center;
  gap: 4px; padding-inline: 4px; color: var(--sk-muted);
  border-block-end: 3px solid transparent; margin-block-end: -1px;
}
.sk-tab:hover { color: var(--sk-fg); background: var(--sk-soft); }
.sk-tab[aria-selected=true] { color: var(--sk-fg); font-weight: 700; border-block-end-color: var(--sk-accent); }
.sk-tab:focus-visible, .sk-item:focus-visible { outline-offset: -3px; }
.sk-body { padding: 4px 20px 12px; }

/* ---- Stepper (§7.7) and segmented choice (§7.9) ----------------------- */
.sk-step, .sk-choice { padding-block: 16px; border-block-end: 1px solid var(--sk-line); }
.sk-meter { display: flex; gap: 4px; margin-block: 10px 12px; }
.sk-meter i { flex: 1; block-size: 6px; border-radius: 4px; background: var(--sk-line); }
.sk-meter i.sk-on { background: var(--sk-accent); }
.sk-btns, .sk-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.sk-btn, .sk-opt {
  display: flex; align-items: center; gap: 8px; min-block-size: 44px; padding-inline: 12px;
  border-radius: 10px; border: 1px solid var(--sk-edge); background: var(--sk-bg);
}
.sk-btn { justify-content: center; font-weight: 600; }
.sk-btn:hover, .sk-opt:hover { border-color: var(--sk-fg); background: var(--sk-soft); }
.sk-btn:active { background: var(--sk-line); }
.sk-btn[aria-disabled=true] { color: var(--sk-muted); border-color: var(--sk-line); background: var(--sk-bg); cursor: default; }
.sk-opts { margin-block-start: 10px; }
.sk-opt { min-block-size: 48px; text-align: start; }
.sk-opt svg { visibility: hidden; color: var(--sk-accent); inline-size: 16px; block-size: 16px; }
.sk-opt[aria-pressed=true] {
  border: 2px solid var(--sk-accent); padding-inline: 11px;
  background: var(--sk-accent-soft); font-weight: 700;
}
.sk-opt[aria-pressed=true] svg { visibility: visible; }

/* ---- Toggle row and switch (§7.8) ------------------------------------- */
.sk-tog {
  display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 4px 12px;
  inline-size: 100%; min-block-size: 64px; padding-block: 12px;
  border-block-end: 1px solid var(--sk-line);
}
.sk-tog:focus-visible { outline-offset: -3px; border-radius: 10px; }
.sk-tl { display: grid; gap: 2px; }
.sk-tog[aria-pressed=true] .sk-st { color: var(--sk-fg); font-weight: 700; }
.sk-sw {
  position: relative; inline-size: 44px; block-size: 26px; border-radius: 999px;
  border: 2px solid var(--sk-edge); background: var(--sk-bg);
}
.sk-sw::after {
  content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px;
  inline-size: 16px; block-size: 16px; border-radius: 50%; background: var(--sk-edge);
  transition: transform calc(100ms * var(--sk-move)) cubic-bezier(.2, 0, 0, 1);
}
.sk-tog:hover .sk-sw { border-color: var(--sk-fg); }
.sk-tog[aria-pressed=true] .sk-sw { background: var(--sk-accent); border-color: var(--sk-accent); }
.sk-tog[aria-pressed=true] .sk-sw::after { background: var(--sk-on-accent); transform: translateX(-18px); }
.sk[dir=ltr] .sk-tog[aria-pressed=true] .sk-sw::after { transform: translateX(18px); }
.sk-tog:last-child, .sk-step:last-child, .sk-choice:last-child { border-block-end: 0; }

/* ---- Navigation lists (§7.10) ----------------------------------------- */
.sk-nav {
  display: flex; align-items: center; gap: 10px; inline-size: 100%; min-block-size: 48px;
  border-block-end: 1px solid var(--sk-line); font-weight: 700;
}
.sk-nav .sk-count { margin-inline-start: auto; font-weight: 400; }
.sk-nav svg { transition: transform calc(100ms * var(--sk-move)); }
.sk-nav[aria-expanded=true] svg { transform: rotate(-90deg); }
.sk[dir=ltr] .sk-nav svg { transform: scaleX(-1); }
.sk[dir=ltr] .sk-nav[aria-expanded=true] svg { transform: rotate(-90deg); }
.sk-list { list-style: none; padding: 0; margin-block: 4px 8px; max-block-size: 240px; overflow-y: auto; }
.sk-item {
  display: flex; align-items: center; gap: 10px; inline-size: 100%; min-block-size: 48px;
  padding-inline: 10px; border-radius: 10px;
}
.sk-item:hover { background: var(--sk-soft); color: var(--sk-accent-text); }
.sk-hint { padding-block: 12px 4px; }
.sk-none { display: block; padding-block: 12px; font-size: 15px; color: var(--sk-muted); }

/* ---- Site info and missing config (§7.11) ----------------------------- */
.sk-info { display: grid; gap: 4px; padding-block: 12px; }
.sk-k { color: var(--sk-muted); }
.sk-a {
  display: inline-flex; align-items: center; min-block-size: 44px; color: var(--sk-accent-text);
  font-weight: 600; text-decoration: underline; text-underline-offset: 4px;
}
.sk-a:hover { text-decoration-thickness: 2px; }
.sk-ltr { direction: ltr; unicode-bidi: isolate; }
.sk-missing {
  font-size: 15px; padding: 12px 16px; border-radius: 10px; background: var(--sk-soft);
  border-inline-start: 3px solid var(--sk-edge);
}

/* ---- Footer (§7.12) --------------------------------------------------- */
.sk-foot { display: grid; gap: 6px; padding: 6px 20px 14px; border-block-start: 1px solid var(--sk-line); }
.sk-acts {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 4px 8px; margin-inline: -12px;
}
.sk-fbtn {
  min-block-size: 44px; min-inline-size: 44px; padding-inline: 12px; border-radius: 10px;
  font-weight: 600; text-decoration: underline; text-decoration-color: var(--sk-edge);
  text-underline-offset: 4px;
}
.sk-fbtn:hover { background: var(--sk-soft); text-decoration-color: currentColor; }
.sk-fbtn[aria-disabled=true] { color: var(--sk-muted); text-decoration: none; background: none; cursor: default; }
.sk-done { display: flex; align-items: center; gap: 8px; padding-inline: 12px; font-size: 15px; }
.sk-done svg { color: var(--sk-accent-text); }
.sk-disc, .sk-by { font-size: 15px; color: var(--sk-muted); }
.sk-disc strong { color: var(--sk-fg); }
.sk-by a {
  display: inline-flex; align-items: center; justify-content: center; min-block-size: 44px; min-inline-size: 44px; color: var(--sk-fg);
  font-weight: 700; text-underline-offset: 4px;
}

/* ---- Toast: hide for this visit (§7.13) ------------------------------- */
.sk-toast {
  max-inline-size: min(360px, calc(100vw - 32px)); display: flex; align-items: center; gap: 12px;
  padding-block: 6px; padding-inline: 16px 6px; border-radius: 16px;
  background: var(--sk-bg); box-shadow: var(--sk-shadow); font-size: 15px;
}

/* ---- Inline mode (data-inline): the card sits in its container's flow --- */
/* No data-pos, so no corner, sheet or short-screen placement applies. The card
   is as wide as the container and at most as tall: a shorter container scrolls it. */
.sk[data-inline] { block-size: 100%; }
.sk[data-inline] .sk-panel {
  position: static; inline-size: auto; max-block-size: 100%; animation: none;
}

/* ---- Forced colours --------------------------------------------------- */
@media (forced-colors: active) {
  .sk-launch { border: 2px solid ButtonText; }
  .sk-launch:focus-visible { outline: 3px solid Highlight; outline-offset: 4px; }
  .sk-panel, .sk-toast { border: 1px solid CanvasText; }
  .sk-tab { border-block-end-color: Canvas; }
  .sk-tab[aria-selected=true] { border-block-end-color: Highlight; }
  .sk-btn[aria-disabled=true], .sk-fbtn[aria-disabled=true] { color: GrayText; border-color: GrayText; }
  .sk-meter i { border: 1px solid CanvasText; }
  .sk-meter i.sk-on, .sk-sw { forced-color-adjust: none; }
  .sk-meter i.sk-on { background: Highlight; }
  .sk-sw { background: Canvas; border-color: CanvasText; }
  .sk-sw::after { background: CanvasText; }
  .sk-tog[aria-pressed=true] .sk-sw { background: Highlight; border-color: Highlight; }
  .sk-tog[aria-pressed=true] .sk-sw::after { background: HighlightText; }
  .sk-opt[aria-pressed=true] svg { color: Highlight; }
}

/* ---- Reading ruler: in the shadow root, outside .sk (host/reading-guide.ts) */
.a11y-reading-guide {
  position: fixed; inset-inline: 0; top: 0; height: 40px; margin-top: -20px;
  background: rgba(255, 214, 0, .28);
  border-top: 2px solid rgba(0, 0, 0, .55); border-bottom: 2px solid rgba(0, 0, 0, .55);
  pointer-events: none; z-index: 2147483001; will-change: transform;
}

/* Printing a page never prints the widget. */
@media print { :host { display: none !important; } }
`;
