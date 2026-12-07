/**
 * Focus-cover (design-system.md Q5; WCAG 2.2 SC 2.4.11 Focus Not Obscured).
 *
 * The panel is non-modal: a visitor can Tab out onto the page while it is open,
 * and the page element that takes focus may sit under the card. Each time focus
 * lands on a page element the card covers, the widget tries, in order:
 *
 *  1. Scroll. The element's nearest scrolling ancestor, or the page, scrolls by
 *     the overlap, if that container can scroll that far, the element stays in
 *     the viewport, and the element is not inside a fixed or sticky ancestor
 *     (a host's sticky header does not move when the page scrolls).
 *  2. Flip. The card moves to the opposite inline side (`.sk[data-flip]`).
 *  3. Fold. The card collapses to its 64 px header (`.sk[data-fold]`). If even
 *     the header covers the element, the card hides (`.sk[data-fold=all]`). The
 *     launcher stays expanded, and the card comes back as soon as focus returns
 *     to the widget, or moves to a page element it does not cover.
 *
 * Each step is measured after it is applied, so a step that did not clear the
 * element hands over to the next. The state is recomputed from scratch on every
 * focus move and on resize.
 *
 * Phones (480 px wide or less) use the bottom sheet, which covers the page by
 * design: there, focus leaving the sheet closes it (widget.ts, on focusout).
 */
const GAP = 8;

const covers = (card: DOMRect, el: DOMRect): boolean =>
  el.right > card.left && el.left < card.right && el.bottom > card.top && el.top < card.bottom;

/** True when the element, or an ancestor, is fixed or sticky: page scrolling will not move it clear. */
function pinned(node: Element): boolean {
  for (let e: Element | null = node; e; e = e.parentElement) {
    const p = getComputedStyle(e).position;
    if (p === 'fixed' || p === 'sticky') return true;
  }
  return false;
}

/** The nearest ancestor that scrolls vertically and has room to, or the page. */
function scroller(node: Element): Element {
  for (let e = node.parentElement; e && e !== document.body; e = e.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight) return e;
  }
  return document.scrollingElement ?? document.documentElement;
}

/**
 * Step 1. Returns true when it scrolled. `fromTop` is true for top placements,
 * where the element has to move down out from under the card.
 */
function scrollClear(target: Element, card: DOMRect, fromTop: boolean): boolean {
  if (pinned(target)) return false;
  const r = target.getBoundingClientRect();
  const sc = scroller(target);
  // Positive scrolls the content up (the element rises), negative scrolls it down.
  const d = fromTop ? r.top - card.bottom - GAP : r.bottom - card.top + GAP;
  const to = sc.scrollTop + d;
  if (to < 0 || to > sc.scrollHeight - sc.clientHeight) return false;
  if (r.top - d < 0 || r.bottom - d > innerHeight) return false;
  sc.scrollTop = to;
  return true;
}

export interface FocusCover {
  /** Re-checks the element that has focus now (after a resize, or a layout change). */
  check(): void;
  /** Stops watching and clears any flip or fold. */
  stop(): void;
}

/**
 * Starts watching focus on the page while the panel is open.
 *
 * @param sk    the `.sk` wrapper, where `data-flip` and `data-fold` are written
 * @param host  the widget's host element (focus inside the widget is retargeted to it)
 * @param card  the panel card
 */
export function watchFocusCover(sk: HTMLElement, host: HTMLElement, card: HTMLElement): FocusCover {
  const clear = (): void => {
    sk.removeAttribute('data-flip');
    sk.removeAttribute('data-fold');
  };

  const run = (target: EventTarget | null): void => {
    clear();
    if (card.hidden || !(target instanceof Element) || host.contains(target) || innerWidth <= 480) return;
    if (!covers(card.getBoundingClientRect(), target.getBoundingClientRect())) return;

    const fromTop = (sk.getAttribute('data-pos') ?? '').startsWith('top');
    if (scrollClear(target, card.getBoundingClientRect(), fromTop)) {
      if (!covers(card.getBoundingClientRect(), target.getBoundingClientRect())) return;
    }

    sk.setAttribute('data-flip', '');
    if (!covers(card.getBoundingClientRect(), target.getBoundingClientRect())) return;
    sk.setAttribute('data-fold', '');
    if (!covers(card.getBoundingClientRect(), target.getBoundingClientRect())) return;
    sk.setAttribute('data-fold', 'all');
  };

  const onFocus = (e: FocusEvent): void => run(e.target);

  document.addEventListener('focusin', onFocus, true);
  return {
    check: () => run(document.activeElement),
    stop: () => {
      document.removeEventListener('focusin', onFocus, true);
      clear();
    },
  };
}
