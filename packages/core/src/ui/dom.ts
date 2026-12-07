/**
 * Tiny DOM builders.
 *
 * Everything is built with `createElement` / `createElementNS` and `textContent`
 * — never `innerHTML`. Two reasons: sites running a strict Trusted Types policy
 * would throw on an `innerHTML` assignment and our widget would be the thing
 * that breaks their page, and building nodes directly means no string of ours
 * can ever be parsed as markup on someone else's site.
 */

type Attrs = Record<string, string | number | boolean | null | undefined>;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  children: Array<Node | string> = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = String(value);
    else if (key === 'text') node.textContent = String(value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children) {
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Builds a decorative stroked icon. Always `aria-hidden`: the control carries the name. */
export function icon(paths: string[], width = '2.4'): SVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', width);
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

/** The universal accessibility symbol, drawn rather than fetched. */
export function accessibilityIcon(): SVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const head = document.createElementNS(SVG_NS, 'circle');
  head.setAttribute('cx', '12');
  head.setAttribute('cy', '4.2');
  head.setAttribute('r', '2.2');
  head.setAttribute('fill', 'currentColor');
  svg.appendChild(head);

  const body = document.createElementNS(SVG_NS, 'path');
  body.setAttribute(
    'd',
    'M12 7.6c-2.3 0-4.4-.5-6.2-1.1a1.15 1.15 0 0 0-.7 2.19c1.4.47 2.9.85 4.5 1.05v2.5l-2.1 6.4a1.15 1.15 0 0 0 2.18.72L11.3 14h1.4l1.62 5.36a1.15 1.15 0 0 0 2.18-.72l-2.1-6.4v-2.5c1.6-.2 3.1-.58 4.5-1.05a1.15 1.15 0 0 0-.7-2.19c-1.8.6-3.9 1.1-6.2 1.1Z',
  );
  body.setAttribute('fill', 'currentColor');
  svg.appendChild(body);

  return svg;
}

export const closeIcon = (): SVGElement => icon(['M7 7l10 10M17 7L7 17']);
export const tickIcon = (): SVGElement => icon(['M5 12.5l4.5 4.5L19 7.5'], '3');
/** Points forward in RTL; the stylesheet mirrors it for LTR and turns it down when open. */
export const chevronIcon = (): SVGElement => icon(['M15 6l-6 6 6 6']);

/**
 * The Shakuf mark in the panel header, 22 px: the square in the panel ink, the
 * lens in the accent. Filled by class (`.sk-mf`, `.sk-ma`), because a `fill`
 * attribute cannot read a custom property.
 */
export function markIcon(): SVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('class', 'sk-mark');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [d, cls] of [
    ['M3.5 5H6A5 5 0 0 0 11 10V12.5A2.5 2.5 0 0 1 8.5 15H3.5A2.5 2.5 0 0 1 1 12.5V7.5A2.5 2.5 0 0 1 3.5 5Z', 'sk-mf'],
    ['M6 5A5 5 0 1 1 11 10V5Z', 'sk-ma'],
  ] as const) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', cls);
    svg.appendChild(path);
  }
  return svg;
}
