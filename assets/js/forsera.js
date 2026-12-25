/* Forsera page: scenario lab. Illustrative toy model, not the product's forecasting engine.
   Also loaded by build/forsera.js, so the static page and the interactive one draw the same picture. */
(function (root) {
  'use strict';
  var W = 700, H = 280, MAX = 330, SAFETY = 0.06;
  // past: last 7 days; next: baseline for the coming 7; heat: change per °C away from 22; promo / holiday: share added per day
  var GOODS = {
    ice: { past: [96, 92, 101, 108, 126, 158, 149], next: [98, 95, 103, 111, 129, 162, 152], heat: 0.034, promo: 0.22, holiday: 0.16 },
    juice: { past: [124, 119, 127, 131, 142, 166, 160], next: [126, 121, 128, 134, 146, 169, 162], heat: 0.016, promo: 0.3, holiday: 0.24 },
    cocoa: { past: [118, 121, 116, 125, 133, 149, 154], next: [119, 122, 118, 127, 136, 151, 156], heat: -0.026, promo: 0.18, holiday: 0.28 }
  };
  var PROMO_DAYS = [0, 0, 1, 1, 1, 0.4, 0.2];
  var HOLIDAY_DAYS = [0, 0, 0, 0.5, 1, 1, 0.3];

  function forecast(s) {
    var g = GOODS[s.good];
    return g.next.map(function (v, i) {
      return v * Math.max(0.35, 1 + g.heat * (s.temp - 22)) * (1 + (s.promo ? g.promo * PROMO_DAYS[i] : 0)) * (1 + (s.holiday ? g.holiday * HOLIDAY_DAYS[i] : 0));
    });
  }
  function X(i) { return (i + 0.5) * W / 14; }
  function Y(v) { return H - Math.min(v, MAX) / MAX * H; }
  function line(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], m = (a[0] + b[0]) / 2;
      d += ' C' + m.toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + m.toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    return d;
  }
  function shapes(past, next) {
    var P = past.map(function (v, i) { return [X(i), Y(v)]; });
    var F = [P[6]].concat(next.map(function (v, i) { return [X(i + 7), Y(v)]; }));
    function band(k) {
      var up = [P[6]], lo = [P[6]];
      next.forEach(function (v, i) { var w = v * (0.05 + i * 0.022) * k; up.push([X(i + 7), Y(v + w)]); lo.push([X(i + 7), Y(v - w)]); });
      return line(up) + ' L' + line(lo.reverse()).slice(1) + ' Z';
    }
    return { past: line(P), next: line(F), wide: band(1.7), tight: band(0.8) };
  }
  function summary(s, next) {
    var g = GOODS[s.good], sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    var total = sum(next), peak = next.indexOf(Math.max.apply(null, next));
    return { total: Math.round(total), delta: Math.round((total / sum(g.past) - 1) * 100), make: Math.ceil(total * (1 + SAFETY) / 10) * 10, peak: peak };
  }
  var api = { W: W, H: H, GOODS: GOODS, START: { good: 'ice', temp: 27, promo: false, holiday: false }, forecast: forecast, shapes: shapes, summary: summary, X: X, Y: Y };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var lab = root.document.querySelector('[data-forsera-lab]');
  if (!lab) return;
  var $ = function (q) { return lab.querySelector(q); }, $$ = function (q) { return [].slice.call(lab.querySelectorAll(q)); };
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { good: api.START.good, temp: api.START.temp, promo: false, holiday: false };
  var past = GOODS[state.good].past.slice(), next = forecast(state), raf = 0;

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function draw() {
    var s = shapes(past, next);
    $('.fs-past').setAttribute('d', s.past); $('.fs-next').setAttribute('d', s.next);
    $('.fs-wide').setAttribute('d', s.wide); $('.fs-tight').setAttribute('d', s.tight);
    var peak = next.indexOf(Math.max.apply(null, next)), dot = $('.fs-peak');
    dot.style.left = X(peak + 7) / W * 100 + '%'; dot.style.top = Y(next[peak]) / H * 100 + '%';
  }
  function update() {
    var target = forecast(state), g = GOODS[state.good], r = summary(state, target);
    $('[data-out="total"]').textContent = fmt(r.total);
    $('[data-out="delta"]').textContent = (r.delta > 0 ? '+' : r.delta < 0 ? '−' : '') + Math.abs(r.delta) + '%';
    $('[data-out="make"]').textContent = fmt(r.make);
    $$('[data-day]').forEach(function (d) { d.hidden = +d.getAttribute('data-day') !== r.peak; });
    $('[data-out="temp"]').textContent = state.temp + ' °C';
    root.cancelAnimationFrame(raf);
    var p0 = past.slice(), n0 = next.slice(), t0 = null;
    if (calm) { past = g.past.slice(); next = target; draw(); return; }
    (function step(t) {
      if (t0 === null && t) t0 = t;
      var k = t ? Math.min(1, (t - t0) / 520) : 0, e = 1 - Math.pow(1 - k, 3);
      past = p0.map(function (v, i) { return v + (g.past[i] - v) * e; });
      next = n0.map(function (v, i) { return v + (target[i] - v) * e; });
      draw();
      if (k < 1) raf = root.requestAnimationFrame(step);
    })(0);
  }
  $$('[data-good]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.good = b.getAttribute('data-good');
      $$('[data-good]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      update();
    });
  });
  $('[data-temp]').addEventListener('input', function (e) { state.temp = +e.target.value; e.target.style.setProperty('--p', (state.temp - 8) / 30 * 100 + '%'); update(); });
  $$('[data-flag]').forEach(function (c) { c.addEventListener('change', function () { state[c.getAttribute('data-flag')] = c.checked; update(); }); c.checked = false; });
  $('[data-temp]').value = state.temp;
})(typeof window !== 'undefined' ? window : this);
