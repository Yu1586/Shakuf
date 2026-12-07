/* שקוף homepage: the lens over the sample site, and the docked demo panel.
 *
 * Loaded after app.js and before shakuf.js (all defer, so in that order).
 * Without JavaScript the stage still shows the sample site, the lens at its
 * resting place is simply absent, and the demo panel says it needs the widget.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var stage = document.getElementById('stage');
  var sample = document.getElementById('sample');
  var lens = document.getElementById('lens');

  // ---- The lens ---------------------------------------------------------
  //
  // A copy of the sample site, magnified 1.6x around the lens centre, in a
  // high-contrast visitor's colours. It is aria-hidden and inert. It rests
  // over the sample heading and follows the pointer, except when motion is
  // stopped by any of the three paths (H10): the OS setting, the page pause
  // (html[data-motion=paused]) or the widget's stop-motion
  // (html[data-shakuf-motion=off]). Then it goes back to rest and stays there.
  if (stage && sample && lens) {
    var copy = sample.cloneNode(true);
    copy.removeAttribute('id');
    lens.appendChild(copy);
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var narrow = window.matchMedia ? window.matchMedia('(max-width: 760px)') : { matches: false };
    var still = function () {
      return reduce.matches || root.getAttribute('data-motion') === 'paused' || root.getAttribute('data-shakuf-motion') === 'off';
    };
    var place = function (cx, cy) {
      var r = lens.offsetWidth / 2, s = stage.style;
      s.setProperty('--lx', (cx - r) + 'px'); s.setProperty('--ly', (cy - r) + 'px');
      s.setProperty('--cx', cx + 'px'); s.setProperty('--cy', cy + 'px');
      s.setProperty('--sw', sample.offsetWidth + 'px');
    };
    var rest = function () {
      var h = sample.querySelector('.h4');
      if (!h) return;
      var sr = sample.getBoundingClientRect(), stg = stage.getBoundingClientRect(), hr = h.getBoundingClientRect();
      var top = sr.top - stg.top;
      if (narrow.matches) place(sr.width * 0.55, hr.bottom - sr.top + top + 34);
      else place(hr.right - stg.left - 230, hr.bottom - stg.top + 30);
    };
    rest();
    window.addEventListener('resize', rest);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rest);
    stage.addEventListener('pointermove', function (e) {
      if (still() || narrow.matches || (e.target.closest && e.target.closest('.dock'))) return;
      var stg = stage.getBoundingClientRect();
      place(e.clientX - stg.left, e.clientY - stg.top);
    });
    stage.addEventListener('pointerleave', rest);
    // Any stop path switching on sends the lens home at once.
    new MutationObserver(function () { if (still()) rest(); })
      .observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-shakuf-motion', 'data-shakuf-line', 'data-shakuf-letter', 'data-shakuf-word', 'data-shakuf-font'] });
    if (reduce.addEventListener) reduce.addEventListener('change', rest);
  }

  // ---- Demo panel (WIDGET-INTEGRATION) -------------------------------------
  //
  // The docked panel's controls drive the real widget loaded on this page,
  // through its public API: getPrefs() and setPrefs() with the widget's own
  // feature ids and levels (packages/core/src/features). So a choice here
  // changes the whole page, the sample site included, and is saved and reset
  // exactly as a choice in the widget's own panel is. The panel re-reads the
  // widget's state whenever the widget changes an html[data-shakuf-*]
  // attribute or the text size, so the two panels never disagree.
  // Replace this block when the rebuilt widget can render its own panel here.
  var dp = document.getElementById('dp');
  if (!dp) return;
  var LEVELS = { textSize: ['רגיל', 'מוגדל', 'גדול', 'גדול מאוד', 'הגדול ביותר'], lineHeight: ['רגיל', 'מוגדל', 'רחב'] };
  var NAMES = { textSize: 'גודל טקסט', lineHeight: 'מרווח שורות', readableFont: 'גופן קריא', contrast: 'ניגודיות', highlightLinks: 'הדגשת קישורים', stopMotion: 'עצירת אנימציות', focusOutline: 'הדגשת מיקוד מקלדת' };
  var CONTRAST = ['רגיל', 'ניגודיות גבוהה', 'צבעים הפוכים', 'גווני אפור'];
  var ORDER = ['textSize', 'lineHeight', 'readableFont', 'contrast', 'highlightLinks', 'stopMotion', 'focusOutline'];
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  var api = null;
  var off = document.getElementById('dp-off');
  var chips = document.getElementById('dp-chips');
  var empty = document.getElementById('dp-empty');
  var count = document.getElementById('dp-n');
  var reset = document.getElementById('dp-reset');
  var say = window.shakufSite ? window.shakufSite.say : function () {};

  function prefs() { return api ? api.getPrefs() : {}; }
  function valueName(id, v) {
    if (LEVELS[id]) return LEVELS[id][v];
    if (id === 'contrast') return CONTRAST[v];
    return v ? 'פועל' : 'כבוי';
  }
  function setPref(id, v) {
    if (!api) return;
    var p = prefs();
    p[id] = v;
    api.setPrefs(p);
    sync();
    var msg = NAMES[id] + ': ' + valueName(id, v);
    if (LEVELS[id]) msg += ', ' + v + ' מתוך ' + (LEVELS[id].length - 1);
    say(msg);
  }

  function sync() {
    var p = prefs();
    dp.querySelectorAll('.dp-step').forEach(function (g) {
      var id = g.getAttribute('data-id'), max = +g.getAttribute('data-max'), v = p[id] || 0;
      g.querySelector('.dp-v').textContent = LEVELS[id][v] + ' · ' + v + ' מתוך ' + max;
      g.querySelectorAll('.dp-meter i').forEach(function (i, n) { i.className = n < v ? 'on' : ''; });
      var b = g.querySelectorAll('.dp-btn');
      b[0].setAttribute('aria-disabled', String(v <= 0));
      b[1].setAttribute('aria-disabled', String(v >= max));
    });
    dp.querySelectorAll('.dp-tog').forEach(function (t) {
      var on = !!p[t.getAttribute('data-id')];
      t.setAttribute('aria-pressed', String(on));
      t.querySelector('.dp-st').textContent = on ? 'פועל' : 'כבוי';
    });
    dp.querySelectorAll('.dp-choice').forEach(function (g) {
      var v = p[g.getAttribute('data-id')] || 0;
      g.querySelectorAll('.dp-opt').forEach(function (o) { o.setAttribute('aria-pressed', String(+o.getAttribute('data-level') === v)); });
    });
    // your layer: one chip per change, in feature order, each removes only its own setting
    var on = ORDER.filter(function (id) { return p[id]; });
    chips.innerHTML = '';
    on.forEach(function (id) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dp-chip';
      var name = NAMES[id], val = (LEVELS[id] || id === 'contrast') ? valueName(id, p[id]) : '';
      b.innerHTML = '<span></span>' + X;
      b.firstChild.textContent = val ? name + ' · ' + val : name;
      b.setAttribute('aria-label', 'הסרה: ' + name + (val ? ', ' + val : ''));
      b.addEventListener('click', function () {
        setPref(id, 0);
        var next = chips.querySelector('.dp-chip');
        (next || count).focus();
      });
      li.appendChild(b);
      chips.appendChild(li);
    });
    chips.hidden = on.length === 0;
    empty.hidden = on.length > 0;
    count.textContent = on.length === 0 ? 'אין שינויים' : on.length === 1 ? 'שינוי אחד' : on.length + ' שינויים';
    reset.setAttribute('aria-disabled', String(on.length === 0));
  }

  // tabs: one tab stop, arrows move and select (automatic activation), Home and End
  var tabs = Array.prototype.slice.call(dp.querySelectorAll('.dp-tab'));
  var body = document.getElementById('dp-body');
  function selectTab(i, focus) {
    tabs.forEach(function (t, n) {
      var sel = n === i;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
    });
    body.setAttribute('aria-labelledby', tabs[i].id);
    var group = tabs[i].id.replace('dpt-', '');
    body.querySelectorAll('[data-group]').forEach(function (g) { g.hidden = g.getAttribute('data-group') !== group; });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(i, false); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowLeft') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowRight') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(n, true); }
    });
  });

  dp.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b || !api || b.getAttribute('aria-disabled') === 'true') return;
    var p = prefs();
    if (b.classList.contains('dp-btn')) {
      var g = b.closest('.dp-step'), id = g.getAttribute('data-id');
      var v = Math.max(0, Math.min(+g.getAttribute('data-max'), (p[id] || 0) + +b.getAttribute('data-step')));
      setPref(id, v);
    } else if (b.classList.contains('dp-tog')) {
      setPref(b.getAttribute('data-id'), p[b.getAttribute('data-id')] ? 0 : 1);
    } else if (b.classList.contains('dp-opt')) {
      setPref(b.closest('.dp-choice').getAttribute('data-id'), +b.getAttribute('data-level'));
    } else if (b === reset) {
      api.reset();
      sync();
      say('כל ההגדרות אופסו.');
      count.focus();
    }
  });

  function ready(w) {
    if (!w || typeof w.getPrefs !== 'function' || typeof w.setPrefs !== 'function') return;
    api = w;
    off.hidden = true;
    dp.querySelectorAll('.dp-tog, .dp-opt').forEach(function (b) { b.removeAttribute('aria-disabled'); });
    sync();
    // The widget's own panel changes the same state: follow it.
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var a = list[i].attributeName || '';
        if (a.indexOf('data-shakuf-') === 0) { sync(); return; }
      }
    }).observe(root, { attributes: true });
    window.addEventListener('storage', sync);
    dp.addEventListener('focusin', function (e) { if (!dp.contains(e.relatedTarget)) sync(); });
    dp.addEventListener('pointerenter', sync);
  }
  document.addEventListener('shakuf:ready', function (e) { ready(e.detail); });
  if (window.shakuf) ready(window.shakuf);
  if (!api) {
    // Until the widget is there the controls cannot do anything: take them out of use, and if it never
    // arrives (blocked, failed), say so once the page has loaded.
    dp.querySelectorAll('.dp-body button, .dp-foot button').forEach(function (b) { b.setAttribute('aria-disabled', 'true'); });
    window.addEventListener('load', function () { if (!api) off.hidden = false; });
  }
})();
