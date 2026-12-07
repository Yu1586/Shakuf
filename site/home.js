/* שקוף homepage: the hero demo.
 *
 * A looping, scripted demo of the real widget on an everyday sample site
 * (decision log, 2026-12-07). Loaded after app.js and before shakuf.js (all
 * defer). Without JavaScript the sample site stays in the page as a still
 * picture.
 *
 * How it stays honest and harmless:
 * - The sample moves into a same-origin iframe with no src, so the page's CSP
 *   carries over and no extra document is fetched. The real /shakuf.js loads in
 *   it, so the launcher and panel are the real 0.5 ones, never a drawing
 *   (audit SD-04), and the sample reacts to them exactly as a real site would.
 * - The frame's localStorage and sessionStorage are blocked before the widget
 *   loads, so the demo can never write the visitor's own settings. If blocking
 *   fails, the demo is not built and the still picture stays.
 * - The frame is aria-hidden and inert: nothing in it takes focus. The text
 *   alternative and the stop button are outside it.
 *
 * Motion (H10, WCAG 2.2.2 and 2.3.3). The demo plays only when all of these
 * allow it, and otherwise holds still on its current frame:
 * - the visitor's choice on the demo's own button (data-demo-toggle);
 * - the OS reduced-motion setting: no autoplay, a still frame that shows the
 *   result (panel open, larger text, high contrast), and the button can start it;
 * - the widget's own stop-motion, html[data-shakuf-motion="off"], which stops it
 *   when switched on;
 * - the demo being on screen, and the tab being visible.
 * Nothing fades: every change in the frame is an instant swap made by the real
 * widget, so contrast never dips mid-transition. Only the pointer moves.
 */
(function () {
  'use strict';

  var demo = document.getElementById('demo');
  var box = document.getElementById('demo-frame');
  var site = document.getElementById('demo-site');
  var btn = document.querySelector('[data-demo-toggle]');
  var sheet = document.querySelector('link[rel="stylesheet"][href^="/style.css"]');
  if (!demo || !box || !site || !btn || !sheet || !Element.prototype.animate || !window.IntersectionObserver) return;

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var label = btn.querySelector('.dl');

  // ---- The frame -------------------------------------------------------------
  var frame = document.createElement('iframe');
  frame.className = 'demo-iframe';
  frame.title = 'הדגמה';
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('tabindex', '-1');
  frame.setAttribute('inert', '');
  box.appendChild(frame);
  var win = frame.contentWindow;
  var doc = frame.contentDocument;
  if (!win || !doc) { frame.remove(); return; }

  // No storage inside the frame: the widget then keeps its state for this page only.
  ['localStorage', 'sessionStorage'].forEach(function (name) {
    try { Object.defineProperty(win, name, { configurable: true, get: function () { throw new Error('demo'); } }); } catch (e) { /* checked below */ }
  });
  var sealed = true;
  ['localStorage', 'sessionStorage'].forEach(function (name) { try { if (win[name]) sealed = false; } catch (e) { /* blocked, as wanted */ } });
  if (!sealed) { frame.remove(); return; }

  doc.documentElement.lang = 'he';
  doc.documentElement.dir = 'rtl';
  doc.documentElement.className = 'demo-doc';
  // inert on the iframe element alone does not stop Tab from entering the frame's document, so the document is inert
  // too. It is lifted only for the instant of a scripted click (inert blocks those as well), and focus and
  // scrollIntoView are switched off in the frame, so the widget there can never pull focus or scroll this page.
  doc.documentElement.setAttribute('inert', '');
  try {
    win.HTMLElement.prototype.focus = function () {};
    win.Element.prototype.scrollIntoView = function () {};
  } catch (e) { frame.remove(); return; }
  function press(el) {
    doc.documentElement.removeAttribute('inert');
    void el.getBoundingClientRect(); // inertness is part of style: let it update before the click
    try { el.click(); } finally { doc.documentElement.setAttribute('inert', ''); }
  }
  var link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = sheet.href;
  doc.head.appendChild(link);
  site.removeAttribute('aria-hidden');
  doc.body.appendChild(doc.adoptNode(site));

  var ptr = doc.createElement('div');
  ptr.className = 'demo-ptr';
  ptr.innerHTML = '<svg viewBox="0 0 26 30"><path d="M3 2 L3 24 L9 18.5 L13 28 L17 26.3 L13 17 L21 17 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  ptr.hidden = true;

  var api = null;
  doc.addEventListener('shakuf:ready', function (e) {
    var detail = e.detail;
    doc.body.appendChild(ptr);
    btn.hidden = false;
    // shakuf:ready fires inside the widget's startup; wait until its launcher is laid out before driving it.
    var tries = 0;
    (function ready() { if (launcher() || ++tries > 50) { api = detail; update(); } else setTimeout(ready, 100); })();
  });
  var script = doc.createElement('script');
  script.src = '/shakuf.js';
  script.setAttribute('data-accent', '#007C80');
  // Left, so the open panel covers the sample's side card and the heading stays in view as it grows.
  script.setAttribute('data-position', 'bottom-left');
  script.setAttribute('data-statement-url', '/accessibility/');
  doc.body.appendChild(script);

  // ---- Finding the real controls (by role, label and text, never by class) --------
  function shadow() { var h = doc.getElementById('shakuf-root'); return h && h.shadowRoot; }
  function all(sel) { var s = shadow(); return s ? Array.prototype.slice.call(s.querySelectorAll(sel)) : []; }
  function shown(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function byLabel(text) { return all('button').filter(function (b) { return shown(b) && b.getAttribute('aria-label') === text; })[0] || null; }
  function byText(text) { return all('button').filter(function (b) { return shown(b) && b.textContent.trim() === text; })[0] || null; }
  function launcher() { return all('button').filter(function (b) { return shown(b) && /נגישות/.test(b.getAttribute('aria-label') || '') && !b.closest('section'); })[0] || null; }
  function tab(name) { return all('[role="tab"]').filter(function (b) { return b.textContent.trim() === name; })[0] || null; }
  function plus() { return byLabel('הגדלה — גודל טקסט'); }
  function contrast() { return byLabel('ניגודיות גבוהה'); }
  function links() { return byLabel('הדגשת קישורים'); }
  function reset() { return byText('איפוס כל ההגדרות'); }
  function close() { return byText('סגירה') || byLabel('סגירה'); }

  // Bring a control into its panel's own scroll area, without scrolling anything outside the frame.
  function reveal(el) {
    for (var p = el.parentElement; p; p = p.parentElement) {
      var cs = win.getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight) {
        var pr = p.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.top < pr.top + 8) p.scrollTop -= pr.top + 8 - r.top;
        else if (r.bottom > pr.bottom - 8) p.scrollTop += r.bottom - (pr.bottom - 8);
        return;
      }
    }
  }

  // ---- A clock that only runs while the demo plays ------------------------------
  var playing = false;
  var epoch = 0;
  var current = null; // the pointer animation in flight
  var STOP = {};

  function wait(ms, ep) {
    return new Promise(function (resolve, reject) {
      var left = ms, last = performance.now();
      (function tick() {
        if (ep !== epoch) return reject(STOP);
        var now = performance.now();
        if (playing) left -= now - last;
        last = now;
        if (left <= 0) return resolve();
        setTimeout(tick, 40);
      })();
    });
  }

  var at = { x: 0, y: 0 };
  function place(p) { return 'translate(' + Math.round(p.x) + 'px, ' + Math.round(p.y) + 'px)'; }
  function move(to, ms, ep) {
    if (ep !== epoch) return Promise.reject(STOP);
    var from = at;
    at = to;
    var a = ptr.animate([{ transform: place(from) }, { transform: place(to) }], { duration: ms, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)', fill: 'both' });
    ptr.getAnimations().forEach(function (o) { if (o !== a) o.cancel(); });
    current = a;
    if (!playing) a.pause();
    return a.finished.then(function () { if (current === a) current = null; if (ep !== epoch) throw STOP; }, function () { throw STOP; });
  }
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function go(el, ms, ep) { if (!el) return Promise.resolve(false); reveal(el); return move(centre(el), ms, ep).then(function () { return true; }); }
  function click(el, ep) {
    if (!el || ep !== epoch) return Promise.resolve();
    var svg = ptr.firstChild;
    svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.82)' }, { transform: 'scale(1)' }], { duration: 220 });
    var ring = doc.createElement('span');
    ring.className = 'demo-ripple';
    doc.body.appendChild(ring);
    ring.animate([{ transform: place(at) + ' scale(0.3)', opacity: 0.7 }, { transform: place(at) + ' scale(1.5)', opacity: 0 }], { duration: 480, easing: 'ease-out' })
      .finished.then(function () { ring.remove(); }, function () { ring.remove(); });
    press(el);
    return wait(120, ep);
  }
  function rest() { return { x: win.innerWidth * 0.35, y: win.innerHeight * 0.55 }; }

  // Back to the plain sample site with the panel closed.
  function clean() {
    if (!api) return;
    api.reset();
    var c = close();
    if (c) press(c);
  }

  // The still frame: what the demo leads to, with no pointer.
  var stillShown = false;
  function still() {
    if (!api || stillShown) return;
    stillShown = true;
    clean();
    var l = launcher(); if (l) press(l);
    var p = plus(); if (p) { press(p); p = plus(); if (p) press(p); }
    var t = tab('צבע'); if (t) press(t);
    var h = contrast(); if (h) press(h);
    ptr.hidden = true;
  }

  // ---- The loop: about 19 s, then a short rest ----------------------------------
  function loop(ep) {
    clean();
    ptr.hidden = false;
    at = rest();
    ptr.getAnimations().forEach(function (o) { o.cancel(); });
    ptr.style.setProperty('transform', place(at));
    return wait(900, ep)
      .then(function () { return go(launcher(), 1100, ep); })
      .then(function () { return click(launcher(), ep); })
      .then(function () { return wait(900, ep); })
      .then(function () { return go(plus(), 1000, ep); })
      .then(function () { return click(plus(), ep); })
      .then(function () { return wait(650, ep); })
      // The first press adds a layer chip, which can push the button down: aim again before the second press.
      .then(function () { return go(plus(), 300, ep); })
      .then(function () { return click(plus(), ep); })
      .then(function () { return wait(1300, ep); })
      .then(function () { return go(tab('צבע'), 800, ep); })
      .then(function () { return click(tab('צבע'), ep); })
      .then(function () { return wait(600, ep); })
      .then(function () { return go(contrast(), 700, ep); })
      .then(function () { return click(contrast(), ep); })
      .then(function () { return wait(1500, ep); })
      .then(function () { return go(links(), 800, ep); })
      .then(function (ok) { return ok ? click(links(), ep).then(function () { return wait(1300, ep); }) : null; })
      .then(function () { return go(reset(), 900, ep); })
      .then(function () { return click(reset(), ep); })
      .then(function () { return wait(1300, ep); })
      .then(function () { return go(close(), 800, ep); })
      .then(function () { return click(close(), ep); })
      .then(function () { return wait(800, ep); })
      .then(function () { return move(rest(), 1000, ep); })
      .then(function () { return wait(2600, ep); })
      .then(function () { return loop(ep); });
  }

  // ---- Who decides it plays -------------------------------------------------------
  var choice = null; // null until the visitor presses the button: then 'play' or 'stop'
  var onScreen = false;
  var started = false;

  function wanted() {
    if (choice) return choice === 'play';
    return !reduce.matches && root.getAttribute('data-shakuf-motion') !== 'off';
  }
  function update() {
    if (!api) return;
    var want = wanted();
    var run = want && onScreen && !document.hidden;
    demo.setAttribute('data-state', want ? 'playing' : (started ? 'paused' : 'still'));
    label.textContent = want ? 'עצירת ההדגמה' : 'הפעלת ההדגמה';
    if (run && !started) {
      started = true;
      epoch++;
      var ep = epoch;
      playing = true;
      loop(ep).catch(function (e) { if (e !== STOP) throw e; });
      return;
    }
    if (!started && !want) { still(); return; }
    playing = run;
    if (current) { if (run) current.play(); else current.pause(); }
  }

  btn.addEventListener('click', function () {
    choice = wanted() ? 'stop' : 'play';
    update();
  });
  // The widget's stop-motion switching on overrides an earlier "play".
  new MutationObserver(function () {
    if (root.getAttribute('data-shakuf-motion') === 'off') choice = null;
    update();
  }).observe(root, { attributes: true, attributeFilter: ['data-shakuf-motion'] });
  if (reduce.addEventListener) reduce.addEventListener('change', function () { choice = null; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(function (entries) { onScreen = entries[entries.length - 1].isIntersecting; update(); }).observe(demo);
})();
