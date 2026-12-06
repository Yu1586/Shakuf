// Shakuf redesign screenshot capture.
//
// Zero dependencies: Node >= 22 (global WebSocket + fetch) and an installed Chrome.
// Serves site/ with a tiny static server, launches headless Chrome with a temp
// profile, drives it over the DevTools protocol, writes JPEGs + manifest.json.
//
// Usage (from the repo root):
//   node docs/redesign/baseline/capture.mjs --out docs/redesign/after
// Options:
//   --out <dir>      output folder (default docs/redesign/after). Gets site/ and widget/ subfolders.
//   --repo <dir>     repo root (default: walk up from this file until site/shakuf.js is found)
//   --chrome <exe>   Chrome path (default C:\Program Files\Google\Chrome\Application\chrome.exe, or $CHROME)
//   --quality <n>    JPEG quality (default 75, as used for the baseline)
//   --only <regex>   only take shots whose output filename matches
//
// Every shot is a fresh navigation with localStorage cleared first, so state never leaks.
// All site/widget shots run with prefers-reduced-motion: reduce for stability, except
// the hero loop frames, the motion-pause shots and the stopMotion feature shot.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------- args
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
    return acc;
  }, []),
);
function findRepo(start) {
  let d = start;
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(d, 'site', 'shakuf.js'))) return d;
    d = path.dirname(d);
  }
  return process.cwd();
}
const REPO = path.resolve(args.repo || findRepo(path.dirname(fileURLToPath(import.meta.url))));
const SITE = path.join(REPO, 'site');
const OUT = path.resolve(REPO, args.out || 'docs/redesign/after');
const CHROME = args.chrome || process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const QUALITY = Number(args.quality || 75);
const ONLY = args.only ? new RegExp(args.only) : null;
const MAX_H = 16000;

// ---------------------------------------------------------------- static server
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.map': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};
function resolveFile(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath.split('?')[0].split('#')[0]); } catch { return null; }
  const abs = path.normalize(path.join(SITE, p));
  if (!abs.startsWith(SITE)) return null;
  if (fs.existsSync(abs)) {
    const st = fs.statSync(abs);
    if (st.isFile()) return abs;
    if (st.isDirectory() && fs.existsSync(path.join(abs, 'index.html'))) return path.join(abs, 'index.html');
  }
  return null;
}
function startServer() {
  const server = http.createServer((req, res) => {
    const file = resolveFile(req.url);
    const target = file || path.join(SITE, '404.html');
    res.writeHead(file ? 200 : 404, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

// ---------------------------------------------------------------- CDP client
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(`${msg.error.message} ${msg.error.data || ''}`)) : resolve(msg.result);
      } else if (msg.method) {
        for (const l of this.listeners) l(msg);
      }
    });
  }
  static connect(url) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.addEventListener('open', () => resolve(new CDP(ws)));
      ws.addEventListener('error', reject);
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  once(method, timeout = 15000) {
    return new Promise((resolve) => {
      const t = setTimeout(() => { this.listeners = this.listeners.filter((x) => x !== l); resolve(null); }, timeout);
      const l = (msg) => {
        if (msg.method === method) {
          clearTimeout(t); this.listeners = this.listeners.filter((x) => x !== l); resolve(msg.params);
        }
      };
      this.listeners.push(l);
    });
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shakuf-cdp-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--mute-audio', '--force-color-profile=srgb',
    '--font-render-hinting=none', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/version`); if (r.ok) break; } catch {}
    await sleep(250);
  }
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = await CDP.connect(target.webSocketDebuggerUrl);
  return { proc, profile, cdp, version };
}

// ---------------------------------------------------------------- shot machinery
let cdp, ORIGIN, DESKTOP_UA;
const MOBILE_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const manifest = [];
const failures = [];

async function evaluate(expression, awaitPromise = false) {
  const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`eval failed: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
}

async function setViewport(width, mobile, height = 900) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 });
  await cdp.send('Emulation.setUserAgentOverride', { userAgent: mobile ? MOBILE_UA : DESKTOP_UA });
}

async function setMedia({ reducedMotion = true, scheme = 'light', forcedColors = false } = {}) {
  await cdp.send('Emulation.setEmulatedMedia', {
    media: '',
    features: [
      { name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' },
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'forced-colors', value: forcedColors ? 'active' : 'none' },
    ],
  });
}

async function key(k, code, vk, modifiers = 0) {
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
}
const tab = () => key('Tab', 'Tab', 9);

/**
 * A real mouse click on the element an expression returns. Scripted .click() makes
 * Chrome treat the focus() that follows as :focus-visible, painting rings a mouse
 * user never sees, so every UI click here goes through Input.dispatchMouseEvent.
 */
async function clickEl(expr) {
  const pt = await evaluate(`(() => { const e = (${expr}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width) return null; return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  if (!pt) return `element not clickable: ${expr}`;
  const [x, y] = pt;
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  // Park the pointer in a neutral corner so hover styles do not linger in the shot.
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 899 });
  return '';
}

async function load(urlPath, { width, mobile = width < 600, media = {} }) {
  await cdp.send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'local_storage' });
  await setViewport(width, mobile);
  await setMedia(media);
  const loaded = cdp.once('Page.loadEventFired');
  await cdp.send('Page.navigate', { url: ORIGIN + urlPath });
  await loaded;
  await evaluate('document.fonts.ready.then(() => true)', true);
  await evaluate(`new Promise((r) => { const t0 = Date.now(); (function poll() {
    if (window.shakuf || !document.querySelector('script[src*="shakuf.js"]') || Date.now() - t0 > 5000) return r(!!window.shakuf);
    setTimeout(poll, 50); })(); })`, true);
  await sleep(800);
}

async function capture(rel, { full, clipHeight } = {}) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const params = { format: 'jpeg', quality: QUALITY };
  if (full) {
    const { w, h } = await evaluate(`({ w: document.documentElement.clientWidth, h: Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0) })`);
    const metrics = await cdp.send('Page.getLayoutMetrics');
    const width = Math.round(metrics.cssLayoutViewport?.clientWidth || w);
    // A page that fits the viewport is taken as a plain viewport shot: Chrome 158's
    // captureBeyondViewport+clip shifts RTL pages of exactly viewport height sideways.
    if (h > metrics.cssLayoutViewport.clientHeight) {
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: 0, width, height: Math.min(h, MAX_H), scale: 1 };
    }
  } else if (clipHeight) {
    const metrics = await cdp.send('Page.getLayoutMetrics');
    params.clip = { x: 0, y: metrics.cssVisualViewport.pageY, width: metrics.cssVisualViewport.clientWidth, height: clipHeight, scale: 1 };
  }
  const { data } = await cdp.send('Page.captureScreenshot', params);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  return file;
}

/**
 * One shot: fresh load, optional setup, settle, capture, manifest row.
 * spec: { file, path, page, width, state, mobile?, media?, setup?(), full?, clipHeight? }
 */
async function shot(spec) {
  const rel = spec.file;
  if (ONLY && !ONLY.test(rel)) return;
  const t0 = Date.now();
  try {
    await load(spec.path, { width: spec.width, mobile: spec.mobile, media: spec.media });
    if (spec.setup) { const note = await spec.setup(); if (note) spec.autoNote = note; await sleep(500); }
    await capture(rel, { full: spec.full, clipHeight: spec.clipHeight });
    manifest.push({ file: rel.replace(/\\/g, '/'), page: spec.page, width: spec.width, state: spec.state, full: !!spec.full, note: spec.autoNote || '' });
    console.log(`ok   ${rel} (${Date.now() - t0}ms)`);
  } catch (e) {
    failures.push({ file: rel, error: String(e.message || e) });
    console.log(`FAIL ${rel}: ${e.message || e}`);
  }
  // Reset per-shot emulation that a setup may have changed.
  await cdp.send('Emulation.setEmulatedMedia', { media: '', features: [] }).catch(() => {});
}

// ---------------------------------------------------------------- page helpers (run in page)
const SR = `document.getElementById('shakuf-root').shadowRoot`;
const js = {
  openDetails: `(() => { const d = document.querySelectorAll('details'); d.forEach((x) => x.open = true); return d.length; })()`,
  freezeAt: (ms) => `(() => { const a = document.getAnimations(); a.forEach((x) => { const t = x.effect && x.effect.getComputedTiming(); if (t && t.iterations === Infinity) { x.pause(); x.currentTime = ${ms}; } else { try { x.finish(); } catch { x.pause(); } } }); return a.length; })()`,
  scrollToNav: (i) => `(() => {
    const sr = ${SR};
    const btn = sr.querySelectorAll('.nav-btn')[${i}]; if (!btn) return 'no nav-btn ${i}';
    const body = sr.querySelector('.body'), panel = sr.querySelector('.panel'), chips = sr.querySelector('.chips');
    const scroller = body.scrollHeight > body.clientHeight ? body : panel;
    scroller.scrollTop += btn.getBoundingClientRect().top - scroller.getBoundingClientRect().top - chips.offsetHeight - 8;
    return '';
  })()`,
  setPrefs: (prefs) => `(() => { window.shakuf.setPrefs(${JSON.stringify(prefs)}); return JSON.stringify(window.shakuf.getPrefs()); })()`,
  hasInfoMissing: `(() => ${SR}.querySelector('.info-missing') ? '' : 'statement-url is configured on this page, so the .info-missing block does not render; this shows the statement link instead')()`,
};

// ---------------------------------------------------------------- shot list
const UI = {
  menu: `document.querySelector('button.nav-toggle')`,
  pause: `document.getElementById('motion-toggle')`,
  launcher: `${SR}.querySelector('.launcher')`,
  chip: (i) => `${SR}.querySelectorAll('.chip')[${i}]`,
  navBtn: (i) => `${SR}.querySelectorAll('.nav-btn')[${i}]`,
};
const openPanel = async () => { const n = await clickEl(UI.launcher); await sleep(400); return n; };
const checkPaused = `document.getElementById('motion-pause')?.checked ? '' : 'pause control not checked after click'`;

const PAGES = [
  ['home', '/'], ['setup', '/setup/'], ['changelog', '/changelog/'], ['disclaimer', '/disclaimer/'],
  ['terms', '/terms/'], ['accessibility', '/accessibility/'], ['en', '/en/'], ['404', '/some-missing-page'],
];
const WIDTHS = [375, 768, 1280, 1920];
const CHIP_NAMES = ['text', 'color', 'motion', 'nav', 'info'];
const NAV_NAMES = ['headings', 'landmarks', 'links'];

const FEATURES = [
  ...[1, 2, 3, 4].map((l) => ['textSize', l, `text-size-${l}`]),
  ...[1, 2].map((l) => ['lineHeight', l, `line-height-${l}`]),
  ...[1, 2].map((l) => ['letterSpacing', l, `letter-spacing-${l}`]),
  ...[1, 2].map((l) => ['wordSpacing', l, `word-spacing-${l}`]),
  ['readableFont', 1, 'readable-font'],
  ['textAlign', 1, 'no-justify'],
  ['contrast', 1, 'contrast-high'],
  ['contrast', 2, 'contrast-invert'],
  ['contrast', 3, 'contrast-mono-greyscale'],
  ...[1, 2].map((l) => ['saturation', l, `saturation-${l === 1 ? 'low' : 'high'}`]),
  ['highlightLinks', 1, 'highlight-links'],
  ['hideImages', 1, 'hide-images'],
  ['stopMotion', 1, 'stop-motion'],
  ['focusOutline', 1, 'focus-highlight'],
  ['bigCursor', 1, 'big-cursor'],
  ['readingGuide', 1, 'reading-guide'],
];

async function run() {
  const ev = (expr) => () => evaluate(expr);

  // 1. Every page x width, light, reduced motion, full page.
  for (const [page, p] of PAGES) for (const w of WIDTHS)
    await shot({ file: `site/${page}__${w}__light.jpg`, path: p, page, width: w, state: 'light, reduced motion', full: true });

  // 2. Dark scheme at 1280.
  for (const [page, p] of PAGES)
    await shot({ file: `site/${page}__1280__dark.jpg`, path: p, page, width: 1280, state: 'prefers-color-scheme: dark, reduced motion', full: true, media: { scheme: 'dark' } });

  // 3. Phone menu open at 375 (viewport).
  for (const [page, p] of PAGES)
    await shot({ file: `site/${page}__375__menu-open.jpg`, path: p, page, width: 375, state: 'phone menu open', setup: () => clickEl(UI.menu) });

  // 4. All <details> open (only pages that have any).
  for (const [page, p] of [['home', '/'], ['setup', '/setup/']]) for (const w of [375, 1280])
    await shot({ file: `site/${page}__${w}__details-open.jpg`, path: p, page, width: w, state: 'all <details> open', full: true, setup: async () => { await evaluate(js.openDetails); } });

  // 5. Keyboard focus after Tab x1..4, viewport.
  for (const [page, p] of PAGES) for (const w of [375, 1280]) for (const n of [1, 2, 3, 4])
    await shot({
      file: `site/${page}__${w}__focus-tab${n}.jpg`, path: p, page, width: w, state: `keyboard focus after Tab x${n}`,
      setup: async () => {
        await cdp.send('Page.bringToFront'); await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
        for (let i = 0; i < n; i++) { await tab(); await sleep(60); }
        return evaluate(`(() => { const a = document.activeElement; if (!a || a === document.body) return 'nothing focused'; const r = a.getBoundingClientRect(); const id = (a.id ? '#' + a.id : '') + (a.className && typeof a.className === 'string' ? '.' + a.className.trim().split(/\\s+/).join('.') : ''); const vis = r.bottom > 0 && r.top < innerHeight ? '' : ' (focused element outside the viewport)'; return 'focused: ' + a.tagName.toLowerCase() + id + ' "' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40) + '"' + vis; })()`);
      },
    });

  // 6. Hero loop frames at 1440, motion ON, frozen via the Web Animations API.
  for (const s of [0, 4, 8, 12])
    await shot({ file: `site/home__1440__hero-motion-${s}s.jpg`, path: '/', page: 'home', width: 1440, state: `motion on, hero loop frozen at ${s}s`, media: { reducedMotion: false }, setup: async () => { await sleep(1200); await evaluate(js.freezeAt(s * 1000)); } });

  // 7. Motion pause control toggled (motion on; the control is hidden under reduced motion and off the homepage).
  await shot({ file: 'site/home__1280__motion-paused.jpg', path: '/', page: 'home', width: 1280, state: 'motion on, page pause control checked', media: { reducedMotion: false }, setup: async () => { await sleep(1200); await clickEl(UI.pause); await sleep(200); return evaluate(checkPaused); } });
  await shot({ file: 'site/home__375__motion-paused.jpg', path: '/', page: 'home', width: 375, state: 'motion on, phone menu open, pause control checked', media: { reducedMotion: false }, setup: async () => { await sleep(1200); await clickEl(UI.menu); await sleep(300); await clickEl(UI.pause); await sleep(200); return evaluate(checkPaused); } });

  // 8. Widget states on / and /en/ at 1280 and 375 (viewport).
  for (const [page, p] of [['home', '/'], ['en', '/en/']]) for (const w of [1280, 375]) {
    const base = { path: p, page, width: w };
    await shot({ ...base, file: `widget/${page}__${w}__launcher-closed.jpg`, state: 'widget launcher, panel closed' });
    await shot({ ...base, file: `widget/${page}__${w}__panel-open.jpg`, state: 'panel open, top', setup: openPanel });
    for (const [i, name] of CHIP_NAMES.entries())
      await shot({ ...base, file: `widget/${page}__${w}__panel-section-${name}.jpg`, state: `panel scrolled via chip to "${name}"`,
        setup: async () => { await openPanel(); const n = await clickEl(UI.chip(i)); if (n) return n; if (name === 'info') return evaluate(js.hasInfoMissing); } });
    for (const [i, name] of NAV_NAMES.entries())
      await shot({ ...base, file: `widget/${page}__${w}__panel-nav-${name}.jpg`, state: `panel nav list "${name}" expanded`,
        setup: async () => { await openPanel(); await clickEl(UI.chip(3)); await sleep(200); const n = await clickEl(UI.navBtn(i)); if (n) return n; await sleep(200); return evaluate(js.scrollToNav(i)); } });
  }

  // 9. Forced colours with the panel open.
  for (const w of [1280, 375])
    await shot({ file: `widget/home__${w}__forced-colors-panel-open.jpg`, path: '/', page: 'home', width: w, state: 'forced-colors: active, panel open', media: { forcedColors: true }, setup: openPanel });

  // 10. Every feature, one at a time, panel closed, host page at 1280.
  for (const [id, level, name] of FEATURES) {
    const viewportOnly = ['focusOutline', 'bigCursor', 'readingGuide'].includes(id);
    await shot({
      file: `widget/feature__${name}__1280.jpg`, path: '/', page: 'home', width: 1280, full: !viewportOnly,
      state: `feature ${id}=${level}, panel closed${viewportOnly ? ' (viewport)' : ''}${id === 'stopMotion' ? ', motion on' : ''}`,
      media: { reducedMotion: id !== 'stopMotion' },
      setup: async () => {
        const got = await evaluate(js.setPrefs({ [id]: level }));
        const notes = [];
        if (JSON.parse(got)[id] !== level) notes.push(`setPrefs did not stick: ${got}`);
        if (id === 'focusOutline') { await cdp.send('Page.bringToFront'); await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }); for (let i = 0; i < 3; i++) { await tab(); await sleep(60); } }
        if (id === 'readingGuide') { for (const y of [300, 420, 450]) { await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 640, y }); await sleep(80); } }
        if (id === 'bigCursor') notes.push('the cursor is not rendered in screenshots; effect not visible');
        return notes.join('; ');
      },
    });
  }
}

// ---------------------------------------------------------------- main
const server = await startServer();
ORIGIN = `http://127.0.0.1:${server.address().port}`;
let chrome;
try {
  chrome = await launchChrome();
  cdp = chrome.cdp;
  DESKTOP_UA = chrome.version['User-Agent'].replace('HeadlessChrome', 'Chrome');
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  fs.mkdirSync(OUT, { recursive: true });
  console.log(`repo ${REPO}\nout  ${OUT}\nsite ${ORIGIN}\n${chrome.version.Browser}`);
  await run();
} finally {
  try { await cdp?.send('Browser.close'); } catch {}
  chrome?.proc.kill();
  server.close();
  await sleep(500);
  try { fs.rmSync(chrome?.profile, { recursive: true, force: true }); } catch {}
}
// With --only, merge into an existing manifest instead of replacing it.
const MF = path.join(OUT, 'manifest.json');
let shots = manifest;
if (ONLY && fs.existsSync(MF)) {
  const old = JSON.parse(fs.readFileSync(MF, 'utf8')).shots || [];
  const fresh = new Map(manifest.map((m) => [m.file, m]));
  shots = old.map((m) => fresh.get(m.file) || m);
  for (const m of manifest) if (!old.some((o) => o.file === m.file)) shots.push(m);
}
fs.writeFileSync(MF, JSON.stringify({ taken: new Date().toISOString(), quality: QUALITY, shots, failures }, null, 2));
console.log(`\n${manifest.length} shots, ${failures.length} failures`);
for (const f of failures) console.log(`  ${f.file}: ${f.error}`);
