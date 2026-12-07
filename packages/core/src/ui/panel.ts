import { BRAND } from '../brand.js';
import { getFeatures } from '../features/index.js';
import { currentLang, dirFor, t } from '../i18n/index.js';
import { getHeadings, getLandmarks, getLinks, jumpTo } from '../nav/outline.js';
import type { OutlineItem } from '../nav/outline.js';
import type {
  ChoiceFeature,
  Feature,
  GroupId,
  StepperFeature,
  ToggleFeature,
  WidgetConfig,
} from '../types.js';
import { chevronIcon, closeIcon, el, markIcon, tickIcon } from './dom.js';
import { telHref } from './phone.js';

/**
 * The settings panel (design-system.md §7).
 *
 * A non-modal region labelled by its title: a header with a labelled close, the
 * visitor's layer of changes as removable chips, five tabs over one tabpanel,
 * every control in today's kinds, and a footer with reset (and its undo), hide
 * for this visit, the disclaimer and the attribution.
 */
export interface PanelHandlers {
  getLevel(id: string): number;
  /**
   * Returns false if the feature threw and the change was rolled back. The
   * widget announces the failure itself; the panel announces only success, so
   * it never describes a change that did not happen.
   */
  setLevel(id: string, level: number): boolean;
  /** The panel's reset, which can be undone until the next change. */
  reset(): void;
  undo(): void;
  canUndo(): boolean;
  /** "הסתרת הכפתור": hide the launcher for this visit. */
  hide(): void;
  close(): void;
  announce(message: string): void;
}

/** The widget's memory of the selected tab, which outlives a panel rebuilt for a language switch. */
export interface PanelView {
  tab: number;
  /** Inline mode: the panel is always open on the page, so it has no close button and no "hide the button". */
  inline: boolean;
}

const GROUPS: GroupId[] = ['text', 'color', 'motion', 'nav', 'info'];

/** Tab names, resolved at render time so a language switch is honoured. */
const tabLabel = (group: GroupId): string => {
  const s = t();
  return { text: s.tabText, color: s.tabColor, motion: s.tabMotion, nav: s.tabNav, info: s.tabInfo }[group];
};

/** The word for a feature's level: the stepper's level name, the chosen option, "" for toggles. */
const valueOf = (f: Feature, level: number): string =>
  f.kind === 'stepper' ? f.stepLabel(level) : f.kind === 'choice' ? f.options[level] ?? '' : '';

/** One announcement per change: "גודל טקסט: גדול, 2 מתוך 4", "הדגשת קישורים: פועל". */
const say = (f: Feature, level: number): string => {
  const s = t();
  if (f.kind === 'toggle') return (level ? s.announceOn : s.announceOff)(f.label);
  return s.announceLevel(f.label, f.kind === 'stepper' ? `${valueOf(f, level)}, ${s.stepOf(level, f.max)}` : valueOf(f, level));
};

let uid = 0;
/** Unique ids inside the shadow root (never `sk-`-prefixed: the build shortens those). */
const nextId = (prefix: string): string => `shakuf-${prefix}${++uid}`;

export class Panel {
  readonly root: HTMLElement;
  /** The panel title (`h2`, `tabindex=-1`): where focus goes on open. */
  readonly title: HTMLElement;
  private readonly syncers: Array<() => void> = [];
  private readonly lists: HTMLButtonElement[] = [];

  constructor(
    private readonly config: WidgetConfig,
    private readonly view: PanelView,
    private readonly handlers: PanelHandlers,
  ) {
    const titleId = nextId('title');
    this.title = el('h2', { class: 'sk-title', id: titleId, tabindex: '-1', text: t().panelTitle });
    this.root = this.build(titleId);
  }

  /** Brings every control in line with the current state. */
  sync(): void {
    for (const s of this.syncers) s();
  }

  /** Escape, first step: collapses an open navigation list, focuses its button, and returns true. */
  closeList(): boolean {
    const open = this.lists.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (!open) return false;
    open.click();
    open.focus();
    return true;
  }

  /** Applies a level through the widget and announces it once (after the 250 ms quiet). */
  private change(f: Feature, level: number): boolean {
    if (!this.handlers.setLevel(f.id, level)) return false;
    this.handlers.announce(say(f, level));
    return true;
  }

  // ---- Structure --------------------------------------------------------

  private build(titleId: string): HTMLElement {
    const lang = currentLang();
    const panel = el('section', {
      class: 'sk-panel',
      role: 'region',
      'aria-labelledby': titleId,
      dir: dirFor(lang),
      lang,
    });

    // A div, not <header>: inside a region, Chrome exposes <header> as a second
    // `banner` landmark on the page (Phase 8, widget S2).
    const head = el('div', { class: 'sk-head' }, [markIcon(), this.title]);
    if (!this.view.inline) {
      const closeBtn = el('button', { type: 'button', class: 'sk-close' }, [closeIcon(), t().close]);
      closeBtn.addEventListener('click', () => this.handlers.close());
      head.appendChild(closeBtn);
    }
    panel.appendChild(head);

    panel.appendChild(this.buildLayer());

    const bodyId = nextId('body');
    const body = el('div', { class: 'sk-body', role: 'tabpanel', id: bodyId });
    const views = GROUPS.map((g) => {
      const view = g === 'nav' ? this.buildNav() : g === 'info' ? this.buildInfo() : this.buildGroup(g);
      view.classList.add('sk-view');
      return body.appendChild(view);
    });

    panel.appendChild(this.buildTabs(body, bodyId, views));
    panel.appendChild(body);
    panel.appendChild(this.buildFooter());
    return panel;
  }

  /**
   * The ARIA tabs pattern with automatic activation (§7.6): one tab stop (a
   * roving tabindex on the selected tab); the arrow keys move and select, with
   * ← as next in RTL and → in LTR; Home and End go to the ends; Tab leaves the
   * tab list into the tabpanel.
   */
  private buildTabs(body: HTMLElement, bodyId: string, views: HTMLElement[]): HTMLElement {
    const list = el('div', { class: 'sk-tabs', role: 'tablist', 'aria-label': t().tabsLabel });
    const tabs = GROUPS.map((g, i) => {
      const tab = el('button', {
        type: 'button',
        role: 'tab',
        class: 'sk-tab',
        id: nextId('tab'),
        'aria-controls': bodyId,
        text: tabLabel(g),
      });
      tab.addEventListener('click', () => select(i));
      return list.appendChild(tab);
    });

    const select = (i: number, focus = false): void => {
      this.view.tab = i;
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', String(i === j));
        tab.tabIndex = i === j ? 0 : -1;
        views[j]!.hidden = i !== j;
      });
      body.setAttribute('aria-labelledby', tabs[i]!.id);
      // A tab panel with nothing focusable in it (the site tab with no details
      // set) is a Tab stop itself, so its text is reached in focus mode (APG).
      if (views[i]!.querySelector('a[href],button')) body.removeAttribute('tabindex');
      else body.tabIndex = 0;
      if (focus) tabs[i]!.focus();
    };

    list.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const rtl = dirFor(currentLang()) === 'rtl';
      let i = this.view.tab;
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) i = (i + 1) % n;
      else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) i = (i + n - 1) % n;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = n - 1;
      else return;
      e.preventDefault();
      select(i, true);
    });

    select(Math.min(this.view.tab, tabs.length - 1));
    return list;
  }

  /**
   * "השכבה שלך" (§7.5): a count and one removable chip per change, in feature
   * order, never by time, so chips do not jump while someone works. Collapsed,
   * the first two chips and "עוד n"; open, all of them and "פחות". Removing a
   * chip moves focus to the chip now in its place, or to the count when none is
   * left, so focus is never lost.
   */
  private buildLayer(): HTMLElement {
    const s = t();
    const headId = nextId('layer');
    const count = el('span', { class: 'sk-n', tabindex: '-1' });
    const empty = el('p', { class: 'sk-empty', text: s.layerEmpty });
    const list = el('ul', { class: 'sk-chips' });
    let open = false;

    const render = (): void => {
      const on = getFeatures().filter((f) => this.handlers.getLevel(f.id) > 0);
      count.textContent = t().changes(on.length);
      empty.hidden = on.length > 0;
      list.hidden = on.length === 0;
      list.className = open ? 'sk-chips sk-open' : 'sk-chips';
      list.textContent = '';

      (open ? on : on.slice(0, 2)).forEach((f, i) => {
        const value = valueOf(f, this.handlers.getLevel(f.id));
        // Steppers show "name · value"; the contrast choice shows its option
        // alone ("ניגודיות גבוהה"); a toggle's name says it all.
        const content: Array<Node | string> =
          f.kind === 'stepper' ? [`${f.label} · `, el('b', { text: value })] : [f.kind === 'choice' ? value : f.label];
        const name = f.kind === 'stepper' ? `${f.label}, ${value}` : f.kind === 'choice' ? value : f.label;
        const chip = el('button', { type: 'button', class: 'sk-chip', 'aria-label': t().remove(name) }, [
          ...content,
          closeIcon(),
        ]);
        chip.addEventListener('click', () => {
          if (!this.change(f, 0)) return;
          const left = list.querySelectorAll<HTMLElement>('.sk-chip:not(.sk-more)');
          (left[i] ?? left[left.length - 1] ?? count).focus();
        });
        list.appendChild(el('li', {}, [chip]));
      });

      if (on.length > 2) {
        const more = el('button', {
          type: 'button',
          class: 'sk-chip sk-more',
          'aria-expanded': String(open),
          text: open ? t().fewer : t().more(on.length - 2),
        });
        more.addEventListener('click', () => {
          open = !open;
          render();
          list.querySelector<HTMLElement>('.sk-more')?.focus();
        });
        list.appendChild(el('li', {}, [more]));
      }
    };
    this.syncers.push(render);

    return el('section', { class: 'sk-layer', 'aria-labelledby': headId }, [
      el('div', { class: 'sk-row' }, [el('h3', { id: headId, text: s.layer }), count]),
      empty,
      list,
    ]);
  }

  private buildGroup(group: GroupId): HTMLElement {
    const view = el('div');
    for (const f of getFeatures().filter((x) => x.group === group)) {
      view.appendChild(
        f.kind === 'toggle' ? this.buildToggle(f) : f.kind === 'choice' ? this.buildChoice(f) : this.buildStepper(f),
      );
    }
    return view;
  }

  // ---- Controls ---------------------------------------------------------

  /**
   * A toggle row (§7.8): a button with `aria-pressed`, the label, its
   * description, the state word and a decorative switch. `aria-label` keeps the
   * accessible name to the short label; the description is linked separately.
   */
  private buildToggle(f: ToggleFeature): HTMLElement {
    const descId = nextId('desc');
    const state = el('span', { class: 'sk-st' });
    const btn = el(
      'button',
      {
        type: 'button',
        class: 'sk-tog',
        'aria-pressed': 'false',
        'aria-label': f.label,
        ...(f.description ? { 'aria-describedby': descId } : {}),
      },
      [
        el('span', { class: 'sk-tl' }, [
          el('span', { class: 'sk-l', text: f.label }),
          ...(f.description ? [el('span', { class: 'sk-d', id: descId, text: f.description })] : []),
        ]),
        state,
        el('span', { class: 'sk-sw', 'aria-hidden': 'true' }),
      ],
    );
    btn.addEventListener('click', () => this.change(f, this.handlers.getLevel(f.id) ? 0 : 1));
    this.syncers.push(() => {
      const on = !!this.handlers.getLevel(f.id);
      btn.setAttribute('aria-pressed', String(on));
      state.textContent = on ? t().on : t().off;
    });
    return btn;
  }

  /**
   * A stepper (§7.7): the label and its value ("גדול · 2 מתוך 4"), the
   * description, a segmented meter, then "− הקטנה" and "+ הגדלה". At a limit a
   * button is `aria-disabled`, never `disabled`, so focus is not lost at the end
   * of the range.
   */
  private buildStepper(f: StepperFeature): HTMLElement {
    const s = t();
    const labelId = nextId('label');
    const descId = nextId('desc');
    const valueId = nextId('value');
    const name = el('span', { class: 'sk-vn' });
    const position = document.createTextNode('');
    const value = el('span', { class: 'sk-v', id: valueId }, [name, position]);
    const meter = el('span', { class: 'sk-meter', 'aria-hidden': 'true' });
    const segments: HTMLElement[] = [];
    for (let i = 0; i < f.max; i++) segments.push(meter.appendChild(el('i')));

    const button = (glyph: string, word: string, delta: number): HTMLButtonElement => {
      const b = el('button', {
        type: 'button',
        class: 'sk-btn',
        'aria-label': `${word} — ${f.label}`,
        'aria-describedby': valueId,
        text: `${glyph} ${word}`,
      });
      b.addEventListener('click', () => {
        const cur = this.handlers.getLevel(f.id);
        const next = Math.max(0, Math.min(f.max, cur + delta));
        if (next !== cur) this.change(f, next);
      });
      return b;
    };
    const down = button('−', s.decrease, -1);
    const up = button('+', s.increase, 1);

    this.syncers.push(() => {
      const level = this.handlers.getLevel(f.id);
      name.textContent = f.stepLabel(level);
      position.textContent = ` · ${t().stepOf(level, f.max)}`;
      down.setAttribute('aria-disabled', String(level === 0));
      up.setAttribute('aria-disabled', String(level === f.max));
      segments.forEach((seg, i) => (seg.className = i < level ? 'sk-on' : ''));
    });

    return el(
      'div',
      {
        class: 'sk-step',
        role: 'group',
        'aria-labelledby': labelId,
        ...(f.description ? { 'aria-describedby': descId } : {}),
      },
      [
        el('div', { class: 'sk-row' }, [el('span', { class: 'sk-l', id: labelId, text: f.label }), value]),
        ...(f.description ? [el('span', { class: 'sk-d', id: descId, text: f.description })] : []),
        meter,
        el('span', { class: 'sk-btns' }, [down, up]),
      ],
    );
  }

  /**
   * A segmented choice (§7.9): one `aria-pressed` option per choice, exactly one
   * pressed. Pressing the pressed option (other than the first) returns to 0.
   * `aria-label` keeps the tick out of the accessible name.
   */
  private buildChoice(f: ChoiceFeature): HTMLElement {
    const labelId = nextId('label');
    const opts = el('div', { class: 'sk-opts' });
    const buttons = f.options.map((option, i) => {
      const b = el('button', { type: 'button', class: 'sk-opt', 'aria-pressed': 'false', 'aria-label': option }, [
        tickIcon(),
        el('span', { class: 'sk-ol', text: option }),
      ]);
      b.addEventListener('click', () => {
        const cur = this.handlers.getLevel(f.id);
        const next = i && cur === i ? 0 : i;
        if (next !== cur) this.change(f, next);
      });
      return opts.appendChild(b);
    });
    this.syncers.push(() => {
      const level = this.handlers.getLevel(f.id);
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === level)));
    });
    return el('div', { class: 'sk-choice', role: 'group', 'aria-labelledby': labelId }, [
      el('span', { class: 'sk-l', id: labelId, text: f.label }),
      opts,
    ]);
  }

  // ---- Navigation aids (§7.10) ------------------------------------------

  private buildNav(): HTMLElement {
    const s = t();
    return el('div', {}, [
      el('p', { class: 'sk-hint', text: s.navHint }),
      this.buildNavAid(s.navHeadings, getHeadings, s.navCountHeadings),
      this.buildNavAid(s.navLandmarks, getLandmarks, s.navCountLandmarks),
      this.buildNavAid(s.navLinks, getLinks, s.navCountLinks),
    ]);
  }

  private buildNavAid(label: string, read: () => OutlineItem[], count: (n: number) => string): HTMLElement {
    const listId = nextId('list');
    const countEl = el('span', { class: 'sk-count' });
    const btn = el(
      'button',
      { type: 'button', class: 'sk-nav', 'aria-expanded': 'false', 'aria-controls': listId },
      [el('span', { text: label }), countEl, chevronIcon()],
    );
    this.lists.push(btn);
    const list = el('ul', { class: 'sk-list', id: listId, hidden: true });

    const fill = (): void => {
      list.textContent = '';
      // Read the page fresh on every expand: SPA routes and lazy content mean a
      // list captured at mount would be stale by the time it is opened.
      const items = read();
      countEl.textContent = count(items.length);
      if (!items.length) {
        list.appendChild(el('li', {}, [el('span', { class: 'sk-none', text: t().navEmpty })]));
        return;
      }
      for (const item of items) {
        const jump = el('button', {
          type: 'button',
          class: 'sk-item',
          // Headings are indented by level, so the outline reads as one.
          style: item.level ? `padding-inline-start:${(item.level - 1) * 12 + 10}px` : null,
          text: item.label,
        });
        // As today: close the panel, move focus to the element, announce.
        jump.addEventListener('click', () => {
          this.handlers.close();
          jumpTo(item.element);
          this.handlers.announce(t().navJumped(item.label));
        });
        list.appendChild(el('li', {}, [jump]));
      }
    };

    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      if (open) fill();
      btn.setAttribute('aria-expanded', String(open));
      list.hidden = !open;
    });
    // Keep the counts honest without opening: refresh them on every sync. A
    // list left open is refilled, so it matches its count when the menu reopens.
    this.syncers.push(() => {
      if (btn.getAttribute('aria-expanded') === 'true') fill();
      else countEl.textContent = count(read().length);
    });
    return el('div', {}, [btn, list]);
  }

  // ---- Site accessibility info (§7.11) ----------------------------------

  private buildInfo(): HTMLElement {
    const s = t();
    const { statementUrl, coordinatorName, coordinatorPhone, coordinatorEmail } = this.config;
    const info = el('div', { class: 'sk-info' });
    const row = (children: Array<Node | string>): void => {
      info.appendChild(el('p', { class: 'sk-ir' }, children));
    };
    const labelled = (label: string, value: Node): void => row([el('span', { class: 'sk-k', text: `${label}: ` }), value]);

    if (statementUrl) row([el('a', { class: 'sk-a', href: statementUrl, text: s.statementLink })]);
    if (coordinatorName) labelled(s.coordinator, el('span', { text: coordinatorName }));
    if (coordinatorPhone) {
      // The text stays exactly what the site owner typed; the href is E.164 so
      // it also dials from abroad. A number with no international form (*6050)
      // is still shown, as text: dropping it would delete the site's contact.
      const href = telHref(coordinatorPhone);
      labelled(
        s.coordinatorPhone,
        href
          ? el('a', { class: 'sk-a sk-ltr', href: `tel:${href}`, text: coordinatorPhone })
          : el('span', { class: 'sk-ltr', text: coordinatorPhone }),
      );
    }
    if (coordinatorEmail) {
      labelled(
        s.coordinatorEmail,
        el('a', { class: 'sk-a sk-ltr', href: `mailto:${coordinatorEmail}`, text: coordinatorEmail }),
      );
    }

    // Saying nothing here would let the widget stand in for obligations it does
    // not discharge (PLAN.md §1.4).
    if (!statementUrl && !coordinatorName && !coordinatorPhone && !coordinatorEmail) {
      info.appendChild(el('p', { class: 'sk-missing', text: s.infoMissing }));
    }
    return info;
  }

  // ---- Footer (§7.12) ---------------------------------------------------

  private buildFooter(): HTMLElement {
    const s = t();
    const reset = el('button', { type: 'button', class: 'sk-fbtn', text: s.reset });
    const hide = el('button', { type: 'button', class: 'sk-fbtn', text: s.hideButton });
    // After a reset: "✓ כל ההגדרות אופסו." and "ביטול האיפוס", alone in the row,
    // until the next change to any setting.
    const done = el('p', { class: 'sk-done' }, [tickIcon(), s.resetDone]);
    const undo = el('button', { type: 'button', class: 'sk-fbtn', text: s.undoReset });

    // Reset is aria-disabled while nothing is on (Q13.8), and kept in the tab order.
    reset.addEventListener('click', () => {
      if (reset.getAttribute('aria-disabled') === 'true') return;
      this.handlers.reset();
      this.handlers.announce(t().resetDone);
      undo.focus();
    });
    undo.addEventListener('click', () => {
      this.handlers.undo();
      this.handlers.announce(t().resetUndone);
      reset.focus();
    });
    hide.addEventListener('click', () => this.handlers.hide());

    this.syncers.push(() => {
      const undoable = this.handlers.canUndo();
      reset.hidden = hide.hidden = undoable;
      done.hidden = undo.hidden = !undoable;
      reset.setAttribute('aria-disabled', String(!getFeatures().some((f) => this.handlers.getLevel(f.id) > 0)));
    });

    // Hebrew names in an English sentence read as broken rendering, so the
    // names swap to the transliterated forms with the language; a host's
    // `byName` wins over both. Both links open in a new tab, said in their
    // names (WCAG G201), and `noreferrer` keeps the host page's URL from
    // leaving with the click: the widget collects nothing, and its links must
    // not either.
    const latin = currentLang() !== 'he';
    const authorName = latin ? BRAND.authorNameLatin : BRAND.authorName;
    const byName = this.config.byName ?? (latin ? BRAND.nameLatin : BRAND.name);
    const link = (href: string, text: string): HTMLAnchorElement =>
      el('a', { href, rel: 'noopener noreferrer', target: '_blank', 'aria-label': `${text} — ${s.newTab}`, text });
    // The Hebrew line opens with a word ("תוסף שקוף"); the English one starts
    // with the name itself, so an empty prefix adds nothing.
    const line: Array<Node | string> = [];
    if (s.byPrefix) line.push(`${s.byPrefix} `);
    line.push(link(this.config.byUrl ?? BRAND.url, byName), ` ${s.byMiddle} `, link(BRAND.authorUrl, authorName));

    return el('div', { class: 'sk-foot' }, [
      el('div', { class: 'sk-acts' }, this.view.inline ? [reset, done, undo] : [reset, hide, done, undo]),
      // Mandatory (PLAN.md §2.4 layer 1): always present, at 15 px, and neither
      // optional nor themeable.
      el('p', { class: 'sk-disc' }, [el('strong', { text: s.disclaimerShort }), ` ${s.disclaimerLong}`]),
      el('p', { class: 'sk-by' }, line),
    ]);
  }
}
