/**
 * Shadow-DOM styles for the widget itself.
 *
 * Two things this file has to get right:
 *
 * 1. **Reset inherited properties.** `font-family`, `line-height`,
 *    `letter-spacing`, `word-spacing`, `color` and `direction` all inherit
 *    through the shadow boundary, so our own host-page overrides would land on
 *    our panel too. Everything inheritable is set explicitly on `:host`.
 *
 * 2. **Meet the bar it exists to raise.** An inaccessible accessibility widget
 *    is indefensible (PLAN.md §4), so: 4.5:1 text contrast, 3:1 for UI borders,
 *    44px targets against the 24px minimum, a visible focus ring at 3:1, and
 *    `prefers-reduced-motion` honoured.
 */
/**
 * Stacking level for the widget host.
 *
 * Exported because the widget must ALSO write it inline on the host element,
 * and the two must not drift. See `pinHostStacking()` in widget.ts for why the
 * `:host` declaration below is not enough on its own.
 */
export const HOST_Z_INDEX = 2147483000;

export const PANEL_STYLES = /* css */ `
:host {
  /* --accent and --accent-fg are set at runtime from config. */
  --bg: #ffffff;
  --fg: #1a1a1a;          /* 16.1:1 on white */
  --fg-muted: #545454;    /* 7.4:1 on white */
  --border: #595959;      /* 7.0:1 — clears the 3:1 UI-component minimum */
  --border-soft: #c9c9c9;
  --surface: #f4f5f7;
  --focus: #0b5fff;       /* 5.1:1 on white */
  --radius: 10px;

  all: initial;
  font-family: Arial, "Segoe UI", Tahoma, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: normal;
  word-spacing: normal;
  color: var(--fg);
  direction: rtl;
  text-align: start;
  /* Kept for documentation and as a fallback, but NOT relied on: a :host rule
     loses to any host-page rule matching the host element, including "* {}".
     The widget writes both of these inline as well — see pinHostStacking(). */
  position: fixed;
  z-index: ${HOST_Z_INDEX};
}

/*
 * The "all: initial" above deliberately cuts the host off from the page's own
 * direction, so the shadow tree cannot inherit it — which means the language
 * layer has to state it. The widget sets dir on the host element; this is the
 * rule that makes it mean something. text-align:start above then flips on its
 * own, which is why only direction needs restating here.
 */
:host([dir="ltr"]) { direction: ltr; }

*, *::before, *::after { box-sizing: border-box; }

/*
 * The hidden attribute only works through the UA rule [hidden]{display:none},
 * which ANY author display declaration outranks — including .panel{display:flex}
 * below. Without this, setting panel.hidden = true sets the attribute, flips
 * aria-expanded and tears down the focus trap while the panel stays on screen,
 * so both the close button and the launcher look dead. Author-level rule with
 * !important so it beats every display declaration in this sheet.
 */
[hidden] { display: none !important; }

button {
  font: inherit;
  color: inherit;
  direction: inherit;
  cursor: pointer;
  background: none;
  border: none;
  margin: 0;
}

:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
  border-radius: 4px;
}

/* ---- Launcher ---------------------------------------------------------- */
.launcher {
  position: fixed;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-fg);
  display: grid;
  place-items: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease;
}
.launcher:hover { transform: scale(1.06); }
/* Two-tone, because this ring is painted on the HOST page, whose background we
   cannot know: a 3px white band against the button, then a 3px dark band
   outside it, so one of the two clears 3:1 on any backdrop. The outline sits
   at offset 0: at the old 2px offset it covered most of the 6px halo and
   left about 1px of dark showing, which was faint on a light page. */
.launcher:focus-visible { outline: 3px solid #fff; outline-offset: 0; box-shadow: 0 0 0 6px #1a1a1a; }
.launcher svg { width: 32px; height: 32px; display: block; }

/* ---- Panel ------------------------------------------------------------- */
.panel {
  position: fixed;
  width: min(370px, calc(100vw - 24px));
  max-height: min(82vh, 720px);
  display: flex;
  flex-direction: column;
  background: var(--bg);
  border: 1px solid var(--border-soft);
  border-radius: var(--radius);
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.28);
  overflow: hidden;
}
.panel:focus { outline: none; }
.panel:focus-visible { outline: 3px solid var(--focus); outline-offset: -3px; }

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  background: var(--accent);
  color: var(--accent-fg);
  flex: none;
}
.title { font-size: 18px; font-weight: 700; margin: 0; }
.close {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: inherit;
}
.close:hover { background: rgba(0, 0, 0, 0.16); }
/* The default ring is --focus, which IS the default accent, so on the header it
   measured 1.00:1 — invisible, on the first Tab stop in the dialog. The header's
   own text colour is chosen for contrast against the accent, so use that. */
.close:focus-visible { outline-color: var(--accent-fg); outline-offset: -4px; }
.close svg { width: 22px; height: 22px; }

.body { overflow-y: auto; overscroll-behavior: contain; padding: 0 0 8px; }
/* On a very short viewport the fixed header and footer alone can exceed the
   capped height, so the whole panel scrolls instead and nothing is clipped. */
@media (max-height: 520px) {
  .panel { overflow-y: auto; overscroll-behavior: contain; }
  .body { overflow: visible; flex: none; }
}

.group { border-bottom: 1px solid var(--border-soft); padding: 10px 16px 14px; }
.group:last-of-type { border-bottom: none; }
.group-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--fg-muted);
  margin: 4px 0 10px;
  letter-spacing: 0.04em;
}

/* ---- Toggle rows ------------------------------------------------------- */
.toggle {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border: 2px solid var(--border-soft);
  border-radius: 8px;
  background: var(--bg);
  text-align: start;
  margin-bottom: 8px;
}
.toggle:hover { background: var(--surface); }
.toggle[aria-pressed="true"] {
  border-color: var(--accent);
  background: var(--surface);
}
.toggle-label { font-size: 15px; }
.toggle-desc { display: block; font-size: 12.5px; color: var(--fg-muted); margin-top: 2px; }

.switch {
  flex: none;
  width: 44px;
  height: 26px;
  border-radius: 13px;
  background: #6b6b6b;
  border: 2px solid transparent;
  position: relative;
  transition: background 0.15s ease;
}
.toggle[aria-pressed="true"] .switch { background: var(--accent); }
.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  /* Logical, so the knob rests on the start edge in both directions. Was
     right:2px, which is the same thing in RTL and the wrong edge in LTR. */
  inset-inline-start: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s ease;
}
/* translateX is physical, so "towards the end edge" differs per direction. */
.toggle[aria-pressed="true"] .switch::after { transform: translateX(18px); }
:host(:not([dir="ltr"])) .toggle[aria-pressed="true"] .switch::after { transform: translateX(-18px); }

/* ---- Choice rows (one of N) -------------------------------------------- */
/* Share the toggle look; the pressed one is the chosen one. Two columns: four
   full-width rows would have cost the colour group more height than the rest
   of the panel put together. */
.choices { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.choice { margin-bottom: 0; }
.choice[aria-pressed="true"] { font-weight: 700; }
/* The tick is what survives forced-colors, where the accent border and the
   surface background are both stripped. Kept out of the accessible name by
   the button's aria-label. */
.choice[aria-pressed="true"]::after { content: "✓"; color: var(--accent); font-weight: 700; }

/* ---- Section chips ----------------------------------------------------- */
.chips {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg);
  border-bottom: 1px solid var(--border-soft);
}
.chip {
  flex: 1 1 auto;
  min-height: 44px;
  padding: 4px 10px;
  border: 2px solid var(--border-soft);
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
}
.chip:hover { background: var(--surface); border-color: var(--border); }
/* Chips hand focus to the heading they scroll to, so it needs a ring. */
.group-title:focus-visible { outline-offset: 4px; }

/* ---- Steppers ---------------------------------------------------------- */
.stepper { margin-bottom: 12px; }
.stepper-label { font-size: 15px; display: block; margin-bottom: 2px; }
.stepper-desc { font-size: 12.5px; color: var(--fg-muted); display: block; margin-bottom: 6px; }
.stepper-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 2px solid var(--border-soft);
  border-radius: 8px;
  padding: 4px;
}
.step-btn {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 700;
  background: var(--surface);
  border: 2px solid var(--border);
}
/* Keyed off aria-disabled, not :disabled. The buttons are deliberately never
   "disabled" — that would drop them from the tab order exactly when a visitor
   reaches the limit, taking their focus with it. But the greyed-out styling was
   still written against :disabled, so it never matched: a screen-reader user
   was told the button was unavailable while a sighted user saw a normal,
   hoverable button that silently did nothing. */
.step-btn:hover:not([aria-disabled="true"]) { background: var(--accent); color: var(--accent-fg); border-color: var(--accent); }
.step-btn[aria-disabled="true"] { opacity: 0.4; cursor: not-allowed; }
.step-value { flex: 1; text-align: center; font-size: 14px; font-weight: 700; }
.step-dots { display: flex; gap: 3px; justify-content: center; margin-top: 4px; }
.step-dot { width: 22px; height: 4px; border-radius: 2px; background: var(--border-soft); }
.step-dot.on { background: var(--accent); }

/* ---- Navigation aids --------------------------------------------------- */
.nav-btn {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border: 2px solid var(--border-soft);
  border-radius: 8px;
  margin-bottom: 8px;
  font-size: 15px;
}
.nav-btn:hover { background: var(--surface); }
/* The chevron had no size of its own, so it fell back to the SVG default and
   every nav row grew to 184px around it — the one visual bug shipped in 0.4.0.
   Only the launcher and Close icons were sized; this is the third. */
.nav-btn svg { width: 18px; height: 18px; flex: none; }
.nav-count { font-size: 12.5px; color: var(--fg-muted); }
.nav-list { list-style: none; margin: 0 0 10px; padding: 0; max-height: 240px; overflow-y: auto; }
.nav-list li { margin: 0; }
.nav-item {
  width: 100%;
  min-height: 40px;
  text-align: start;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 14px;
  border: 1px solid transparent;
}
.nav-item:hover { background: var(--surface); border-color: var(--border-soft); }
.nav-hint { font-size: 12.5px; color: var(--fg-muted); margin: 0 0 6px; }
.nav-empty { font-size: 13px; color: var(--fg-muted); padding: 6px 10px; }

/* ---- Site accessibility info ------------------------------------------- */
.info-row { font-size: 14px; margin-bottom: 6px; }
.info-row a { color: #0a48c2; } /* 6.6:1 on white */
.info-label { color: var(--fg-muted); }
.info-missing {
  font-size: 13px;
  line-height: 1.55;
  color: var(--fg-muted);
  background: var(--surface);
  border-inline-start: 4px solid var(--border);
  padding: 10px 12px;
  border-radius: 6px;
}

/* ---- Footer ------------------------------------------------------------ */
.footer { flex: none; border-top: 1px solid var(--border-soft); padding: 12px 16px; background: var(--surface); }
.reset {
  width: 100%;
  min-height: 44px;
  border: 2px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 10px;
}
.reset:hover { background: var(--accent); color: var(--accent-fg); border-color: var(--accent); }

/*
 * The disclaimer. Rendered unconditionally, styled to be legible rather than
 * hidden, and deliberately not configurable — PLAN.md §2.4 layer 1. If you are
 * about to add an option that removes or shortens this, read that section first.
 */
.disclaimer { font-size: 12px; line-height: 1.6; color: var(--fg-muted); margin: 0; }
.disclaimer strong { color: var(--fg); }

/* Attribution: centred, and given its own rule and a step up in size so it
   reads as a statement rather than fine print. It is the disclosure required
   by PLAN.md §3.5, so it should not look like something to skim past. */
.by {
  font-size: 12.5px;
  color: var(--fg-muted);
  margin: 12px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--border-soft);
  text-align: center;
}
.by a { color: #0a48c2; font-weight: 700; }

/* ---- Reading guide ----------------------------------------------------- */
.a11y-reading-guide {
  position: fixed;
  inset-inline: 0;
  top: 0;
  height: 40px;
  margin-top: -20px;
  background: rgba(255, 214, 0, 0.28);
  border-top: 2px solid rgba(0, 0, 0, 0.55);
  border-bottom: 2px solid rgba(0, 0, 0, 0.55);
  pointer-events: none;
  z-index: 2147483001;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}

/* Windows High Contrast strips author backgrounds, and on/off was carried by
   background alone, so every toggle looked the same. System colours restore it. */
@media (forced-colors: active) {
  .switch { forced-color-adjust: none; background: Canvas; border-color: CanvasText; }
  .switch::after { background: CanvasText; }
  .toggle[aria-pressed="true"] .switch { background: Highlight; }
  .toggle[aria-pressed="true"] .switch::after { background: HighlightText; }
  .step-dot.on { forced-color-adjust: none; background: Highlight; }
  .choice[aria-pressed="true"]::after { color: Highlight; }
}

@media print { :host { display: none !important; } }
`;
