/* שקוף site: copy buttons, the page pause, the phone menu, platform tabs,
 * disclosure helpers and the buttons that open the real widget.
 *
 * External file rather than inline, because the CSP is script-src 'self'.
 * Progressive enhancement throughout: with JS off every code block is still
 * readable and selectable, every tab panel is visible, and the phone menu
 * still opens (it is a CSS checkbox).
 */
(function () {
  'use strict';

  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN
    ? { copy: 'Copy', done: 'Copied', fail: 'Copy failed', saidDone: 'Copied to the clipboard', saidFail: 'Copy failed. Select the code and copy it by hand.', code: 'the code' }
    : { copy: 'העתקה', done: 'הועתק', fail: 'ההעתקה נכשלה', saidDone: 'הועתק ללוח', saidFail: 'ההעתקה נכשלה. אפשר לסמן את הקוד ולהעתיק ידנית.', code: 'הקוד' };
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // ---- Live region -----------------------------------------------------
  var live;
  function say(msg) {
    if (!live) {
      live = document.createElement('div');
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('role', 'status');
      live.className = 'sr-only';
      document.body.appendChild(live);
    }
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 60);
  }
  window.shakufSite = { say: say };

  // ---- Copy buttons ----------------------------------------------------
  //
  // Two shapes share one behaviour:
  // - a one-line snippet (.snip) whose button is in the markup;
  // - a titled code block (.code[data-copy]) whose button is added here, in
  //   its title bar.
  // What goes on the clipboard is the element's data-copy-text when it has
  // one, else the code's own text. Nothing a page shows as a sample value is
  // ever copied: the configurator's snippet holds only what was typed.
  function wire(btn, getText) {
    var label = btn.querySelector('.cl');
    if (!label) {
      btn.innerHTML = TICK + '<span class="cl"></span>';
      label = btn.querySelector('.cl');
    }
    if (btn.querySelector('svg') === null) btn.insertAdjacentHTML('afterbegin', TICK);
    label.textContent = T.copy;
    var reset;
    btn.addEventListener('click', function () {
      var text = getText();
      function done(ok) {
        label.textContent = ok ? T.done : T.fail;
        btn.setAttribute('data-done', ok ? 'ok' : 'fail');
        say(ok ? T.saidDone : T.saidFail);
        clearTimeout(reset);
        reset = setTimeout(function () {
          label.textContent = T.copy;
          btn.removeAttribute('data-done');
        }, 2600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }
  function textOf(el) { return el.getAttribute('data-copy-text') || (el.querySelector('pre, code') || el).innerText.replace(/ /g, ' ').trim(); }

  document.querySelectorAll('.snip').forEach(function (snip) {
    var btn = snip.querySelector('.copy');
    if (!btn) return;
    btn.hidden = false;
    wire(btn, function () { return textOf(snip); });
  });
  document.querySelectorAll('.code[data-copy]').forEach(function (block) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    // The accessible name starts with the visible word, so a speech-input user
    // who says what they see still hits it (WCAG 2.5.3).
    btn.setAttribute('aria-label', T.copy + ': ' + (block.getAttribute('data-copy') || T.code));
    (block.querySelector('.code-bar') || block).appendChild(btn);
    wire(btn, function () { return textOf(block); });
  });

  // ---- Page pause (H10) ------------------------------------------------
  //
  // One of the three motion stop paths. It sets html[data-motion="paused"],
  // which zeroes --move in style.css, stops smooth scrolling, and keeps the
  // homepage lens at rest (home.js reads the same attribute). The widget
  // watches the same attribute to stop its own panel's movement.
  document.querySelectorAll('[data-pause]').forEach(function (btn) {
    var label = btn.querySelector('.pl');
    var root = document.documentElement;
    function set(on) {
      if (on) root.setAttribute('data-motion', 'paused'); else root.removeAttribute('data-motion');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (label) label.textContent = on ? (EN ? 'Motion stopped' : 'התנועה עצורה') : (EN ? 'Stop motion' : 'עצירת תנועה');
    }
    btn.hidden = false;
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-pressed') !== 'true'); });
  });

  // ---- Phone menu --------------------------------------------------------
  //
  // Without JS the menu is a checkbox and its label (pure CSS). Here the label
  // becomes a real button with aria-expanded and aria-controls; it still
  // drives the same checkbox, so the CSS keyed on :checked keeps working.
  // Escape closes it from anywhere inside and returns focus to the button.
  // Focus leaving the menu and its button closes it without moving focus, so
  // the open sheet never sits over the focused element (audit SA-04, SA-05).
  (function () {
    var state = document.getElementById('nav-open');
    var label = document.querySelector('label.menu-btn');
    var nav = document.getElementById('site-nav');
    if (!state || !label || !nav) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = label.className;
    btn.setAttribute('aria-controls', nav.id);
    while (label.firstChild) btn.appendChild(label.firstChild);
    label.parentNode.replaceChild(btn, label);
    state.tabIndex = -1;
    state.setAttribute('aria-hidden', 'true');
    state.removeAttribute('aria-controls');

    function set(open) {
      state.checked = open;
      btn.setAttribute('aria-expanded', String(open));
    }
    set(false);
    btn.addEventListener('click', function () { set(!state.checked); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !state.checked) return;
      if (e.target !== btn && !nav.contains(e.target)) return;
      set(false);
      btn.focus();
    });
    function outside(el) { return !el || (el !== btn && !nav.contains(el)); }
    nav.addEventListener('focusout', function (e) { if (state.checked && outside(e.relatedTarget)) set(false); });
    btn.addEventListener('focusout', function (e) { if (state.checked && e.relatedTarget && outside(e.relatedTarget)) set(false); });
    document.addEventListener('pointerdown', function (e) { if (state.checked && outside(e.target)) set(false); });
    // A wide screen shows the nav inline; never leave a stale open state behind.
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 961px)');
      var onWide = function () { if (wide.matches) set(false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }
  })();

  // ---- Reference groups --------------------------------------------------
  //
  // Long sections sit in <details> that ship closed, so a phone gets a short
  // page. A wide screen has room to read them in place, so open them there,
  // once, at load. Not on resize: shutting a group while someone is reading it
  // would be worse than leaving it open.
  if (window.matchMedia && window.matchMedia('(min-width: 760px)').matches) {
    document.querySelectorAll('details[data-open-wide]').forEach(function (d) { d.open = true; });
  }

  // ---- Scrolling tables ----------------------------------------------------
  //
  // A wide table ships with tabindex="0" so a keyboard user can scroll it
  // sideways. On a phone the table is stacked and does not scroll, and a focus
  // stop around a box taller than the screen only hides it under the header.
  // So the stop exists only while the table actually scrolls.
  var wraps = document.querySelectorAll('.tablewrap[tabindex]');
  function fitWraps() {
    wraps.forEach(function (w) {
      if (w.scrollWidth > w.clientWidth + 1) w.tabIndex = 0;
      else if (document.activeElement !== w) w.removeAttribute('tabindex');
    });
  }
  if (wraps.length) {
    fitWraps();
    window.addEventListener('resize', fitWraps);
    document.addEventListener('toggle', fitWraps, true); // a table inside <details> measures 0 while closed
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWraps);
  }

  // ---- Fragments inside collapsed <details> -------------------------------
  function revealHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    var open = false;
    for (var el = target.parentElement; el; el = el.parentElement) {
      if (el.tagName === 'DETAILS' && !el.open) { el.open = true; open = true; }
    }
    if (open) target.scrollIntoView();
  }
  window.addEventListener('hashchange', revealHash);
  revealHash();

  // ---- Platform tabs -------------------------------------------------------
  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var rtl = getComputedStyle(group).direction === 'rtl';

    function select(index, moveFocus) {
      tabs.forEach(function (t, i) {
        var on = i === index;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      if (moveFocus) tabs[index].focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        var fwd = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft';
        if (e.key === fwd) next = (i + 1) % tabs.length;
        if (e.key === back) next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
    select(0, false);
  });

  // ---- Open the real widget -------------------------------------------------
  //
  // Wired from shakuf:ready rather than window.shakuf, because the event fires
  // inside the widget's own startup, before the global exists, and carries the
  // instance in event.detail. This file loads first (both are defer, and defer
  // preserves order), so the listener is in place in time. The buttons stay
  // hidden until the widget is actually there to open.
  document.addEventListener('shakuf:ready', function (e) {
    var api = e.detail;
    if (!api || typeof api.open !== 'function') return;
    document.querySelectorAll('[data-shakuf-open]').forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () { api.open(); });
    });
  });
})();
