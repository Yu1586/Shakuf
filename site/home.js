/* שקוף homepage: the lens over the sample site, and the card that opens the real widget.
 *
 * Loaded after app.js and before shakuf.js (all defer, so in that order).
 * Without JavaScript the stage still shows the sample site; the lens is simply
 * absent, and the card's open button stays hidden.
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

  // ---- The real widget (WIDGET-INTEGRATION) -------------------------------
  //
  // The stage is driven by the widget this page loads, like any installed site.
  // The card's button (data-shakuf-open) is wired in app.js once shakuf:ready
  // fires. If the widget never arrives (blocked, failed), say so once the page
  // has loaded rather than leave a card that promises a menu.
  var tryOff = document.getElementById('try-off');
  if (tryOff) {
    var seen = !!window.shakuf;
    document.addEventListener('shakuf:ready', function () { seen = true; });
    window.addEventListener('load', function () { if (!seen && !window.shakuf) tryOff.hidden = false; });
  }
})();
