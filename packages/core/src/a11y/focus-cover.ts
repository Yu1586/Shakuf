/**
 * Focus-cover (design-system.md Q5; WCAG 2.2 SC 2.4.11 Focus Not Obscured).
 *
 * The panel is non-modal: a visitor can Tab out onto the page while it is open,
 * and the page element that takes focus may sit under the card. Each time focus
 * lands on a page element the card covers, the widget tries, in order:
 *
 *  1. Scroll. The element's nearest scrolling ancestor, or the page, scrolls by
 *     the overlap, if that container can scroll that far, the element stays in
 *     the viewport below the scroller's own `scroll-padding-top`, and the
 *     element is not inside a fixed or sticky ancestor (a host's sticky header
 *     does not move when the page scrolls). After the scroll the element's top
 *     and bottom are probed with `elementFromPoint`: if a host's fixed or sticky
 *     bar now sits over it, the scroll is undone and the flip is tried instead
 *     (Phase 8, site B1: the scroll parked links under the site's sticky header).
 *  2. Flip. The card moves to the opposite inline side (`.sk[data-flip]`).
 *  3. Fold. The card collapses to its 64 px header (`.sk[data-fold]`). If even
 *     the header covers the element, the card hides (`.sk[data-fold=all]`). The
 *     launcher stays expanded, and the card comes back as soon as focus returns
 *     to the widget, or moves to a page element it does not cover.
 *
 * Each step is measured after it is applied, so a step that did not clear the
 * element hands over to the next. The state is recomputed from scratch on every
 * focus move and on resize, and once more after the browser's own scroll of an
 * element that took focus off screen has settled (smooth-scrolling hosts move
 * it after focusin).
 *
 * Phones (480 px wide or less) use the bottom sheet, which covers the page by
 * design: there, any page element taking focus closes the sheet (`onSheet`).
 * The panel's own focusout cannot do this alone: when focus wraps through the
 * browser's UI back onto the page, `relatedTarget` is null (Phase 8, site B2).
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
  const from = sc.scrollTop;
  const to = from + d;
  // The page's scroll-padding-top is where a host says its sticky header ends.
  const band = parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0;
  if (to < 0 || to > sc.scrollHeight - sc.clientHeight) return false;
  if (r.top - d < band || r.bottom - d > innerHeight) return false;
  // Instant even on a `scroll-behavior: smooth` host, so the probe below sees
  // where the element really ends up. A browser that rejects 'instant' (or has
  // no Element.scrollTo, as jsdom) throws, and gets the plain assignment.
  const go = (top: number): void => {
    try {
      sc.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
    } catch {
      sc.scrollTop = top;
    }
  };
  go(to);
  if (hiddenByPage(target)) {
    go(from);
    return false;
  }
  return true;
}

/**
 * True when a host element (a fixed or sticky bar the scroll moved the target
 * under) is on top at the target's top or bottom edge. The widget's own host
 * does not count: whether the card covers the element is measured separately.
 */
function hiddenByPage(target: Element): boolean {
  const r = target.getBoundingClientRect();
  const x = Math.min(Math.max((r.left + r.right) / 2, 0), innerWidth - 1);
  // Only points on screen: an edge below the fold is not "covered".
  return [r.top + 1, r.bottom - 1].some((y) => {
    const hit = y >= 0 && y < innerHeight ? document.elementFromPoint?.(x, y) : null;
    return !!hit && !target.contains(hit) && !hit.contains(target) && hit.id !== 'shakuf-root';
  });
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
 * @param onSheet called when a page element takes focus while the phone sheet is open; closes it
 */
export function watchFocusCover(
  sk: HTMLElement,
  host: HTMLElement,
  card: HTMLElement,
  onSheet: () => void,
): FocusCover {
  const clear = (): void => {
    sk.removeAttribute('data-flip');
    sk.removeAttribute('data-fold');
  };

  const run = (target: EventTarget | null): void => {
    clear();
    // <body> has "focus" after a click on plain text; it is not a focused element.
    if (card.hidden || !(target instanceof Element) || target === document.body || host.contains(target)) return;
    // The phone sheet: a page element has focus, so the sheet gets out of the way.
    if (innerWidth <= 480) return onSheet();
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

  // An element that takes focus off screen is scrolled into view by the
  // browser after focusin, smoothly on some hosts, so it is checked again once
  // that scroll has settled (100 ms after the last scroll event).
  let pending: Element | null = null;
  let settle = 0;
  const onFocus = (e: FocusEvent): void => {
    const t = e.target;
    run(t);
    pending = null;
    if (t instanceof Element) {
      const r = t.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) pending = t;
    }
  };
  const onScroll = (): void => {
    if (!pending) return;
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      const t = pending;
      pending = null;
      if (t && document.activeElement === t) run(t);
    }, 100);
  };

  document.addEventListener('focusin', onFocus, true);
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  return {
    check: () => run(document.activeElement),
    stop: () => {
      document.removeEventListener('focusin', onFocus, true);
      document.removeEventListener('scroll', onScroll, true);
      clearTimeout(settle);
      clear();
    },
  };
}
