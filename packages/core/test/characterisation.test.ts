/**
 * Characterisation suite, part 1: every panel control, clicked.
 *
 * Pins the widget as it is at 0.4.2, before the Phase 6 rebuild, so the rebuild
 * can prove what it kept and show what it changed on purpose. Each test asserts
 * today's behaviour exactly, including where it is arguably wrong.
 *
 * Markers:
 * - `// CHANGES IN REBUILD: <decision>`: the test pins something the rebuild
 *   changes deliberately (docs/redesign/decision-log.md 2026-12-07,
 *   design-system.md §7 and §11). Update it on purpose, not by accident.
 * - `// KNOWN ISSUE: <one line>`: today's behaviour, pinned, that looks like a bug.
 *
 * Expected strings are literals copied from i18n/he.ts and i18n/en.ts, never
 * computed with `t()`, so a changed string fails here.
 *
 * Rows refer to docs/redesign/inventory-features-widget.md.
 */
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { PANEL_STYLES } from '../src/ui/styles.js';
import { mount, unmount, type A11yWidget } from '../src/widget.js';
import {
  announced,
  choices,
  fakeFontSizes,
  hostAttrs,
  pressed,
  resetButton,
  shadow,
  sk,
  stepper,
  stored,
  STORAGE_KEY,
  tabs,
  toggle,
  undoButton,
  views,
} from './char-helpers.js';
import { HOST_PAGE, settle } from './helpers.js';

let w: A11yWidget;

function openWidget(config?: Parameters<typeof mount>[0]): A11yWidget {
  w = mount(config);
  w.open();
  return w;
}

beforeEach(() => {
  document.documentElement.lang = 'he';
  document.documentElement.removeAttribute('dir');
  document.body.innerHTML = HOST_PAGE;
  localStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  unmount();
  document.body.innerHTML = '';
});

// ---------------------------------------------------------------------------
// Feature registry as rendered
// ---------------------------------------------------------------------------

const TOGGLES = [
  { id: 'readableFont', he: 'גופן קריא', en: 'Readable font', attrs: { 'data-shakuf-font': 'readable' } },
  { id: 'textAlign', he: 'יישור טקסט לימין', en: 'Remove justified text', attrs: { 'data-shakuf-align': 'start' } },
  { id: 'highlightLinks', he: 'הדגשת קישורים', en: 'Highlight links', attrs: { 'data-shakuf-links': '1' } },
  { id: 'hideImages', he: 'הסתרת תמונות', en: 'Hide images', attrs: { 'data-shakuf-images': 'hidden' } },
  { id: 'stopMotion', he: 'עצירת אנימציות', en: 'Stop animations', attrs: { 'data-shakuf-motion': 'off' } },
  { id: 'focusOutline', he: 'הדגשת מיקוד מקלדת', en: 'Highlight keyboard focus', attrs: { 'data-shakuf-focus': 'strong' } },
  { id: 'bigCursor', he: 'סמן עכבר גדול', en: 'Large mouse cursor', attrs: { 'data-shakuf-cursor': 'big' } },
  // The ruler writes nothing on <html>; it lives in the shadow root (W-014).
  { id: 'readingGuide', he: 'סרגל קריאה', en: 'Reading ruler', attrs: {} },
] as const;

const SPACING_STEPPERS = [
  { id: 'lineHeight', he: 'מרווח שורות', en: 'Line spacing', attr: 'data-shakuf-line', values: ['1', '2'] },
  { id: 'letterSpacing', he: 'מרווח אותיות', en: 'Letter spacing', attr: 'data-shakuf-letter', values: ['1', '2'] },
  { id: 'wordSpacing', he: 'מרווח מילים', en: 'Word spacing', attr: 'data-shakuf-word', values: ['1', '2'] },
  { id: 'saturation', he: 'רוויית צבע', en: 'Colour saturation', attr: 'data-shakuf-saturation', values: ['low', 'high'] },
] as const;

describe('panel layout of the features (W-001 to W-014, W-040)', () => {
  // CHANGES IN REBUILD: jump chips → tabs; the groups become tab panels (design-system §7.6, Q7)
  it('renders the five groups in order, as tabs and views, with the features in registry order', () => {
    openWidget();
    const groups = views().map((v, i) => ({
      title: tabs()[i]!.textContent,
      controls: Array.from(v.querySelectorAll('.sk-step > .sk-row > .sk-l, .sk-choice > .sk-l, button.sk-tog')).map(
        (c) => (c.tagName === 'BUTTON' ? c.getAttribute('aria-label') : c.textContent),
      ),
    }));
    expect(groups).toEqual([
      {
        title: 'טקסט',
        controls: ['גודל טקסט', 'מרווח שורות', 'מרווח אותיות', 'מרווח מילים', 'גופן קריא', 'יישור טקסט לימין'],
      },
      { title: 'צבע', controls: ['ניגודיות', 'רוויית צבע', 'הדגשת קישורים', 'הסתרת תמונות'] },
      { title: 'תנועה', controls: ['עצירת אנימציות', 'הדגשת מיקוד מקלדת', 'סמן עכבר גדול', 'סרגל קריאה'] },
      { title: 'ניווט', controls: [] },
      { title: 'באתר', controls: [] },
    ]);
  });

  // CHANGES IN REBUILD: the shadow root gains the .sk wrapper; panel classes become sk-* (design-system §8)
  it('the panel is built lazily: nothing but the style and the launcher before the first open (W-070)', () => {
    w = mount();
    expect(Array.from(shadow().children).map((c) => `${c.tagName}.${c.className}`)).toEqual(['STYLE.', 'DIV.sk']);
    expect(Array.from(sk().children).map((c) => `${c.tagName}.${c.className}`)).toEqual(['BUTTON.sk-launch']);
    w.open();
    expect(shadow().querySelectorAll('.sk-panel')).toHaveLength(1);
    w.close();
    w.open();
    expect(shadow().querySelectorAll('.sk-panel')).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// Toggles: host effect, stored prefs, reset (W-005, W-006, W-009 to W-014, W-015, W-052)
// ---------------------------------------------------------------------------

describe('toggles, clicked', () => {
  it.each(TOGGLES)('$id: click on, click off, click on then reset', ({ id, he, attrs }) => {
    openWidget();
    const btn = toggle(he);
    expect(btn.getAttribute('aria-pressed')).toBe('false');

    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(hostAttrs()).toEqual(attrs);
    expect(stored()).toEqual({ [id]: 1 });
    expect(w.getPrefs()).toEqual({ [id]: 1 });

    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(hostAttrs()).toEqual({});
    expect(stored()).toBeNull();
    // KNOWN ISSUE: getPrefs() keeps an explicit 0 after a panel press turns a feature off; setPrefs() and reset drop zeros
    expect(w.getPrefs()).toEqual({ [id]: 0 });

    btn.click();
    resetButton().click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(hostAttrs()).toEqual({});
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(w.getPrefs()).toEqual({});
  });

  it('stopMotion clears autoplay on page media and reset puts it back; media is not resumed (W-011, W-129, W-130)', () => {
    openWidget();
    const video = document.querySelector('video')!;
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    Object.defineProperty(video, 'paused', { configurable: true, get: () => false });
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());

    toggle('עצירת אנימציות').click();
    expect(video.autoplay).toBe(false);
    expect(video.hasAttribute('autoplay')).toBe(false);
    expect(pause).toHaveBeenCalledTimes(1);

    // The markup of media added later is not touched (W-011); its playback is
    // held, see hold-media.test.ts.
    const late = document.createElement('video');
    late.autoplay = true;
    document.body.appendChild(late);
    expect(late.autoplay).toBe(true);

    resetButton().click();
    expect(video.autoplay).toBe(true);
    expect(play).not.toHaveBeenCalled();
  });

  it('stopMotion bakes motionExclude into the host stylesheet (W-011, W-112)', () => {
    openWidget({ motionExclude: '.marquee' });
    const css = document.getElementById('shakuf-host-styles')!.textContent!;
    expect(css).toContain(
      'html[data-shakuf-motion="off"] body *:not(#shakuf-root):not(:is(.marquee)):not(:is(.marquee) *)',
    );
  });

  it('readingGuide adds a hidden band in the shadow root that follows the pointer, and reset removes it (W-014)', async () => {
    openWidget();
    const ruler = (): HTMLElement | null => shadow().querySelector<HTMLElement>('.a11y-reading-guide');
    expect(ruler()).toBeNull();

    toggle('סרגל קריאה').click();
    expect(ruler()).not.toBeNull();
    expect(ruler()!.hidden).toBe(true);
    expect(ruler()!.getAttribute('aria-hidden')).toBe('true');
    expect(document.querySelector('.a11y-reading-guide')).toBeNull(); // not in the light DOM

    window.dispatchEvent(Object.assign(new Event('pointermove'), { clientY: 123 }));
    await settle();
    expect(ruler()!.hidden).toBe(false);
    expect(ruler()!.style.transform).toBe('translateY(123px)');

    // Focus on the host page moves it to the element's vertical centre.
    const btn = document.querySelector<HTMLButtonElement>('main button')!;
    vi.spyOn(btn, 'getBoundingClientRect').mockReturnValue({ top: 300, height: 40 } as DOMRect);
    btn.focus();
    await settle();
    expect(ruler()!.style.transform).toBe('translateY(320px)');

    resetButton().click();
    expect(ruler()).toBeNull();
  });

  // CHANGES IN REBUILD: toggle row gains the state word "כבוי"/"פועל" and a 64 px row (design-system §7.8)
  it('toggle DOM: button, aria-pressed, aria-label, described by its description, decorative switch (W-015)', () => {
    openWidget();
    const described = Object.fromEntries(
      TOGGLES.map(({ he }) => {
        const btn = toggle(he);
        const descId = btn.getAttribute('aria-describedby');
        return [he, descId ? shadow().getElementById(descId)?.textContent ?? '(missing)' : null];
      }),
    );
    expect(described).toEqual({
      'גופן קריא': 'החלפת הגופן באתר בגופן ברור וקריא',
      'יישור טקסט לימין': 'ביטול יישור דו-צדדי, שעלול להקשות על הקריאה',
      'הדגשת קישורים': 'סימון כל הקישורים בקו תחתון ובמסגרת',
      'הסתרת תמונות': null,
      'עצירת אנימציות': 'עצירת אנימציות והשהיית וידאו ושמע',
      'הדגשת מיקוד מקלדת': 'מסגרת בולטת סביב הרכיב שנמצא במיקוד',
      'סמן עכבר גדול': null,
      'סרגל קריאה': 'פס אופקי שעוקב אחר העכבר והמיקוד ומסייע במעקב אחר השורה',
    });
    const btn = toggle('גופן קריא');
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.type).toBe('button');
    expect(btn.querySelector('.sk-l')?.textContent).toBe('גופן קריא');
    expect(btn.getAttribute('aria-label')).toBe('גופן קריא');
    expect(btn.querySelector('.sk-st')?.textContent).toBe('כבוי');
    expect(btn.querySelector('.sk-sw')?.getAttribute('aria-hidden')).toBe('true');
    btn.click();
    expect(btn.querySelector('.sk-st')?.textContent).toBe('פועל');
    expect(PANEL_STYLES).toMatch(/\.sk-tog \{[^}]*min-block-size: 64px/);
  });
});

// ---------------------------------------------------------------------------
// Steppers (W-001 to W-004, W-008, W-016)
// ---------------------------------------------------------------------------

describe('steppers, clicked', () => {
  it.each(SPACING_STEPPERS.filter((s) => s.id !== 'saturation'))(
    '$id: up to max, past max, down to 0, up then reset',
    ({ id, he, attr, values }) => {
      openWidget();
      const s = stepper(he);

      s.up.click();
      expect(hostAttrs()).toEqual({ [attr]: values[0] });
      expect(stored()).toEqual({ [id]: 1 });
      s.up.click();
      expect(hostAttrs()).toEqual({ [attr]: values[1] });
      expect(stored()).toEqual({ [id]: 2 });
      s.up.click(); // at max: no-op
      expect(stored()).toEqual({ [id]: 2 });

      s.down.click();
      s.down.click();
      s.down.click(); // at 0: no-op
      expect(hostAttrs()).toEqual({});
      expect(stored()).toBeNull();

      s.up.click();
      resetButton().click();
      expect(hostAttrs()).toEqual({});
      expect(stored()).toBeNull();
      expect(w.getPrefs()).toEqual({});
    },
  );

  // Saturation stays a stepper in the rebuild (design-system §7.7); not a planned change.
  it('saturation: a stepper whose "+" goes 0 → reduced → increased (W-008, observation 1)', () => {
    openWidget();
    const s = stepper('רוויית צבע');
    s.up.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-saturation': 'low' });
    expect(stored()).toEqual({ saturation: 1 });
    s.up.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-saturation': 'high' });
    expect(stored()).toEqual({ saturation: 2 });
    resetButton().click();
    expect(hostAttrs()).toEqual({});
    expect(stored()).toBeNull();
  });

  it('textSize: writes inline font-size !important at ×1.15/1.3/1.5/1.75 and reset restores the page (W-001, W-128)', () => {
    fakeFontSizes();
    openWidget();
    const s = stepper('גודל טקסט');
    const h1 = document.querySelector('h1')!;
    const sizes: string[] = [];
    for (let i = 0; i < 4; i++) {
      s.up.click();
      sizes.push(`${h1.style.fontSize}${h1.style.getPropertyPriority('font-size') ? '!' : ''}`);
    }
    expect(sizes).toEqual(['18.4px!', '20.8px!', '24px!', '28px!']);
    expect(stored()).toEqual({ textSize: 4 });
    expect(hostAttrs()).toEqual({}); // no attribute: the scaler writes inline styles
    // The widget itself is skipped.
    expect(document.getElementById('shakuf-root')!.style.fontSize).toBe('');

    resetButton().click();
    expect(h1.hasAttribute('style')).toBe(false);
    expect(stored()).toBeNull();
  });

  it('textSize: content added while on is scaled on the next frame (W-092)', async () => {
    fakeFontSizes();
    openWidget();
    stepper('גודל טקסט').up.click();
    const p = document.createElement('p');
    p.textContent = 'חדש';
    document.querySelector('main')!.appendChild(p);
    await settle();
    expect(p.style.fontSize).toBe('18.4px');
  });

  // CHANGES IN REBUILD: stepper value becomes "גדול · 2 מתוך 4", "− הקטנה"/"+ הגדלה" labels and a segmented meter (design-system §7.7)
  it('stepper DOM: group, labels, glyphs, value text, dots and aria-disabled at the bounds (W-016)', () => {
    openWidget();
    const s = stepper('גודל טקסט');
    expect(s.wrap.getAttribute('role')).toBe('group');
    expect(shadow().getElementById(s.wrap.getAttribute('aria-labelledby')!)?.textContent).toBe('גודל טקסט');
    expect(shadow().getElementById(s.wrap.getAttribute('aria-describedby')!)?.textContent).toBe(
      'הגדלת הטקסט באתר בארבע רמות',
    );
    expect(s.down.getAttribute('aria-label')).toBe('הקטנה, גודל טקסט');
    expect(s.up.getAttribute('aria-label')).toBe('הגדלה, גודל טקסט');
    expect(s.down.textContent).toBe('− הקטנה');
    expect(s.up.textContent).toBe('+ הגדלה');
    expect(s.down.getAttribute('aria-describedby')).toBe(s.full.id);
    expect(s.up.getAttribute('aria-describedby')).toBe(s.full.id);
    expect(s.down.hasAttribute('disabled')).toBe(false);

    const states: string[] = [];
    const read = (): void => {
      states.push(
        [
          s.full.textContent,
          s.dots.map((d) => (d.classList.contains('sk-on') ? '●' : '○')).join(''),
          s.down.getAttribute('aria-disabled'),
          s.up.getAttribute('aria-disabled'),
        ].join(' '),
      );
    };
    read();
    for (let i = 0; i < 4; i++) {
      s.up.click();
      read();
    }
    expect(states).toEqual([
      'רגיל · 0 מתוך 4 ○○○○ true false',
      'מוגדל · 1 מתוך 4 ●○○○ false false',
      'גדול · 2 מתוך 4 ●●○○ false false',
      'גדול מאוד · 3 מתוך 4 ●●●○ false false',
      'הגדול ביותר · 4 מתוך 4 ●●●● false true',
    ]);

    // Spacing steppers have no description, and their own level names.
    const line = stepper('מרווח שורות');
    expect(line.wrap.hasAttribute('aria-describedby')).toBe(false);
    expect(line.dots).toHaveLength(2);
    expect(line.value.textContent).toBe('רגיל');
    line.up.click();
    line.up.click();
    expect(line.value.textContent).toBe('רחב');
    const sat = stepper('רוויית צבע');
    sat.up.click();
    expect(sat.value.textContent).toBe('רוויה מופחתת');
  });
});

// ---------------------------------------------------------------------------
// Contrast choice (W-007, W-017, W-021)
// ---------------------------------------------------------------------------

describe('contrast choice, clicked', () => {
  it('each option sets its mode; pressing the pressed option clears it; "רגיל" at 0 does nothing', () => {
    openWidget();
    const opts = choices('ניגודיות');
    expect(opts.map((o) => o.getAttribute('aria-label'))).toEqual([
      'רגיל',
      'ניגודיות גבוהה',
      'צבעים הפוכים',
      'גווני אפור',
    ]);
    expect(pressed(opts)).toEqual([true, false, false, false]);

    opts[1]!.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'high' });
    expect(stored()).toEqual({ contrast: 1 });
    expect(pressed(opts)).toEqual([false, true, false, false]);

    opts[2]!.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'invert' });
    expect(stored()).toEqual({ contrast: 2 });

    opts[3]!.click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-contrast': 'mono' });
    expect(stored()).toEqual({ contrast: 3 });
    expect(pressed(opts)).toEqual([false, false, false, true]);

    opts[3]!.click(); // the pressed option again: back to 0
    expect(hostAttrs()).toEqual({});
    expect(stored()).toBeNull();
    expect(pressed(opts)).toEqual([true, false, false, false]);

    opts[0]!.click(); // already 0
    expect(stored()).toBeNull();

    opts[1]!.click();
    opts[0]!.click(); // "רגיל" from another option clears it
    expect(hostAttrs()).toEqual({});

    opts[2]!.click();
    resetButton().click();
    expect(hostAttrs()).toEqual({});
    expect(stored()).toBeNull();
    expect(pressed(opts)).toEqual([true, false, false, false]);
  });

  it('choice DOM: one button per option inside a role=group (W-017)', () => {
    openWidget();
    const opts = choices('ניגודיות');
    const wrap = opts[0]!.closest('.sk-choice')!;
    expect(wrap.getAttribute('role')).toBe('group');
    expect(wrap.querySelector('.sk-opts')).not.toBeNull();
    expect(opts.every((o) => o.type === 'button' && o.classList.contains('sk-opt'))).toBe(true);
    expect(opts[1]!.querySelector('.sk-ol')?.textContent).toBe('ניגודיות גבוהה');
  });
});

// ---------------------------------------------------------------------------
// Announcements: every string, exact (W-059 to W-066)
// ---------------------------------------------------------------------------

/**
 * Presses, lets the 250 ms quiet wait and the frame after it run (fake timers),
 * and records what the live region says.
 */
async function say(btn: HTMLButtonElement, log: string[]): Promise<void> {
  btn.click();
  vi.advanceTimersByTime(300);
  log.push(document.getElementById('shakuf-live')?.textContent ?? '');
}

describe('announcements', () => {
  // CHANGES IN REBUILD: announcement format "label: level" → "label: level, n מתוך m", resetDone gains a full stop (Q8); announcements wait for 250 ms of quiet (Q13.4)
  it('Hebrew: every toggle, stepper level, choice option and reset, verbatim', async () => {
    vi.useFakeTimers();
    onTestFinished(() => vi.useRealTimers());
    openWidget();
    const log: string[] = [];
    for (const { he } of TOGGLES) {
      await say(toggle(he), log);
      await say(toggle(he), log);
    }
    const size = stepper('גודל טקסט');
    for (let i = 0; i < 4; i++) await say(size.up, log);
    for (let i = 0; i < 4; i++) await say(size.down, log);
    for (const { he } of SPACING_STEPPERS) {
      const s = stepper(he);
      await say(s.up, log);
      await say(s.up, log);
    }
    const opts = choices('ניגודיות');
    await say(opts[1]!, log);
    await say(opts[2]!, log);
    await say(opts[3]!, log);
    await say(opts[3]!, log);
    await say(resetButton(), log);

    expect(log).toEqual([
      'גופן קריא: פועל',
      'גופן קריא: כבוי',
      'יישור טקסט לימין: פועל',
      'יישור טקסט לימין: כבוי',
      'הדגשת קישורים: פועל',
      'הדגשת קישורים: כבוי',
      'הסתרת תמונות: פועל',
      'הסתרת תמונות: כבוי',
      'עצירת אנימציות: פועל',
      'עצירת אנימציות: כבוי',
      'הדגשת מיקוד מקלדת: פועל',
      'הדגשת מיקוד מקלדת: כבוי',
      'סמן עכבר גדול: פועל',
      'סמן עכבר גדול: כבוי',
      'סרגל קריאה: פועל',
      'סרגל קריאה: כבוי',
      'גודל טקסט: מוגדל, 1 מתוך 4',
      'גודל טקסט: גדול, 2 מתוך 4',
      'גודל טקסט: גדול מאוד, 3 מתוך 4',
      'גודל טקסט: הגדול ביותר, 4 מתוך 4',
      'גודל טקסט: גדול מאוד, 3 מתוך 4',
      'גודל טקסט: גדול, 2 מתוך 4',
      'גודל טקסט: מוגדל, 1 מתוך 4',
      'גודל טקסט: רגיל, 0 מתוך 4',
      'מרווח שורות: מוגדל, 1 מתוך 2',
      'מרווח שורות: רחב, 2 מתוך 2',
      'מרווח אותיות: מוגדל, 1 מתוך 2',
      'מרווח אותיות: רחב, 2 מתוך 2',
      'מרווח מילים: מוגדל, 1 מתוך 2',
      'מרווח מילים: רחב, 2 מתוך 2',
      'רוויית צבע: רוויה מופחתת, 1 מתוך 2',
      'רוויית צבע: רוויה מוגברת, 2 מתוך 2',
      'ניגודיות: ניגודיות גבוהה',
      'ניגודיות: צבעים הפוכים',
      'ניגודיות: גווני אפור',
      'ניגודיות: רגיל',
      'כל ההגדרות אופסו.',
    ]);
  });

  // CHANGES IN REBUILD: announcement format "label: level" → "label: level, n of m" (Q8); 250 ms quiet wait (Q13.4)
  it('English: every toggle, stepper level, choice option and reset, verbatim', async () => {
    vi.useFakeTimers();
    onTestFinished(() => vi.useRealTimers());
    document.documentElement.lang = 'en';
    openWidget();
    const log: string[] = [];
    for (const { en } of TOGGLES) {
      await say(toggle(en), log);
      await say(toggle(en), log);
    }
    const size = stepper('Text size');
    for (let i = 0; i < 4; i++) await say(size.up, log);
    await say(size.down, log);
    for (const { en } of SPACING_STEPPERS) {
      const s = stepper(en);
      await say(s.up, log);
      await say(s.up, log);
    }
    const opts = choices('Contrast');
    for (const o of [opts[1]!, opts[2]!, opts[3]!, opts[0]!]) await say(o, log);
    await say(resetButton(), log);

    expect(log).toEqual([
      'Readable font: on',
      'Readable font: off',
      'Remove justified text: on',
      'Remove justified text: off',
      'Highlight links: on',
      'Highlight links: off',
      'Hide images: on',
      'Hide images: off',
      'Stop animations: on',
      'Stop animations: off',
      'Highlight keyboard focus: on',
      'Highlight keyboard focus: off',
      'Large mouse cursor: on',
      'Large mouse cursor: off',
      'Reading ruler: on',
      'Reading ruler: off',
      'Text size: Enlarged, 1 of 4',
      'Text size: Large, 2 of 4',
      'Text size: Very large, 3 of 4',
      'Text size: Largest, 4 of 4',
      'Text size: Very large, 3 of 4',
      'Line spacing: Increased, 1 of 2',
      'Line spacing: Wide, 2 of 2',
      'Letter spacing: Increased, 1 of 2',
      'Letter spacing: Wide, 2 of 2',
      'Word spacing: Increased, 1 of 2',
      'Word spacing: Wide, 2 of 2',
      'Colour saturation: Reduced saturation, 1 of 2',
      'Colour saturation: Increased saturation, 2 of 2',
      'Contrast: High contrast',
      'Contrast: Inverted colours',
      'Contrast: Greyscale',
      'Contrast: Normal',
      'All settings reset.',
    ]);
  });

  it('no-op presses announce nothing: stepper at a bound, "רגיל" at 0 (W-016, W-017)', async () => {
    openWidget();
    const s = stepper('מרווח שורות');
    s.down.click();
    choices('ניגודיות')[0]!.click();
    expect(await announced()).toBe('');
    expect(document.getElementById('shakuf-live')).toBeNull(); // never even created
  });

  it('nothing is announced on mount with stored prefs, on open/close, or on setPrefs (W-070, §2.1)', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ contrast: 1 }));
    w = mount();
    w.open();
    w.close();
    w.setPrefs({ lineHeight: 1 });
    await settle();
    expect(document.getElementById('shakuf-live')).toBeNull();
  });

  // CHANGES IN REBUILD: announcements wait for 250 ms of quiet instead of one animation frame (Q13.4)
  it('timing: nothing until 250 ms of quiet, then filled on the next frame, emptied again after 4000 ms', () => {
    vi.useFakeTimers();
    try {
      openWidget();
      toggle('גופן קריא').click();
      // The region itself is created when the first announcement is spoken.
      const region = { get textContent(): string { return document.getElementById('shakuf-live')?.textContent ?? ''; } };
      expect(region.textContent).toBe('');
      vi.advanceTimersByTime(240);
      expect(region.textContent).toBe('');
      vi.advanceTimersByTime(40);
      expect(region.textContent).toBe('גופן קריא: פועל');
      vi.advanceTimersByTime(3900);
      expect(region.textContent).toBe('גופן קריא: פועל');
      vi.advanceTimersByTime(200);
      expect(region.textContent).toBe('');

      // Presses inside the quiet wait restart it, and only the last is spoken.
      toggle('גופן קריא').click();
      vi.advanceTimersByTime(200);
      toggle('גופן קריא').click();
      vi.advanceTimersByTime(200);
      expect(region.textContent).toBe('');
      vi.advanceTimersByTime(80);
      expect(region.textContent).toBe('גופן קריא: פועל');
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---------------------------------------------------------------------------
// Reset button (W-052, W-065)
// ---------------------------------------------------------------------------

describe('reset button', () => {
  // CHANGES IN REBUILD: reset becomes aria-disabled when nothing is on and gains undo (Q13.1, Q13.8)
  it('is aria-disabled with nothing on; when used it offers undo, which restores the settings', async () => {
    openWidget();
    const btn = resetButton();
    expect(btn.textContent).toBe('איפוס כל ההגדרות');
    expect(btn.type).toBe('button');
    expect(btn.hasAttribute('disabled')).toBe(false);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    btn.click();
    expect(await announced()).toBe('');
    expect(undoButton().hidden).toBe(true);

    toggle('גופן קריא').click();
    stepper('מרווח שורות').up.click();
    expect(btn.getAttribute('aria-disabled')).toBe('false');
    btn.click();
    expect(hostAttrs()).toEqual({});
    expect(await announced()).toBe('כל ההגדרות אופסו.');
    expect(undoButton().hidden).toBe(false);
    expect(undoButton().textContent).toBe('ביטול האיפוס');
    expect(btn.hidden).toBe(true);
    undoButton().click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-font': 'readable', 'data-shakuf-line': '1' });
    expect(stored()).toEqual({ readableFont: 1, lineHeight: 1 });
    expect(await announced()).toBe('האיפוס בוטל.');
    expect(undoButton().hidden).toBe(true);
    expect(btn.hidden).toBe(false);
  });

  it('clears every feature at once: attributes, inline sizes, ruler, storage, pressed states', () => {
    fakeFontSizes();
    openWidget();
    stepper('גודל טקסט').up.click();
    stepper('מרווח מילים').up.click();
    choices('ניגודיות')[1]!.click();
    for (const { he } of TOGGLES) toggle(he).click();
    expect(Object.keys(hostAttrs())).toHaveLength(9);
    expect(Object.keys(stored() as object)).toHaveLength(11);

    resetButton().click();
    expect(hostAttrs()).toEqual({});
    expect(stored()).toBeNull();
    expect(document.querySelector('[style*="font-size"]:not(p)')).toBeNull();
    expect(shadow().querySelector('.a11y-reading-guide')).toBeNull();
    expect(Array.from(shadow().querySelectorAll('button.sk-tog')).every(
      (b) => b.getAttribute('aria-pressed') === 'false',
    )).toBe(true);
  });

  it('also sweeps data-shakuf-* attributes it did not set itself (W-127)', () => {
    openWidget();
    // Rebuild: reset is aria-disabled with nothing on (Q13.8), so one feature is on first.
    toggle('גופן קריא').click();
    document.documentElement.setAttribute('data-shakuf-stray', 'x');
    resetButton().click();
    expect(hostAttrs()).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// Error isolation (W-018, W-064, W-079, W-138)
// ---------------------------------------------------------------------------

describe('a feature that throws', () => {
  function breakAttr(name: string): void {
    const real = Element.prototype.setAttribute;
    vi.spyOn(Element.prototype, 'setAttribute').mockImplementation(function (this: Element, n: string, v: string) {
      if (n === name) throw new Error('host refused');
      return real.call(this, n, v);
    });
  }

  // CHANGES IN REBUILD: announcement format "label — …" → "label: …" (Q8); 250 ms quiet wait (Q13.4)
  it('rolls back, logs, announces the failure, saves nothing; other controls keep working', async () => {
    openWidget();
    breakAttr('data-shakuf-font');
    const btn = toggle('גופן קריא');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    // Rolled back to the previous level, kept as an explicit 0 (see the KNOWN ISSUE on toggles above).
    expect(w.getPrefs()).toEqual({ readableFont: 0 });
    expect(stored()).toBeNull();
    expect(await announced()).toBe('גופן קריא: לא ניתן להחיל את ההגדרה');
    const err = vi.mocked(console.error).mock.calls[0]!;
    expect(err[0]).toBe('[shakuf] feature "readableFont" failed:');
    expect((err[1] as Error).message).toBe('host refused');

    toggle('הדגשת קישורים').click();
    expect(hostAttrs()).toEqual({ 'data-shakuf-links': '1' });
    expect(await announced()).toBe('הדגשת קישורים: פועל');
  });

  // CHANGES IN REBUILD: announcement format "label — …" → "label: …" (Q8); 250 ms quiet wait (Q13.4)
  it('English failure string', async () => {
    document.documentElement.lang = 'en';
    openWidget();
    breakAttr('data-shakuf-cursor');
    toggle('Large mouse cursor').click();
    expect(await announced()).toBe('Large mouse cursor: could not be applied');
  });

  it('on boot, a throwing stored feature is dropped and the rest still apply, silently', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ readableFont: 1, highlightLinks: 1 }));
    breakAttr('data-shakuf-font');
    w = mount();
    expect(w.getPrefs()).toEqual({ highlightLinks: 1 });
    expect(hostAttrs()).toEqual({ 'data-shakuf-links': '1' });
    await settle();
    expect(document.getElementById('shakuf-live')).toBeNull();
  });

  // KNOWN ISSUE: reset announces "כל ההגדרות אופסו" even when a feature failed to undo itself (observation 27)
  // CHANGES IN REBUILD: resetDone gains a full stop (Q8); reset gains undo (Q13.1)
  it('reset still announces success when a feature throws while undoing', async () => {
    openWidget();
    toggle('עצירת אנימציות').click();
    // Throw once, from the feature's own apply(0); the sweep after it succeeds.
    const real = Element.prototype.removeAttribute;
    let thrown = false;
    vi.spyOn(Element.prototype, 'removeAttribute').mockImplementation(function (this: Element, n: string) {
      if (n === 'data-shakuf-motion' && !thrown) {
        thrown = true;
        throw new Error('host refused');
      }
      return real.call(this, n);
    });
    resetButton().click();
    expect(thrown).toBe(true);
    expect(vi.mocked(console.error).mock.calls[0]![0]).toBe('[shakuf] feature "stopMotion" failed:');
    expect(await announced()).toBe('כל ההגדרות אופסו.');
    expect(hostAttrs()).toEqual({}); // the sweep removed it anyway
    expect(undoButton().hidden).toBe(false);
  });
});
