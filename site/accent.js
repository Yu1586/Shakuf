/* Shakuf accent adjust: the proposal for packages/core/src/ui/color.ts (Phase 5 design system).
   Classic script (defines globalThis.skAccent) so specimen.html runs it in the page and _measure.mjs runs the same text in Node.
   ES2019 only, no colour-mix() or light-dark() at runtime, because the widget's build target is es2019.

   adjust(hex, scheme) -> { accent, onAccent, accentText, accentSoft, focus, moved }
   scheme = SCHEMES.light | SCHEMES.dark (the panel's neutral surfaces for that theme). */
(function (G) {
  var lin = function (c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  var gam = function (c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };
  function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function lum(h) { var c = rgb(h).map(lin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function lab(h) { // OKLab
    var c = rgb(h).map(lin);
    var l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function lch(h) { var o = lab(h); return [o[0], Math.hypot(o[1], o[2]), Math.atan2(o[2], o[1])]; }
  // OKLCH -> hex; chroma is reduced in 0.002 steps until the colour is inside sRGB (hue and lightness kept)
  function fromLch(L, C, H) {
    for (var k = C; k >= 0; k -= 0.002) {
      var A = k * Math.cos(H), B = k * Math.sin(H);
      var l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
      var r = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      if (r.every(function (v) { return v >= -1e-4 && v <= 1.0001; })) return hex(r.map(gam));
    }
    return hex([L, L, L].map(function () { return gam(Math.pow(L, 3)); }));
  }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return hex(A.map(function (v, i) { return v * t + B[i] * (1 - t); })); }
  function dE(a, b) { var x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }

  // Walk OKLCH lightness from the installer's L in one direction (light theme: darker; dark theme: lighter) in 0.005 steps
  // until ok(hex) holds. The first hit is the smallest move. Returns the input unchanged when it already passes.
  function walk(h, dir, ok) {
    if (ok(h)) return h;
    var o = lch(h);
    for (var d = 0.005; d <= 1; d += 0.005) {
      var L = o[0] + dir * d; if (L < 0) L = 0; if (L > 1) L = 1;
      var c = fromLch(L, o[1], o[2]); if (ok(c)) return c;
      if (L === 0 || L === 1) break;
    }
    return dir < 0 ? '#000000' : '#FFFFFF';
  }

  var SCHEMES = {
    // bg = panel card, soft = inset rows/hover, fg/muted = text, ink = dark on-accent candidate, focus = default ring
    light: { name: 'light', dir: -1, bg: '#FFFFFF', soft: '#F4F8F8', fg: '#0F1E22', ink: '#0F1E22', focus: '#2A4FB5', tint: 0.14,
             def: { accent: '#007C80', onAccent: '#FFFFFF', accentText: '#006D72', accentSoft: '#DDF4F4' } },
    dark:  { name: 'dark', dir: 1, bg: '#242422', soft: '#1B1B1A', fg: '#F0F0EC', ink: '#141413', focus: '#8FB8FF', tint: 0.22,
             def: { accent: '#3FD0CA', onAccent: '#141413', accentText: '#5ED8D2', accentSoft: '#12393A' } }
  };
  var DEFAULT = '#007C80';

  function adjust(input, S) {
    var h = '#' + rgb(input).map(function (v) { return ('0' + Math.round(v * 255).toString(16)).slice(-2); }).join('').toUpperCase();
    if (h === DEFAULT) { var d = S.def; return { accent: d.accent, onAccent: d.onAccent, accentText: d.accentText, accentSoft: d.accentSoft, focus: S.focus, moved: 0, preset: true }; }
    // light theme: white or ink on the accent, whichever is stronger; dark theme: always ink, so a dark-theme accent is a light
    // colour on near-black, as the default turquoise is (a dark purple fill with white text would sit at 3:1 against the card)
    var on = function (c) { return S.dir > 0 || cr(c, S.ink) > cr(c, '#FFFFFF') ? S.ink : '#FFFFFF'; };
    // 1. state marks (switch track, selected-tab bar, meter, chosen-option border and tick, count badge): >= 3:1 on card and soft,
    //    and the on-accent colour on it >= 4.5:1 (badge digits are text)
    var accent = walk(h, S.dir, function (c) { return cr(c, S.bg) >= 3 && cr(c, S.soft) >= 3 && cr(c, on(c)) >= 4.5; });
    // 2. accent as text (links in the info view, hovered list rows): >= 4.5:1 on card and soft
    var text = walk(h, S.dir, function (c) { return cr(c, S.bg) >= 4.5 && cr(c, S.soft) >= 4.5; });
    // 3. soft tint behind the chosen option: accent mixed into the card; the tint drops in 0.02 steps until the accent border
    //    and tick stay >= 3:1 and the option label (fg) >= 4.5:1 on it (t = 0 is the card itself, which passes by step 1)
    var t = S.tint, soft = mix(accent, S.bg, t);
    while (t > 0 && (cr(accent, soft) < 3 || cr(S.fg, soft) < 4.5)) { t = Math.max(0, t - 0.02); soft = mix(accent, S.bg, t); }
    // 4. focus ring: the theme's blue, unless the accent sits within OKLab 0.10 of it; then the ring is the text colour
    var focus = dE(accent, S.focus) < 0.1 ? S.fg : S.focus;
    return { accent: accent, onAccent: on(accent), accentText: text, accentSoft: soft, focus: focus, moved: +(lch(accent)[0] - lch(h)[0]).toFixed(3), preset: false };
  }
  // launcher: sits on the host page, so it keeps the installer's own colour in both themes; the figure takes white or ink,
  // whichever contrasts more; the edge is a two-tone ring (2 px white inside, 2 px ink outside)
  function launcher(input) { var h = input.toUpperCase(); var f = cr(h, '#FFFFFF') >= cr(h, '#0F1E22') ? '#FFFFFF' : '#0F1E22'; return { fill: h, figure: f, ratio: +cr(h, f).toFixed(2) }; }
  // what the widget would write on the inner wrapper (both themes; CSS picks one by media query or data-theme)
  function vars(input) {
    var L = adjust(input, SCHEMES.light), D = adjust(input, SCHEMES.dark);
    return { '--sk-al': L.accent, '--sk-aol': L.onAccent, '--sk-atl': L.accentText, '--sk-asl': L.accentSoft, '--sk-fl': L.focus,
             '--sk-ad': D.accent, '--sk-aod': D.onAccent, '--sk-atd': D.accentText, '--sk-asd': D.accentSoft, '--sk-fd': D.focus, '--sk-launch': input, '--sk-launch-fg': launcher(input).figure };
  }
  G.skAccent = { adjust: adjust, launcher: launcher, vars: vars, SCHEMES: SCHEMES, DEFAULT: DEFAULT, cr: cr, lch: lch, dE: dE, mix: mix, fromLch: fromLch };
})(typeof globalThis !== 'undefined' ? globalThis : this);
