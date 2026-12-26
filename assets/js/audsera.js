/* Audsera page: silent call replay. All calls are written in the HTML; this only moves the playhead.
   Without JavaScript the first call is shown complete. */
(function () {
  'use strict';
  var root = document.querySelector('[data-audsera]');
  if (!root) return;
  var all = function (el, q) { return [].slice.call(el.querySelectorAll(q)); };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var picks = all(root, '[data-pick]'), calls = all(root, '[data-call]');
  var SPEED = 1.7; // call seconds per real second
  var cur = 0, t = 0, playing = false, last = 0, raf = 0;

  function clock(s) { s = Math.floor(s); return '0' + Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  function end() { return +calls[cur].getAttribute('data-end'); }
  function draw() {
    var c = calls[cur], tone = 'neutral';
    all(c, '[data-at]').forEach(function (el) {
      var at = +el.getAttribute('data-at'), on = t >= at;
      el.classList.toggle('is-on', on);
      if (on && el.hasAttribute('data-tone')) tone = el.getAttribute('data-tone');
    });
    all(c, '[data-step]').forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-step') === tone); });
    c.style.setProperty('--p', t / end() * 100 + '%');
    c.querySelector('[data-seek]').value = t;
    c.querySelector('[data-clock]').textContent = clock(t);
    c.querySelector('[data-play]').setAttribute('aria-pressed', String(playing));
  }
  function tick(now) {
    if (!playing) return;
    if (last) t = Math.min(end(), t + (now - last) / 1000 * SPEED);
    last = now;
    if (t >= end()) playing = false;
    draw();
    if (playing) raf = requestAnimationFrame(tick);
  }
  function play() { if (t >= end()) t = 0; playing = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); draw(); }
  function stop() { playing = false; cancelAnimationFrame(raf); draw(); }
  function pick(i) {
    stop(); cur = i;
    calls.forEach(function (c, k) { c.hidden = k !== i; });
    picks.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    if (calm) { t = end(); draw(); } else { t = 0; play(); }
  }
  picks.forEach(function (b, i) { b.addEventListener('click', function () { started = true; pick(i); }); });
  calls.forEach(function (c) {
    c.querySelector('[data-play]').addEventListener('click', function () { started = true; if (playing) stop(); else play(); });
    c.querySelector('[data-seek]').addEventListener('input', function (e) { started = true; var v = +e.target.value; stop(); t = v; draw(); });
  });
  t = end(); draw();
  // First view: play once by itself, unless the visitor already took over
  var started = false;
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (!started) { started = true; t = 0; play(); } } }, { threshold: 0.45 });
    io.observe(calls[0]);
  }
})();
