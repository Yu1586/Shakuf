// Real-browser checks of the built widget, dist/shakuf.js, in headless Chrome
// over the DevTools protocol. Adapted from docs/redesign/spike/browser-check.mjs.
//
// Not part of `npm test`: it needs a local Chrome. Run `npm run build` first,
// then, from packages/core:
//
//   node test/browser/browser-check.mjs
//
// Set CHROME to the browser's path if it is not in the default Windows place.
// It starts one Chrome with a throwaway profile in the OS temp folder, writes
// its test page there too, and always closes and kills the browser.
//
// dist/ has short class names (tsup.config.ts), so every selector here is
// structural or by attribute: `.sk > button` is the launcher, `.sk > section`
// the panel. Custom properties are shortened too, so checks read real computed
// properties (a background, a border colour, an animation length), never
// `--sk-*` names.
//
// Covers: tokens and themes inside the shadow root, the motion bridge, a
// hostile host, placement (8 positions x 3 offsets x 3 viewports), focus-cover
// (scroll, flip, fold, and step 3: the card hides until focus returns), the
// 22 px header mark, the phone sheet leaving at least 250 px of page
// visible at 390x844 and 360x640, and inline mode docked in a transformed,
// clipping stage.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const JS = fs.readFileSync(path.join(DIR, '../../dist/shakuf.js'), 'utf8');

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener('message', (m) => {
      const d = JSON.parse(m.data);
      if (!d.id || !this.pending.has(d.id)) return;
      const { res, rej } = this.pending.get(d.id);
      this.pending.delete(d.id);
      if (d.error) rej(new Error(d.error.message));
      else res(d.result);
    });
  }
  static connect(url) {
    return new Promise((res, rej) => {
      const ws = new WebSocket(url);
      ws.addEventListener('open', () => res(new CDP(ws)));
      ws.addEventListener('error', rej);
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
}

const port = 9400 + Math.floor(Math.random() * 400);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shakuf-check-'));
const pageFile = path.join(tmp, 'page.html');
const proc = spawn(
  CHROME,
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(tmp, 'profile')}`, '--hide-scrollbars', '--no-first-run', 'about:blank'],
  { stdio: 'ignore' },
);
const results = [];
const check = (name, ok, extra = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`);
let cdp;

try {
  let ver;
  for (let i = 0; i < 80 && !ver; i++) {
    try {
      ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    } catch {
      await sleep(100);
    }
  }
  if (!ver) throw new Error(`Chrome did not start (${CHROME})`);
  cdp = await CDP.connect(ver.webSocketDebuggerUrl);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const ev = async (expr) => {
    const r = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s);
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const size = (w, h) => cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }, s);
  // Every call sets both features, so the machine's own settings (a Windows
  // "show animations" switch, say) never leak into a check.
  const emulated = { 'prefers-color-scheme': 'light', 'prefers-reduced-motion': 'no-preference' };
  const media = (features) => {
    for (const f of features) emulated[f.name] = f.value;
    return cdp.send('Emulation.setEmulatedMedia', { features: Object.entries(emulated).map(([name, value]) => ({ name, value })) }, s);
  };

  /** Writes a page with the bundle inlined and the given script attributes, and waits for mount. */
  const page = async (attrs = {}, { css = '', body = '<main><h1>כותרת</h1><p>טקסט</p></main>', lang = 'he' } = {}) => {
    const a = Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('');
    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}<script${a}>${JS.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
    fs.writeFileSync(pageFile, html);
    await cdp.send('Page.navigate', { url: pathToFileURL(pageFile).href }, s);
    for (let i = 0; i < 50; i++) {
      if (await ev('!!document.getElementById("shakuf-root")')) break;
      await sleep(50);
    }
  };

  const ROOT = `document.getElementById('shakuf-root').shadowRoot`;
  const SK = `${ROOT}.querySelector('.sk')`;
  // Structural selectors, relative to .sk.
  const SEL = {
    sk: null,
    launcher: ':scope > button',
    panel: ':scope > section',
    title: ':scope > section > header > h2',
    close: ':scope > section > header > button',
    mark: ':scope > section > header > svg',
    tab: '[role=tab][aria-selected=true]',
    more: ':scope > section > section button[aria-expanded]',
  };
  const node = (key) => (SEL[key] ? `${SK}.querySelector('${SEL[key]}')` : SK);
  const prop = (key, p) => ev(`getComputedStyle(${node(key)}).getPropertyValue('${p}').trim()`);
  const rect = (key) => ev(`(() => { const r = ${node(key)}.getBoundingClientRect(); return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; })()`);
  const open = () => ev(`${node('launcher')}.click()`);
  const motionMs = async () => Math.round(parseFloat(await prop('panel', 'animation-duration')) * 1000);

  await cdp.send('Page.enable', {}, s);
  await size(1280, 720);
  await media([{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }]);

  // 1. Tokens and themes, inside the shadow root
  await page();
  await open();
  check('light: panel background #FFFFFF', (await prop('panel', 'background-color')) === 'rgb(255, 255, 255)', await prop('panel', 'background-color'));
  check('light: title ink #0F1E22', (await prop('title', 'color')) === 'rgb(15, 30, 34)', await prop('title', 'color'));
  check('default accent #007C80 on the selected tab', (await prop('tab', 'border-bottom-color')) === 'rgb(0, 124, 128)', await prop('tab', 'border-bottom-color'));
  check('direction rtl on .sk', (await prop('sk', 'direction')) === 'rtl');
  check('title 18 px / 700', (await prop('title', 'font-size')) === '18px' && (await prop('title', 'font-weight')) === '700');
  check('focus on the title after open', await ev(`${ROOT}.activeElement?.tagName === 'H2'`));
  const mark = await rect('mark');
  check('header mark 22 x 22 px', mark.width === 22 && mark.height === 22, JSON.stringify(mark));
  await media([{ name: 'prefers-color-scheme', value: 'dark' }]);
  check('OS dark: panel #242422', (await prop('panel', 'background-color')) === 'rgb(36, 36, 34)', await prop('panel', 'background-color'));
  check('OS dark: color-scheme dark', (await prop('sk', 'color-scheme')) === 'dark');
  check('OS dark: default accent preset #3FD0CA', (await prop('tab', 'border-bottom-color')) === 'rgb(63, 208, 202)', await prop('tab', 'border-bottom-color'));
  await page({ 'data-theme': 'light' });
  await open();
  check('OS dark + data-theme=light: light', (await prop('panel', 'background-color')) === 'rgb(255, 255, 255)');
  await media([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page({ 'data-theme': 'dark', 'data-accent': '#7C3AED' });
  await open();
  check('OS light + data-theme=dark: dark', (await prop('panel', 'background-color')) === 'rgb(36, 36, 34)');
  check('dark accent from the adjust (#7C3AED -> #8F5CFE)', (await prop('tab', 'border-bottom-color')) === 'rgb(143, 92, 254)', await prop('tab', 'border-bottom-color'));
  check('launcher keeps the installer colour exactly (#7C3AED)', (await prop('launcher', 'background-color')) === 'rgb(124, 58, 237)', await prop('launcher', 'background-color'));
  await page({ 'data-theme': 'sepia' });
  await open();
  check('data-theme=sepia: ignored, follows the OS (light)', (await prop('panel', 'background-color')) === 'rgb(255, 255, 255)' && !(await ev(`${SK}.hasAttribute('data-theme')`)));
  await page({}, { lang: 'en' });
  await open();
  check('English: .sk direction ltr', (await prop('sk', 'direction')) === 'ltr');

  // 2. Motion bridge reaches the computed animation
  await page();
  await open();
  const full = await motionMs();
  await ev(`document.documentElement.setAttribute('data-motion','paused')`);
  await sleep(50);
  const paused = await motionMs();
  await ev(`document.documentElement.removeAttribute('data-motion')`);
  await sleep(50);
  const resumed = await motionMs();
  check('motion: 240 ms; page pause -> 120 ms (no movement); resume -> 240 ms', full === 240 && paused === 120 && resumed === 240, `${full}/${paused}/${resumed}`);
  await ev(`window.shakuf.setPrefs({ stopMotion: 1 })`);
  check('motion: the widget stop-motion -> 120 ms', (await motionMs()) === 120);
  await ev(`window.shakuf.setPrefs({})`);
  await media([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  check('motion: OS reduced motion -> 120 ms', (await motionMs()) === 120);
  await media([{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }]);

  // 3. Hostile host (design-system.md §8, F24; host box display/opacity/visibility, Q15)
  const HOSTILE =
    '#shakuf-root{visibility:hidden!important;display:none!important;opacity:0!important;color:#f0f!important;font:10px serif!important;letter-spacing:3px!important;color-scheme:dark only}' +
    '*{text-transform:uppercase;box-sizing:content-box}html{font-size:10px}button{background:red!important}section{display:none}';
  await page({}, { css: HOSTILE });
  await open();
  const host = await ev(`(() => { const c = getComputedStyle(document.getElementById('shakuf-root')); return [c.display, c.opacity, c.visibility].join(' '); })()`);
  check('hostile: host box display/opacity/visibility pinned', host === 'block 1 visible', host);
  check('hostile: panel shown, background still #FFF', (await prop('panel', 'display')) !== 'none' && (await prop('panel', 'background-color')) === 'rgb(255, 255, 255)');
  check('hostile: title colour is the ink, not #f0f', (await prop('title', 'color')) === 'rgb(15, 30, 34)', await prop('title', 'color'));
  check(
    'hostile: letter-spacing normal, 18 px, no uppercase',
    (await prop('title', 'letter-spacing')) === 'normal' && (await prop('title', 'font-size')) === '18px' && (await prop('title', 'text-transform')) === 'none',
  );
  check('hostile: launcher not red', (await prop('launcher', 'background-color')) === 'rgb(0, 124, 128)', await prop('launcher', 'background-color'));
  check('hostile: color-scheme stays light', (await prop('sk', 'color-scheme')) === 'light');
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' }, s);
  check('print: the widget is not printed', (await ev(`getComputedStyle(document.getElementById('shakuf-root')).display`)) === 'none');
  await cdp.send('Emulation.setEmulatedMedia', { media: '' }, s);

  // 4. Placement: 8 positions x offsets 0/20/200 x three viewports, panel open with 8 changes and the chips expanded.
  const POS = ['bottom-right', 'bottom-left', 'top-right', 'top-left', 'bottom-start', 'bottom-end', 'top-start', 'top-end'];
  const bad = [];
  let n = 0;
  for (const [w, h] of [[1280, 720], [390, 844], [844, 390]]) {
    await size(w, h);
    for (const pos of POS) {
      for (const off of [0, 20, 200]) {
        await page({ 'data-position': pos, 'data-offset': String(off) });
        await ev(`window.shakuf.setPrefs({textSize:2,lineHeight:1,letterSpacing:1,contrast:1,highlightLinks:1,stopMotion:1,bigCursor:1,readingGuide:1})`);
        await open();
        await ev(`${node('more')}?.click()`);
        const r = await ev(`(() => {
          const sk = ${SK}; const panel = sk.querySelector(':scope > section'); const p = panel.getBoundingClientRect();
          const l = sk.querySelector(':scope > button'); const lr = l.getBoundingClientRect(); const lv = getComputedStyle(l).visibility;
          const over = lv !== 'hidden' && lr.right > p.left && lr.left < p.right && lr.bottom > p.top && lr.top < p.bottom;
          const on = p.left >= -0.5 && p.top >= -0.5 && p.right <= innerWidth + 0.5 && p.bottom <= innerHeight + 0.5;
          let unreachable = 0;
          for (const el of panel.querySelectorAll('button:not([hidden]), a')) {
            if (!el.offsetParent) continue;
            el.scrollIntoView({ block: 'nearest' });
            const er = el.getBoundingClientRect(); const pr = panel.getBoundingClientRect();
            if (er.top < pr.top - 0.5 || er.bottom > pr.bottom + 0.5) unreachable++;
          }
          return { over, on, unreachable, fit: sk.getAttribute('data-fit') || '-', w: Math.round(p.width), h: Math.round(p.height) };
        })()`);
        n++;
        if (r.over || !r.on || r.unreachable) bad.push(`${w}x${h} ${pos} ${off}: ${JSON.stringify(r)}`);
      }
    }
  }
  check(`placement: ${n} cases, card on screen, launcher never under it, every control reachable`, bad.length === 0, bad.slice(0, 6).join(' | '));

  // 5. Phone sheet: at least 250 px of page stays visible above it, however much is open.
  for (const [w, h] of [[390, 844], [360, 640]]) {
    await size(w, h);
    for (const pos of ['bottom-right', 'top-left']) {
      await page({ 'data-position': pos });
      await ev(`window.shakuf.setPrefs({textSize:2,lineHeight:1,letterSpacing:1,contrast:1,highlightLinks:1,stopMotion:1,bigCursor:1,readingGuide:1})`);
      await open();
      await ev(`${node('more')}?.click()`);
      const p = await rect('panel');
      check(`phone sheet ${w}x${h} ${pos}: top at ${Math.round(p.top)} px (>= 250), full width, at the bottom`, p.top >= 250 && Math.round(p.width) === w && Math.round(p.bottom) === h);
    }
  }

  // 6. Focus-cover (Q5). The card at bottom-right, 1280 x 720: the page's last links sit under it and the page cannot scroll further.
  await size(1280, 720);
  const COVERS = `(r, p) => r.right > p.left && r.left < p.right && r.bottom > p.top && r.top < p.bottom`;
  const links = Array.from({ length: 40 }, (_, i) => `<p style="text-align:right;margin:0 40px 0 0;height:30px"><a href="#a${i}">קישור ${i}</a></p>`).join('');
  await page({}, { body: `<main>${links}</main>` });
  await open();
  await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`);
  const fc = await ev(`(async () => { const covers = ${COVERS}; const sk = ${SK}; const card = () => sk.querySelector(':scope > section').getBoundingClientRect();
    const a = [...document.querySelectorAll('main a')].reverse().find((x) => covers(x.getBoundingClientRect(), card()));
    if (!a) return 'no covered link'; a.focus(); await new Promise((r) => setTimeout(r, 50));
    return { link: a.textContent, flip: sk.hasAttribute('data-flip'), fold: sk.hasAttribute('data-fold'), covered: covers(a.getBoundingClientRect(), card()) }; })()`);
  check('focus-cover step 2: covered last link -> flipped, not covered', fc && fc.flip && !fc.covered, JSON.stringify(fc));

  // Step 1: at 1440 x 900 a link just below the card's top edge can be scrolled clear.
  await size(1440, 900);
  await page({}, { body: `<main>${links}</main>` });
  await open();
  const fc1 = await ev(`(async () => { const covers = ${COVERS}; const sk = ${SK}; const card = () => sk.querySelector(':scope > section').getBoundingClientRect();
    const a = [...document.querySelectorAll('main a')].find((x) => { const r = x.getBoundingClientRect(), p = card(); return r.top > p.top && r.top < p.top + 40 && r.right > p.left; });
    a.focus(); await new Promise((r) => setTimeout(r, 50));
    return { link: a.textContent, scrolled: scrollY, flip: sk.hasAttribute('data-flip'), covered: covers(a.getBoundingClientRect(), card()) }; })()`);
  check('focus-cover step 1: covered mid-page link -> page scrolls, no flip', fc1.scrolled > 0 && !fc1.flip && !fc1.covered, JSON.stringify(fc1));

  // Step 3a: at 700 px wide, centred links are under the card on either side; the fold clears them.
  await size(700, 720);
  const centred = links.replace(/text-align:right;margin:0 40px 0 0/g, 'text-align:center;margin:0');
  await page({}, { body: `<main>${centred}</main>` });
  await open();
  await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`);
  const fc3 = await ev(`(async () => { const covers = ${COVERS}; const sk = ${SK}; const card = () => sk.querySelector(':scope > section').getBoundingClientRect();
    const a = [...document.querySelectorAll('main a')].reverse().find((x) => { const r = x.getBoundingClientRect(), p = card(); return covers(r, p) && r.bottom < p.bottom - 80; });
    if (!a) return 'no covered link'; a.focus(); await new Promise((r) => setTimeout(r, 50));
    return { flip: sk.hasAttribute('data-flip'), fold: sk.getAttribute('data-fold'), covered: covers(a.getBoundingClientRect(), card()), h: Math.round(card().height) }; })()`);
  check('focus-cover step 3: still covered after the flip -> folds to the 64 px header', fc3 && fc3.fold === '' && !fc3.covered && fc3.h === 64, JSON.stringify(fc3));
  const back = await ev(`(async () => { const sk = ${SK}; sk.querySelector('${SEL.close}').focus(); await new Promise((r) => setTimeout(r, 50)); return !sk.hasAttribute('data-fold') && !sk.hasAttribute('data-flip'); })()`);
  check('focus back in the panel unfolds it', back);

  // Step 3b: a fixed page bar right where the folded header sits; even the header covers it, so the card hides.
  const off = 20;
  const bar = `<a id="bar" href="#bar" style="position:fixed;left:0;right:0;bottom:${off + 68 + 20}px;height:24px;text-align:center;background:#eee">פס קבוע</a>` +
    '<a id="corner" href="#c" style="position:fixed;top:0;left:0;font:12px/14px sans-serif">פינה</a>';
  await page({}, { body: `<main>${centred}</main>${bar}` });
  await open();
  const fc4 = await ev(`(async () => { const covers = ${COVERS}; const sk = ${SK}; const panel = sk.querySelector(':scope > section');
    const a = document.getElementById('bar'); a.focus(); await new Promise((r) => setTimeout(r, 50));
    const shown = getComputedStyle(panel).display !== 'none';
    return { flip: sk.hasAttribute('data-flip'), fold: sk.getAttribute('data-fold'), cardShown: shown,
      covered: shown && covers(a.getBoundingClientRect(), panel.getBoundingClientRect()),
      launcherShown: getComputedStyle(sk.querySelector(':scope > button')).visibility === 'visible',
      stillOpen: sk.querySelector(':scope > button').getAttribute('aria-expanded') === 'true' }; })()`);
  check('focus-cover step 3 fallback: even the header covers it -> the card hides, launcher stays', fc4.fold === 'all' && !fc4.cardShown && fc4.launcherShown && fc4.stillOpen, JSON.stringify(fc4));
  const back2 = await ev(`(async () => { const sk = ${SK}; sk.querySelector(':scope > button').focus(); await new Promise((r) => setTimeout(r, 50));
    return { fold: sk.hasAttribute('data-fold'), shown: getComputedStyle(sk.querySelector(':scope > section')).display !== 'none' }; })()`);
  check('focus back to the widget brings the card back', !back2.fold && back2.shown, JSON.stringify(back2));
  const away = await ev(`(async () => { const sk = ${SK}; document.getElementById('corner').focus(); await new Promise((r) => setTimeout(r, 50)); return !sk.hasAttribute('data-fold') && !sk.hasAttribute('data-flip'); })()`);
  check('focus on a page element the card does not cover: the card stays whole', away);

  // 7. Inline mode: the panel docked in a sample-site stage (docs/redesign/directions/c-premium/v2-light.html).
  // The stage is transformed and clips, the worst case for anything fixed inside it.
  const STAGE = (h) => `<main><h1>כותרת</h1>${links}</main>
    <div id="stage" style="position:relative;height:560px;margin:20px;overflow:hidden;transform:translateZ(0);background:#eef">
      <div id="dock" style="position:absolute;inset-block-end:92px;inset-inline-end:20px;inline-size:380px;${h}"></div></div>`;
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    await size(w, h);
    await page({ 'data-inline': '#dock' }, { body: STAGE('block-size:420px') });
    const r = await ev(`(() => { const sk = ${SK}; const panel = sk.querySelector(':scope > section'); const p = panel.getBoundingClientRect();
      const d = document.getElementById('dock').getBoundingClientRect();
      return { launcher: !!sk.querySelector(':scope > button'), close: !!sk.querySelector('${SEL.close}'), inDock: p.left >= d.left - 0.5 && p.right <= d.right + 0.5 && p.top >= d.top - 0.5 && p.bottom <= d.bottom + 0.5,
        pos: getComputedStyle(panel).position, scrolls: panel.scrollHeight > panel.clientHeight + 1, h: Math.round(p.height), dockH: Math.round(d.height),
        inRoot: document.getElementById('shakuf-root').parentElement.id }; })()`);
    check(`inline ${w}x${h}: in the dock, static, no launcher, no close, scrolls inside a shorter container`,
      !r.launcher && !r.close && r.inDock && r.pos === 'static' && r.scrolls && r.h === r.dockH && r.inRoot === 'dock', JSON.stringify(r));
  }
  await size(1280, 720);
  await page({ 'data-inline': '#dock' }, { body: STAGE('') });
  const tall = await ev(`(() => { const panel = ${SK}.querySelector(':scope > section'); return { scrolls: panel.scrollHeight > panel.clientHeight + 1, h: Math.round(panel.getBoundingClientRect().height) }; })()`);
  check('inline, container with no height: the panel takes its natural height, no inner scroll', !tall.scrolls && tall.h > 400, JSON.stringify(tall));
  await page({ 'data-inline': '#dock' }, { body: STAGE('block-size:420px') });
  const focus = await ev(`(async () => { window.shakuf.open(); await new Promise((r) => setTimeout(r, 50)); return ${ROOT}.activeElement?.tagName; })()`);
  check('inline: shakuf.open() focuses the title', focus === 'H2', focus);
  const page1 = await ev(`(async () => { window.shakuf.setPrefs({ readingGuide: 1, contrast: 1 }); await new Promise((r) => setTimeout(r, 50));
    const ruler = document.getElementById('shakuf-ruler'); const band = ruler.shadowRoot.querySelector('.a11y-reading-guide');
    const hostPos = getComputedStyle(ruler).position;
    return { contrast: document.documentElement.getAttribute('data-shakuf-contrast'), rulerParent: ruler.parentElement.tagName, hostPos }; })()`);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 600, y: 300 }, s);
  await sleep(100);
  const band = await ev(`(() => { const b = document.getElementById('shakuf-ruler').shadowRoot.querySelector('.a11y-reading-guide'); const r = b.getBoundingClientRect(); return { hidden: b.hidden, w: Math.round(r.width), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
  check('inline: features apply page-wide; the ruler spans the viewport from its own fixed host, outside the transformed stage',
    page1.contrast === 'high' && page1.rulerParent === 'BODY' && page1.hostPos === 'fixed' && !band.hidden && band.w === 1280 && band.top < 300 && band.bottom > 300,
    JSON.stringify({ ...page1, band }));
  const hid = await ev(`(() => { window.shakuf.hide(); const p = ${SK}.querySelector(':scope > section'); const a = getComputedStyle(p).display; window.shakuf.show(); return [a, getComputedStyle(p).display]; })()`);
  check('inline: hide() / show() hide and show the panel', hid[0] === 'none' && hid[1] !== 'none', JSON.stringify(hid));
  await page({ 'data-inline': '#missing' });
  check('inline target missing: the normal launcher', await ev(`!!${SK}.querySelector(':scope > button')`));
} catch (e) {
  results.push(`ERROR ${e.stack || e}`);
} finally {
  try {
    await Promise.race([cdp?.send('Browser.close'), sleep(1500)]);
  } catch {
    /* already closing */
  }
  proc.kill();
  await sleep(500);
  try {
    fs.rmSync(tmp, { recursive: true, force: true });
  } catch {
    /* Chrome may still hold the profile for a moment */
  }
}
console.log(results.join('\n'));
const failing = results.filter((r) => !r.startsWith('PASS')).length;
console.log(`${failing} not passing of ${results.length}`);
process.exitCode = failing ? 1 : 0;
