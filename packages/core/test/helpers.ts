/**
 * A host page with the shapes that have broken things before: px text nested
 * three deep, an inline style the scaler must restore exactly (including one
 * that the CSSOM re-serialises), an `!important` inline size, autoplay media,
 * SVG text, and plain ARIA the widget must never touch.
 */
export const HOST_PAGE = `
  <header role="banner"><nav aria-label="ראשי"><a href="/">בית</a> <a href="/about">אודות</a></nav></header>
  <main id="main">
    <h1>חנות לדוגמה</h1>
    <p style="margin:26px 0 0">פסקה עם <strong>הדגשה <em>מקוננת</em></strong> וקישור <a href="/x">לכאן</a>.</p>
    <p style="font-size: 14px !important; color: rgb(10, 20, 30);">טקסט עם גודל מוגדר</p>
    <button type="button" aria-pressed="false">כפתור של האתר</button>
    <input type="text" aria-label="חיפוש" value="">
    <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="תמונה">
    <video autoplay muted loop></video>
    <svg viewBox="0 0 10 10"><text x="0" y="8">SVG</text></svg>
    <h2>כותרת משנה</h2>
    <ul><li>פריט</li><li>פריט שני</li></ul>
  </main>
  <footer><p>תחתית</p></footer>
`;

/**
 * Every element in document order, with attributes sorted and the style
 * attribute reduced to its parsed declarations.
 *
 * Raw `outerHTML` is the wrong comparison for the reset invariant: writing a
 * font-size and then removing it makes the CSSOM re-serialise the rest of the
 * attribute (`margin:26px 0 0` comes back as `margin: 26px 0px 0px;`). The
 * computed values are identical, so this compares what the browser would use,
 * and nothing the visitor could see.
 */
export function snapshotDom(root: Element = document.documentElement): string {
  const lines: string[] = [];
  const walk = (el: Element, depth: number): void => {
    const attrs = Array.from(el.attributes)
      .filter((a) => a.name !== 'style')
      .map((a) => `${a.name}=${JSON.stringify(a.value)}`)
      .sort();
    const style = (el as HTMLElement).style;
    if (style && style.length > 0) {
      const decls: string[] = [];
      for (let i = 0; i < style.length; i++) {
        const name = style.item(i);
        const prio = style.getPropertyPriority(name);
        decls.push(`${name}:${style.getPropertyValue(name)}${prio ? '!' + prio : ''}`);
      }
      attrs.push(`style{${decls.sort().join(';')}}`);
    }
    const text = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim())
      .map((n) => n.nodeValue!.trim())
      .join(' ');
    lines.push(`${'  '.repeat(depth)}<${el.tagName.toLowerCase()} ${attrs.join(' ')}>${text}`);
    for (const child of Array.from(el.children)) walk(child, depth + 1);
  };
  walk(root, 0);
  return lines.join('\n');
}

/** Lets MutationObserver callbacks and one animation frame run. */
export async function settle(): Promise<void> {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 20));
}
