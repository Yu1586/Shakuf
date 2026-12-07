/* שקוף homepage: the real panel docked in the hero.
 *
 * Loaded after app.js and before shakuf.js (all defer, so in that order).
 * Nothing on the homepage moves, so there is no motion code here; the three
 * stop paths (H10) still govern the widget's own panel and the header pause.
 */
(function () {
  'use strict';

  // ---- The docked panel (WIDGET-INTEGRATION) ------------------------------
  //
  // The widget renders its own panel into .dock (data-inline on the script
  // tag). If it never arrives (blocked, failed), say so in the dock once the
  // page has loaded, rather than leave an empty corner.
  var dockOff = document.getElementById('dock-off');
  if (dockOff) {
    var seen = !!window.shakuf;
    document.addEventListener('shakuf:ready', function () { seen = true; });
    window.addEventListener('load', function () { if (!seen && !window.shakuf) dockOff.hidden = false; });
  }
})();
