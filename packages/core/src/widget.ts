import {
  announce,
  destroyAnnouncer,
  retagAnnouncer,
  setAnnouncerContainer,
} from './a11y/announcer.js';
import { watchFocusCover, type FocusCover } from './a11y/focus-cover.js';
import { normalizeConfig, readConfig, resolveInline, resolveMount } from './config.js';
import { getFeature, getFeatures, maxLevel } from './features/index.js';
import { clearHostAttrs, ensureHostStyles, setHostAttr } from './host/host-styles.js';
import { ReadingGuide } from './host/reading-guide.js';
import { TextScaler } from './host/text-scaler.js';
import {
  currentLang,
  dirFor,
  parseLang,
  resolveLang,
  setLang,
  t,
  type Lang,
} from './i18n/index.js';
import { clearJumpTargets } from './nav/outline.js';
import { clearPrefs, loadPrefs, sanitizePrefs, savePrefs } from './storage.js';
import type { Feature, HostContext, PrefState, WidgetConfig } from './types.js';
import { accentVars } from './ui/accent.js';
import { accessibilityIcon, el } from './ui/dom.js';
import { Panel } from './ui/panel.js';
import { PANEL_STYLES } from './ui/styles.js';

const ROOT_ID = 'shakuf-root';

/**
 * The visitor's "hide the button" for this visit (design-system.md §7.13, Q10),
 * kept beside `localStorage['shakuf:prefs:v1']`. It clears when the tab's session
 * ends, on the toast's undo, or when the host calls `show()`.
 */
const HIDDEN_KEY = 'shakuf:hidden:v1';

/** sessionStorage throws in sandboxed frames and some private modes; the hide then lasts for this page only. */
function session<T>(op: (s: Storage) => T): T | null {
  try {
    return op(sessionStorage);
  } catch {
    return null;
  }
}

export class A11yWidget {
  private readonly config: WidgetConfig;
  private readonly host: HTMLElement;
  private readonly shadow: ShadowRoot;
  /**
   * The one wrapper inside the shadow root (design-system.md §8). Every `--sk-*`
   * token is declared on it, and the widget writes `dir`, `lang`, `data-pos`,
   * `--sk-off`, `data-theme`, `data-motion`, `data-fit`, the focus-cover flags and
   * the accent properties here, and nowhere else.
   */
  private readonly sk: HTMLElement;
  /** The corner launcher; null in inline mode. */
  private readonly launcher: HTMLButtonElement | null;
  /**
   * Inline mode (`data-inline` / `inline`): the element the panel renders in,
   * always open and in the page flow. Null for the normal launcher and card.
   */
  private readonly inline: HTMLElement | null;
  /** Inline mode: the host's `hide()` / `data-hidden`, which hide the inline panel. */
  private inlineHidden = false;
  /**
   * Inline mode only: a separate fixed host for the reading ruler. The panel's
   * host sits in the page flow, where a transformed or stacking ancestor could
   * trap a fixed band; the ruler has to stay above the whole viewport.
   */
  private readonly rulerHost: HTMLElement | null = null;
  private readonly scaler = new TextScaler();
  private readonly guide: ReadingGuide;

  private state: PrefState;
  private panel: Panel | null = null;
  private panelOpen = false;
  private observer: MutationObserver | null = null;
  /** Set by a recognised `lang` option or `setLanguage()`: stop following `<html lang>`. */
  private langPinned: boolean;
  private readonly seeded: boolean;
  /** The whole state before the panel's reset, kept until the next change to any setting (§7.12). */
  private undoState: PrefState | null = null;
  /** The selected tab, remembered for the life of the page, never stored (§7.6). */
  private readonly view = { tab: 0, inline: false };
  /** Where focus was when the panel opened; it goes back there on close. */
  private returnFocus: HTMLElement | null = null;
  private toast: HTMLElement | null = null;
  /** Where focus goes when the hide toast is dismissed with Escape. */
  private toastReturn: HTMLElement | null = null;
  private cover: FocusCover | null = null;

  constructor(config?: Partial<WidgetConfig>) {
    // One validator for both paths. The script tag's raw values are the base and
    // a `mount()` caller's override them; everything then passes the same URL,
    // colour, selector, position, offset and theme checks (see `normalizeConfig`).
    this.config = normalizeConfig({ ...readConfig(), ...config });
    this.inline = resolveInline(this.config.inline);
    this.view.inline = !!this.inline;

    // Stored preferences win. `initialPrefs` is a seed for visitors who have
    // none yet, so a host migrating from another tool can carry settings across
    // without overriding what this visitor has since chosen here.
    this.state = loadPrefs();
    this.seeded = Object.keys(this.state).length === 0 && this.config.initialPrefs !== null;
    if (this.seeded) this.state = sanitizePrefs(this.config.initialPrefs);

    // Before anything reads a string. `buildLauncher()` below is the first
    // caller of `t()`, and the panel, features and live region all follow.
    setLang(resolveLang(this.config.lang));
    this.langPinned = !!parseLang(this.config.lang);

    const lang = currentLang();
    this.host = el('div', { id: ROOT_ID, dir: dirFor(lang) });
    this.shadow = this.host.attachShadow({ mode: 'open' });
    if (this.inline) {
      this.rulerHost = el('div', { id: 'shakuf-ruler' });
      this.pinHostStacking(this.rulerHost, false);
      const rulerShadow = this.rulerHost.attachShadow({ mode: 'open' });
      rulerShadow.appendChild(el('style', { text: PANEL_STYLES }));
      this.guide = new ReadingGuide(rulerShadow, this.host);
    } else {
      this.guide = new ReadingGuide(this.shadow);
    }

    const style = document.createElement('style');
    style.textContent = PANEL_STYLES;
    this.shadow.appendChild(style);

    this.sk = el('div', {
      class: 'sk',
      dir: dirFor(lang),
      lang,
      // Inline mode has no placement, so none of the corner, sheet or
      // short-screen rules (all keyed on data-pos) apply.
      'data-pos': this.inline ? null : this.config.position,
      'data-inline': this.inline ? '' : null,
      'data-theme': this.config.theme === 'light' || this.config.theme === 'dark' ? this.config.theme : null,
    });
    this.sk.style.setProperty('--sk-off', `${this.config.offset}px`);
    for (const [name, value] of accentVars(this.config.accent)) this.sk.style.setProperty(name, value);
    this.shadow.appendChild(this.sk);

    this.pinHostStacking(this.host, !!this.inline);
    if (this.inline) {
      this.launcher = null;
      this.inlineHidden = this.config.hidden;
    } else {
      this.launcher = this.buildLauncher();
      // The host's data-hidden first, then the visitor's hide for this visit (Q10).
      this.launcher.hidden = this.config.hidden || session((s) => s.getItem(HIDDEN_KEY)) === '1';
      this.sk.appendChild(this.launcher);
    }

    // Non-modal (§7.3): no focus trap. Escape, pressed anywhere in the widget,
    // closes the hide toast, else an open navigation list, else the panel, and
    // goes no further. Escape on the host page is the host's own.
    this.sk.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.toast) this.closeToast(true);
      else if (this.panelOpen && this.panel) {
        if (!this.panel.closeList()) {
          // The inline panel cannot close: its Escape stays the page's.
          if (this.inline) return;
          this.close();
        }
      } else return;
      // As in 0.4.2: an Escape the widget handled is consumed, so the host
      // page's own keydown listeners (bubble phase) never see it.
      e.preventDefault();
      e.stopPropagation();
    });

    ensureHostStyles(this.config.motionExclude);

    // Both of our light-DOM elements go to the same place. The live region is
    // wired up before the first `announce()` can fire, which is why this sits
    // ahead of `applyAll()` below.
    const target = resolveMount(this.config.mount);
    setAnnouncerContainer(target);
    (this.inline ?? target).appendChild(this.host);
    if (this.rulerHost) target.appendChild(this.rulerHost);

    // Re-apply what this visitor previously chose.
    //
    // This is not a violation of "nothing changes on load" (PLAN.md §4): the
    // rule exists to stop the widget making decisions the visitor did not ask
    // for. A stored preference *is* their explicit prior request, and dropping
    // it every navigation would make the tool useless to the people it is for.
    this.applyAll();

    // Persist a seed on first use, so it behaves like any other stored
    // preference from here on: the visitor can change or reset it, and the
    // host's migration values do not reappear every page load to undo them.
    // `applyAll` has already zeroed anything that failed to apply.
    if (this.seeded) savePrefs(this.state);

    this.watchDocument();

    // Inline mode: the panel is on the page from the start, without taking focus.
    if (this.inline) this.openPanel(false);
  }

  // ---- Setup ------------------------------------------------------------

  /**
   * Writes the host's positioning inline, because `:host` cannot be trusted with
   * it.
   *
   * Per CSS Scoping, a `:host` rule loses to *any* rule in the host document
   * that matches the host element — not by specificity, but categorically.
   * Measured on the live widget: `* { position: static; z-index: auto }`, the
   * weakest selector that exists, erases both. Most applications ship a reset of
   * exactly that shape, so the widget's stacking position was being switched off
   * on a large share of real installs.
   *
   * Position and z-index are deliberately NOT `!important`: a host that means to
   * move us — mounting inside its own stacking context, say — can still win
   * with `!important`, and that escape hatch is load-bearing.
   *
   * Display, opacity and visibility ARE `!important` (design-system.md Q15): no
   * host stylesheet can make the launcher disappear by accident. A host that
   * wants it gone has `data-hidden` and `hide()`, which keep the visitor's
   * settings reachable through the host's own UI. Print still hides the widget:
   * the shadow root's `@media print { :host { display: none !important } }`
   * outranks the inline declaration.
   *
   * `position: fixed` here does NOT make the host a containing block for the
   * fixed launcher inside it; only transform, filter, perspective, contain and
   * will-change do that.
   */
  private pinHostStacking(host: HTMLElement, inFlow: boolean): void {
    const s = host.style;
    // Inline mode: the panel's host is part of its container, as tall as it is,
    // so a container shorter than the panel scrolls the panel inside it.
    s.position = inFlow ? 'relative' : 'fixed';
    if (inFlow) s.height = '100%';
    else s.zIndex = String(this.config.zIndex);
    s.setProperty('display', 'block', 'important');
    s.setProperty('opacity', '1', 'important');
    s.setProperty('visibility', 'visible', 'important');
  }

  private buildLauncher(): HTMLButtonElement {
    const btn = el('button', {
      type: 'button',
      class: 'sk-launch',
      'aria-label': t().launcherLabel,
      'aria-expanded': 'false',
      // Resolved, never hardcoded. The label is translated, so a fixed `he` tag
      // meant a screen reader read "Open accessibility menu" in a Hebrew voice.
      lang: currentLang(),
    }, [accessibilityIcon()]) as HTMLButtonElement;
    btn.addEventListener('click', () => this.toggle());
    return btn;
  }

  /**
   * Chooses the pinned-card layout (§7.3) when the card can be at least 580 px
   * tall; otherwise the stylesheet's default applies, in which the whole card
   * scrolls. The phone sheet and the short-screen card are pure CSS.
   */
  private fit = (): void => {
    const pin = innerWidth > 480 && Math.min(720, innerHeight - 2 * this.config.offset - 68) >= 580;
    if (pin) this.sk.setAttribute('data-fit', 'pin');
    else this.sk.removeAttribute('data-fit');
  };

  private onResize = (): void => {
    this.fit();
    this.cover?.check();
  };

  // ---- Language and motion: one observer on <html> ----------------------

  /**
   * Watches `<html>` for the life of the page, for two things.
   *
   * `lang`: single-page apps switch language by rewriting `<html lang>` in
   * place, with no navigation, so a one-shot read would strand the panel in the
   * previous language. Not followed once the host pins a language.
   *
   * `data-motion`: the panel cannot see `<html>` attributes from inside its
   * shadow root, so the widget carries a page's `html[data-motion="paused"]`
   * across to `.sk` (design-system.md §5, F14). Watched even when the language
   * is pinned.
   */
  private watchDocument(): void {
    this.observer = new MutationObserver(() => {
      if (!this.langPinned && setLang(resolveLang(this.config.lang))) this.relanguage();
      this.syncMotion();
    });
    this.observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang', 'data-motion'],
    });
  }

  /**
   * The motion bridge: `.sk[data-motion=off]` while the widget's own stop-motion
   * is on, or while the page has `html[data-motion="paused"]`. The OS setting
   * reaches the panel through its own media query.
   */
  private syncMotion(): void {
    if (this.state['stopMotion'] || document.documentElement.getAttribute('data-motion') === 'paused') {
      this.sk.setAttribute('data-motion', 'off');
    } else this.sk.removeAttribute('data-motion');
  }

  /** Pushes the already-set language onto everything that renders a string. */
  private relanguage(): void {
    const lang = currentLang();
    this.host.dir = this.sk.dir = dirFor(lang);
    this.sk.lang = lang;
    if (this.launcher) {
      this.launcher.lang = lang;
      this.launcher.setAttribute('aria-label', this.panelOpen ? t().launcherLabelClose : t().launcherLabel);
    }
    retagAnnouncer();

    // Nothing rendered yet — the next open builds it in the new language.
    if (!this.panel) return;

    // The panel is built once and every string in it was resolved at build
    // time, so a language switch has to discard it. If focus was in the panel
    // it goes back to the new panel's title; a visitor who is on the page keeps
    // their place.
    const wasOpen = this.panelOpen;
    const inside = wasOpen && this.panel.root.contains(this.shadow.activeElement);
    if (wasOpen) this.closePanel(inside);
    this.panel.root.remove();
    this.panel = null;
    if (wasOpen) this.openPanel(inside);
  }

  // ---- Feature state ----------------------------------------------------

  private get ctx(): HostContext {
    return {
      setHostAttr,
      scaleText: (level) => this.scaler.set(level),
      readingGuide: (on) => this.guide.set(on),
      announce,
    };
  }

  private getLevel = (id: string): number => this.state[id] ?? 0;

  /**
   * Runs one feature's `apply`, containing anything it throws.
   *
   * A feature reaches into the host page — other people's DOM, other people's
   * media elements — so it can fail for reasons that have nothing to do with us.
   * Unguarded, one throw took the rest of the loop with it. Returns false so
   * callers can roll the state back rather than persist a level that is not
   * actually in effect.
   */
  private tryApply(feature: Feature, level: number): boolean {
    try {
      feature.apply(level, this.ctx);
      return true;
    } catch (error) {
      if (typeof console !== 'undefined') {
        console.error(`[shakuf] feature "${feature.id}" failed:`, error);
      }
      return false;
    }
  }

  private setLevel = (id: string, level: number): boolean => {
    const feature = getFeature(id);
    if (!feature) return false;

    const clamped = Math.max(0, Math.min(maxLevel(feature), Math.round(level)));
    const previous = this.getLevel(id);

    this.state[id] = clamped;

    if (!this.tryApply(feature, clamped)) {
      // Put the state back so the panel keeps telling the truth about what is
      // applied, and say so out loud: a visitor who cannot see the page has no
      // other way to learn that the control they just pressed did nothing.
      this.state[id] = previous;
      this.panel?.sync();
      announce(t().featureFailed(feature.label));
      return false;
    }

    // Any change ends the chance to undo a reset (§7.12).
    this.undoState = null;
    savePrefs(this.state);
    this.syncMotion();
    this.panel?.sync();
    return true;
  };

  /**
   * Replays the incoming state onto the page, and normalises it on the way.
   *
   * Rebuilt from the feature list rather than edited in place, so what survives
   * is exactly what this build can render: known ids only, each clamped to its
   * own feature's max. Nothing is applied at level 0 and nothing is announced:
   * speaking on page load would be its own accessibility problem.
   */
  private applyAll(): void {
    const incoming = this.state;
    this.state = {};

    for (const feature of getFeatures()) {
      const level = Math.max(0, Math.min(maxLevel(feature), incoming[feature.id] ?? 0));
      if (level > 0 && this.tryApply(feature, level)) this.state[feature.id] = level;
    }
    this.syncMotion();
  }

  private resetAll = (): void => {
    this.state = {};
    clearPrefs();

    // Replay every feature at level 0 so each one runs its OWN undo. The three
    // sweeps below cover the attribute, scaling and overlay channels, but a
    // feature that touches anything else — `stopMotion` clearing `autoplay` on
    // host media, for instance — is only undone by its own `apply(0)`. Isolated,
    // because reset is the visitor's escape hatch: one feature that throws while
    // undoing itself must not stop the rest.
    for (const feature of getFeatures()) this.tryApply(feature, 0);

    clearHostAttrs();
    this.scaler.reset();
    this.guide.set(false);
    this.syncMotion();
    this.panel?.sync();
  };

  // ---- Open / close -----------------------------------------------------

  private ensurePanel(): Panel {
    if (this.panel) return this.panel;

    const panel = new Panel(this.config, this.view, {
      getLevel: this.getLevel,
      setLevel: this.setLevel,
      reset: () => {
        // The panel's reset can be undone; the host API's cannot (`reset()` below).
        this.undoState = { ...this.state };
        this.resetAll();
      },
      undo: () => {
        const previous = this.undoState;
        this.undoState = null;
        if (previous) this.setPrefs(previous);
      },
      canUndo: () => this.undoState !== null,
      hide: () => this.hideForVisit(),
      close: () => this.close(),
      announce,
    });
    panel.root.hidden = true;

    // Phone (Q5.4): the bottom sheet covers the page, so focus leaving it for
    // the page closes it and the launcher returns. Focus stays where it went.
    // Focus that wraps through the browser's UI has no relatedTarget; the
    // focus-cover watcher closes the sheet when it lands on the page instead.
    panel.root.addEventListener('focusout', (e) => {
      const to = e.relatedTarget;
      if (!this.inline && innerWidth <= 480 && to instanceof Node && !panel.root.contains(to)) this.closePanel(false);
    });

    this.sk.appendChild(panel.root);
    return (this.panel = panel);
  }

  toggle(): void {
    if (this.panelOpen && !this.inline) this.close();
    else this.open();
  }

  /**
   * Opens the panel. It is non-modal (§7.3): there is no focus trap, and focus
   * moves to the panel title, so a screen reader hears "תפריט נגישות, אזור";
   * the next Tab reaches "סגירה".
   *
   * Inline mode: the panel is always open, so this moves focus to its title and
   * scrolls it into view. It does nothing while the host has hidden the panel.
   */
  open(): void {
    if (!this.inline) return this.openPanel(true);
    // Inline: already open. Bring the visitor to it, unless the host hid it.
    const title = this.panel?.title;
    if (!title || this.inlineHidden) return;
    title.focus();
    title.scrollIntoView?.({ block: 'nearest' });
  }

  private openPanel(takeFocus: boolean): void {
    if (this.panelOpen) return;
    this.closeToast(false);

    // `shadow.activeElement` first: `document.activeElement` retargets across
    // the shadow boundary and reports the host div, which cannot take focus.
    const active = this.shadow.activeElement ?? document.activeElement;
    this.returnFocus = active instanceof HTMLElement ? active : null;

    const panel = this.ensurePanel();
    panel.sync();
    panel.root.hidden = this.inlineHidden;
    this.panelOpen = true;
    if (takeFocus) panel.title.focus();
    // Layouts and focus-cover are for the floating card only.
    if (!this.launcher) return;

    this.fit();
    this.launcher.setAttribute('aria-expanded', 'true');
    this.launcher.setAttribute('aria-label', t().launcherLabelClose);
    this.cover = watchFocusCover(this.sk, this.host, panel.root, () => this.closePanel(false));
    addEventListener('resize', this.onResize, { passive: true });
  }

  /**
   * Closes the panel and hands focus back to where it was when the panel opened
   * — the launcher, or the host control that called `open()` — when focus is
   * still in the widget. A visitor who has moved onto the page keeps their
   * place, and if the element is gone, focus is not moved at all.
   */
  close(): void {
    // Inline mode: the panel stays on the page; close() is a no-op.
    if (!this.inline) this.closePanel(true);
  }

  private closePanel(restore: boolean): void {
    if (!this.panelOpen || !this.panel) return;
    const target = this.returnFocus;
    this.returnFocus = null;
    const active = document.activeElement;
    const focusIsOurs = !active || active === document.body || this.host.contains(active);

    this.panel.root.hidden = true;
    this.panelOpen = false;
    this.cover?.stop();
    this.cover = null;
    removeEventListener('resize', this.onResize);

    this.launcher?.setAttribute('aria-expanded', 'false');
    this.launcher?.setAttribute('aria-label', t().launcherLabel);

    if (!restore || !focusIsOurs || !target?.isConnected) return;
    target.focus();
    // If that did not land (a non-focusable target), hand focus to the launcher
    // rather than leave the visitor at the top of the document. Checked in the
    // document too: shadow.activeElement is null when focus is on the host page.
    if (this.shadow.activeElement !== target && document.activeElement !== target) this.launcher?.focus();
  }

  // ---- Hide for this visit (§7.13) --------------------------------------

  /**
   * The panel's "הסתרת הכפתור": hides the launcher until the tab's session ends
   * and shows a toast where it was, with undo. The toast is not a live region;
   * its words go through the light-DOM announcer. It has no timer: it closes on
   * its undo, on Escape, on a press anywhere outside the widget, or when focus
   * moves to the page, so it never sits over the focused element (H7, WCAG
   * 2.4.11; Phase 8 widget B2). Closing it keeps the button hidden.
   */
  private hideForVisit(): void {
    const launcher = this.launcher;
    if (!launcher) return; // inline mode has no such button
    const back = this.returnFocus;
    this.closePanel(false);
    launcher.hidden = true;
    session((s) => s.setItem(HIDDEN_KEY, '1'));

    this.closeToast(false);
    this.toastReturn = back;
    const undo = el('button', { type: 'button', class: 'sk-fbtn', text: t().undo });
    undo.addEventListener('click', () => {
      this.show();
      announce(t().shownAgain);
      launcher.focus();
    });
    this.toast = el('div', { class: 'sk-toast' }, [el('p', { text: t().hiddenToast }), undo]);
    this.sk.appendChild(this.toast);
    document.addEventListener('pointerdown', this.onOutside, true);
    announce(t().hiddenToast);
    undo.focus();
    document.addEventListener('focusin', this.onOutside, true);
  }

  /** A press, or focus, anywhere outside the widget closes the toast. */
  private onOutside = (e: Event): void => {
    if (!e.composedPath().includes(this.host)) this.closeToast(false);
  };

  /**
   * Removes the toast. With `refocus` (Escape), focus goes to where it was
   * before the panel opened; when that was the launcher, now hidden, focus goes
   * back to the document.
   */
  private closeToast(refocus: boolean): void {
    if (!this.toast) return;
    const hadFocus = this.toast.contains(this.shadow.activeElement);
    this.toast.remove();
    this.toast = null;
    document.removeEventListener('pointerdown', this.onOutside, true);
    document.removeEventListener('focusin', this.onOutside, true);
    const back = this.toastReturn;
    this.toastReturn = null;
    if (!refocus || !hadFocus) return;
    if (back?.isConnected && !this.host.contains(back) && back !== this.launcher) back.focus();
    else (document.activeElement as HTMLElement | null)?.blur();
  }

  // ---- Launcher visibility (host API) -----------------------------------

  /**
   * Hides the launcher without unmounting, keeping every applied preference.
   * Not persisted: the host owns this preference. The host's last call wins:
   * `hide()` hides, `show()` shows and clears the visitor's hide for this visit.
   * In inline mode they hide and show the inline panel itself.
   */
  hide(): void {
    if (!this.launcher) {
      this.inlineHidden = true;
      if (this.panel) this.panel.root.hidden = true;
      return;
    }
    if (this.launcher.hidden) return;
    // An open panel with no launcher to return focus to would be an orphan.
    this.close();
    this.launcher.hidden = true;
  }

  show(): void {
    if (!this.launcher) {
      this.inlineHidden = false;
      if (this.panel) this.panel.root.hidden = false;
      return;
    }
    this.launcher.hidden = false;
    session((s) => s.removeItem(HIDDEN_KEY));
    this.closeToast(false);
  }

  get hidden(): boolean {
    return this.launcher ? this.launcher.hidden : this.inlineHidden;
  }

  /** Clears every preference and undoes everything applied to the page. Cannot be undone. */
  reset(): void {
    this.undoState = null;
    this.resetAll();
  }

  /**
   * The visitor's current preferences, as feature id → level. A copy, so a host
   * cannot mutate our state by holding the object. Reading this is not a licence
   * to transmit it without asking (PLAN.md §4).
   */
  getPrefs(): PrefState {
    return { ...this.state };
  }

  /**
   * Replaces the visitor's preferences wholesale and applies the result. Every
   * feature is re-applied, including at level 0, so anything previously on runs
   * its own undo. Input is sanitised and clamped per feature.
   */
  setPrefs(prefs: unknown): void {
    const next = sanitizePrefs(prefs);
    this.state = {};

    for (const feature of getFeatures()) {
      const level = Math.max(0, Math.min(maxLevel(feature), next[feature.id] ?? 0));
      // Isolated per feature: one that cannot apply must not stop the rest.
      if (this.tryApply(feature, level) && level > 0) this.state[feature.id] = level;
    }

    this.undoState = null;
    savePrefs(this.state);
    this.syncMotion();
    this.panel?.sync();
  }

  get lang(): Lang {
    return currentLang();
  }

  /**
   * Sets the language imperatively, and stops following the host document.
   * Unknown tags are ignored rather than throwing.
   */
  setLanguage(lang: string): void {
    const parsed = parseLang(lang);
    if (!parsed) return;
    this.langPinned = true;
    if (setLang(parsed)) this.relanguage();
  }

  /** Removes every trace of the widget and undoes everything it applied. */
  destroy(): void {
    this.closeToast(false);
    this.close();
    this.observer?.disconnect();
    this.observer = null;
    this.resetAll();
    this.guide.destroy();
    clearJumpTargets();
    destroyAnnouncer();
    this.host.remove();
    this.rulerHost?.remove();
    document.getElementById('shakuf-host-styles')?.remove();

    // `destroy()` is public alongside `mount()`, so clear the singleton here
    // too, or `mount()` after `destroy()` would return the dead instance.
    if (instance === this) instance = null;
  }
}

let instance: A11yWidget | null = null;

/** Mounts the widget. Safe to call more than once — later calls are no-ops. */
export function mount(config?: Partial<WidgetConfig>): A11yWidget {
  if (instance) return instance;
  if (document.getElementById(ROOT_ID)) {
    // Two copies of the script on one page: the second must not fight the first.
    throw new Error('[shakuf] Widget already mounted on this page.');
  }
  if (!document.body) {
    // The npm path documents calling `mount()` yourself, and a bundler user may
    // well do that from <head>. Constructing here would throw on
    // `body.appendChild` *after* having already injected the host stylesheet,
    // leaving a half-initialised page. Wait for the body instead.
    throw new Error(
      '[shakuf] mount() called before <body> exists. Call it after DOMContentLoaded, or load the script with defer.',
    );
  }
  instance = new A11yWidget(config);

  // Fired on `document`, not `window`, so it is reachable from a host that
  // never touches globals. Dispatched synchronously at the end of mount, which
  // means a listener must already be attached — with `defer` that is any inline
  // script earlier in the document. Hosts that cannot guarantee ordering should
  // check for `window.shakuf` instead: it is set at the same moment and stays.
  document.dispatchEvent(
    new CustomEvent<A11yWidget>('shakuf:ready', { detail: instance }),
  );

  return instance;
}

export function unmount(): void {
  instance?.destroy();
  instance = null;
}
