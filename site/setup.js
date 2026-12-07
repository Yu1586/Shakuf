/* שקוף site: /setup/ hash forwarding and the tag configurator.
 *
 * Classic script, ES2019, no inline handlers (CSP script-src 'self'). Loads
 * after app.js and accent.js (all defer, so in order). accent.js defines
 * globalThis.skAccent, the same adjust the widget runs from 0.5.
 *
 * The configurator builds the tag from what was chosen or typed only: every
 * text field starts empty, a value equal to the default is left out, and an
 * invalid value is left out with its error shown. Nothing is sent anywhere.
 */
(function () {
  'use strict';

  // ---- Old fragments that moved to /setup/reference/ ---------------------
  //
  // The changelog and outside links point at /setup/#selfhost, #motion-css
  // and the like. When the id is not on this page, go to the reference page,
  // which holds it. Old section ids map to their new home.
  var MOVED = {
    selfhost: 'selfhost', 'motion-css': 'motion-css', csp: 'csp', api: 'api', mount: 'mount',
    ready: 'ready', privacy: 'privacy', page: 'page', pin: 'pin', sri: 'sri', tech: 'tech', attrs: 'attrs',
    theme: 'theme', hide: 'hide', accent: 'accent', panel: 'panel', v05: 'v05',
    'cfg-h': 'attrs', 'tech-h': 'tech'
  };
  function forward() {
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return false; }
    if (!id || document.getElementById(id) || !Object.prototype.hasOwnProperty.call(MOVED, id)) return false;
    location.replace('/setup/reference/#' + MOVED[id]);
    return true;
  }
  if (forward()) return;
  window.addEventListener('hashchange', forward);

  // ---- Configurator --------------------------------------------------------
  var A = window.skAccent;
  var box = document.getElementById('cfg');
  if (!A || !box) return;

  var DEF = A.DEFAULT; // '#007C80'
  var SRC = 'https://cdn.jsdelivr.net/npm/@shakuf-widget/widget';
  var $ = function (id) { return document.getElementById(id); };

  box.hidden = false;
  $('cfg-look').hidden = false;
  $('cfg-nojs').hidden = true;

  var hexIn = $('acc-hex'), pick = $('acc-pick');
  var swatches = Array.prototype.slice.call(box.querySelectorAll('.sw-btn'));
  var accent = DEF;

  /** '#abc', 'abc', '#AABBCC' -> '#AABBCC'; anything else -> null. */
  function six(raw) {
    var h = String(raw || '').trim().replace(/^#/, '');
    if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(h)) return null;
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    return '#' + h.toUpperCase();
  }

  // ---- Field errors: ink border (aria-invalid), the cross and words; the error joins aria-describedby only while shown
  function setError(input, errId, bad) {
    var err = $(errId);
    var ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== errId; });
    if (bad) ids.push(errId);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' ')); else input.removeAttribute('aria-describedby');
    if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    err.hidden = !bad;
  }

  // ---- The result box and the preview ---------------------------------------
  function ltr(text) { var s = document.createElement('span'); s.className = 'ltr'; s.textContent = text; return s; }
  function line(parts) {
    var frag = document.createDocumentFragment();
    parts.forEach(function (p) { frag.appendChild(typeof p === 'string' ? document.createTextNode(p) : p); });
    return frag;
  }
  function said(a, H) {
    if (a.preset) return ['צבע ברירת המחדל: גוונים שנבחרו מראש לערכה הזו'];
    var out = a.accent === H
      ? ['סימוני המצב: הצבע נשאר כמו שהוא']
      : ['סימוני המצב: הצבע הותאם ל־', ltr(a.accent)];
    if (a.accentText !== H) out.push(' · קישורים: ', ltr(a.accentText));
    return out;
  }
  function ratio(x) { return x.toFixed(2) + ':1'; }

  var cols = {
    light: box.ownerDocument.querySelector('[data-theme-col="light"]'),
    dark: box.ownerDocument.querySelector('[data-theme-col="dark"]')
  };
  function paintCol(col, a, S, H) {
    var chips = col.querySelectorAll('[data-chip]');
    var colour = { 'in': H, accent: a.accent, text: a.accentText };
    Array.prototype.forEach.call(chips, function (c) { c.style.setProperty('background-color', colour[c.getAttribute('data-chip')]); });
    var s = col.querySelector('[data-said]');
    s.textContent = '';
    s.appendChild(line(said(a, H)));
    var r = col.querySelector('[data-ratio]');
    r.textContent = '';
    r.appendChild(line([
      'סימון מצב: ', ltr(ratio(A.cr(a.accent, S.bg))),
      ' · טקסט עליו: ', ltr(ratio(A.cr(a.onAccent, a.accent))),
      ' · קישורים: ', ltr(ratio(A.cr(a.accentText, S.bg)))
    ]));
  }

  var shown = null;
  function showAccent(H) {
    if (H === shown) return;
    shown = H;
    var L = A.adjust(H, A.SCHEMES.light), D = A.adjust(H, A.SCHEMES.dark), la = A.launcher(H);
    paintCol(cols.light, L, A.SCHEMES.light, H);
    paintCol(cols.dark, D, A.SCHEMES.dark, H);
    var launch = $('pv-launch'), sw = $('pv-sw'), link = $('pv-link');
    launch.style.setProperty('background-color', la.fill);
    launch.style.setProperty('color', la.figure);
    sw.style.setProperty('background-color', L.accent);
    sw.style.setProperty('--pv-on', L.onAccent);
    link.style.setProperty('color', L.accentText);
  }

  function setAccent(H, from) {
    accent = H;
    swatches.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-c') === H)); });
    if (from !== 'hex') { hexIn.value = H; setError(hexIn, 'acc-hex-e', false); }
    if (from !== 'pick') pick.value = H.toLowerCase();
    showAccent(H);
    build();
  }

  swatches.forEach(function (b) {
    b.addEventListener('click', function () { setAccent(b.getAttribute('data-c'), 'swatch'); });
  });
  pick.addEventListener('input', function () { var H = six(pick.value); if (H) setAccent(H, 'pick'); });
  hexIn.addEventListener('input', function () {
    var H = six(hexIn.value);
    if (H) { setError(hexIn, 'acc-hex-e', false); setAccent(H, 'hex'); }
  });
  hexIn.addEventListener('change', function () {
    var v = hexIn.value.trim();
    var H = six(v);
    if (!v) { setAccent(DEF, 'swatch'); return; }
    setError(hexIn, 'acc-hex-e', !H);
    if (!H) { accent = null; swatches.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); build(); }
  });

  // ---- Text fields --------------------------------------------------------------
  function urlOk(v) {
    if (/^\/(?!\/)/.test(v)) return true;
    if (!/^https?:\/\//i.test(v)) return false;
    try { return !!new URL(v).hostname; } catch (e) { return false; }
  }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(v); }

  var FIELDS = [
    { id: 'cfg-url', attr: 'data-statement-url', check: urlOk, err: 'cfg-url-e' },
    { id: 'cfg-name', attr: 'data-coordinator-name' },
    { id: 'cfg-phone', attr: 'data-coordinator-phone' },
    { id: 'cfg-email', attr: 'data-coordinator-email', check: emailOk, err: 'cfg-email-e' }
  ];
  FIELDS.forEach(function (f) {
    f.el = $(f.id);
    if (f.check) {
      // Check on leaving the field; once an error shows, clear it as soon as the value is fixed.
      f.el.addEventListener('change', function () { var v = f.el.value.trim(); setError(f.el, f.err, !!v && !f.check(v)); });
      f.el.addEventListener('input', function () { var v = f.el.value.trim(); if (!v || f.check(v)) setError(f.el, f.err, false); });
    }
    f.el.addEventListener('input', build);
  });
  var lang = $('cfg-lang'), theme = $('cfg-theme');
  lang.addEventListener('change', build);
  theme.addEventListener('change', build);
  Array.prototype.forEach.call(box.querySelectorAll('input[name="pos"]'), function (r) { r.addEventListener('change', build); });

  // ---- The tag ----------------------------------------------------------------------
  function esc(v) { return v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  var snip = $('cfg-snip'), code = $('cfg-code');

  function build() {
    var attrs = [];
    FIELDS.forEach(function (f) {
      var v = f.el.value.trim();
      if (v && (!f.check || f.check(v))) attrs.push([f.attr, v]);
    });
    // Always written, the default included: a cached 0.4.2 (blue by default) then shows the same colour.
    if (accent) attrs.push(['data-accent', accent]);
    var pos = box.querySelector('input[name="pos"]:checked');
    if (pos && pos.value !== 'bottom-right') attrs.push(['data-position', pos.value]);
    if (lang.value) attrs.push(['data-lang', lang.value]);
    if (theme.value) attrs.push(['data-theme', theme.value]);

    var text = attrs.length
      ? '<script src="' + SRC + '"\n' + attrs.map(function (a) { return '        ' + a[0] + '="' + esc(a[1]) + '"'; }).join('\n') + '\n        defer></script>'
      : '<script src="' + SRC + '" defer></script>';
    snip.setAttribute('data-copy-text', text);
    code.textContent = text;
  }

  showAccent(DEF);
  build();
})();
