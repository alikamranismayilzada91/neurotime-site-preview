/* Neurotime — site interactions */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');

  /* Header: solid on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-solid', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mega menu: hover (desktop) + click/keyboard */
  var items = document.querySelectorAll('.nav-item.has-mega');
  function closeAll(except) {
    items.forEach(function (it) {
      if (it !== except) { it.classList.remove('open'); var b = it.querySelector('.nav-link'); if (b) b.setAttribute('aria-expanded', 'false'); }
    });
  }
  items.forEach(function (it) {
    var btn = it.querySelector('.nav-link');
    var t;
    it.addEventListener('mouseenter', function () { clearTimeout(t); closeAll(it); it.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); });
    it.addEventListener('mouseleave', function () { t = setTimeout(function () { it.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 140); });
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = !it.classList.contains('open');
      closeAll(it); it.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav-item')) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); document.body.classList.remove('nav-open'); var bg = document.querySelector('.burger'); if (bg) bg.setAttribute('aria-expanded', 'false'); }
  });

  /* Mobile nav */
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', String(open));
  });

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('in'); }); }

  /* Tabs */
  document.querySelectorAll('[data-tabs]').forEach(function (wrap) {
    var btns = wrap.querySelectorAll('.tab-btn');
    var panels = wrap.querySelectorAll('.tab-panel');
    function select(i) {
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      panels.forEach(function (p, j) { p.classList.toggle('is-active', i === j); p.hidden = i !== j; });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          select(n); btns[n].focus();
        }
      });
    });
    select(0);
  });

  /* Resource filters */
  var filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.querySelectorAll('.art[data-cat]').forEach(function (a) {
        a.hidden = !(f === 'all' || a.getAttribute('data-cat').split(' ').indexOf(f) > -1);
      });
    });
  });

  function applyHashFilter() {
    var h = location.hash.slice(1);
    var target = h && document.querySelector('.filter-btn[data-filter="' + h + '"]');
    if (target) target.click();
  }
  if (filterBtns.length) { applyHashFilter(); window.addEventListener('hashchange', applyHashFilter); }

  /* Article TOC highlight */
  var tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { tocLinks.forEach(function (a) { a.classList.remove('on'); }); var l = map[en.target.id]; if (l) l.classList.add('on'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) tio.observe(el); });
  }

  /* Count-up for illustrative dashboard numbers */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var done = false;
    function run() {
      if (done) return; done = true;
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e).toLocaleString('az-AZ') + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); cio.disconnect(); } });
      cio.observe(el);
    } else run();
  });

  /* Contact form */
  var form = document.getElementById('contact-form');
  if (form) {
    var params = new URLSearchParams(location.search);
    var interestMap = {
      'project': 'project', 'ai-transformation': 'ai', 'applied-ai': 'applied-ai', 'automation': 'automation',
      'software': 'software', 'integration': 'integration', 'obsera': 'obsera', 'omnichannel': 'obsera', 'obsera-ai': 'obsera',
      'media-monitoring': 'mediaeye', 'media-coverage': 'mediaeye', 'media-reports': 'mediaeye', 'benchmarking': 'mediaeye',
      'media-alerts': 'mediaeye', 'tv-radio': 'tv-radio', 'forsera': 'forsera', 'audsera': 'audsera', 'product-demo': 'product-demo'
    };
    var q = params.get('interest');
    var sel = form.querySelector('#f-interest');
    if (q && interestMap[q] && sel) sel.value = interestMap[q];
    var hidden = form.querySelector('#f-source');
    if (hidden && q) hidden.value = q;

    var L = (document.documentElement.lang || 'az').slice(0, 2);
    var T = {
      az: { required: 'Bu sahəni doldurun.', email: 'Düzgün e-poçt ünvanı daxil edin.', ok: 'Müraciətiniz qəbul edildi. Komandamız sizinlə əlaqə saxlayacaq.', fail: null },
      en: { required: 'Please fill in this field.', email: 'Please enter a valid email address.', ok: 'Your request has been received. Our team will get in touch with you.', fail: 'We could not send your request. Please try again or contact us by phone.' },
      uz: { required: 'Ushbu maydonni toʻldiring.', email: 'Toʻgʻri elektron pochta manzilini kiriting.', ok: 'Murojaatingiz qabul qilindi. Jamoamiz siz bilan bogʻlanadi.', fail: 'Murojaatni yuborib boʻlmadi. Qayta urinib koʻring yoki biz bilan telefon orqali bogʻlaning.' }
    }[L] || null;
    var msgs = T || { required: 'Bu sahəni doldurun.', email: 'Düzgün e-poçt ünvanı daxil edin.' };
    function validateField(f) {
      var input = f.querySelector('input, select, textarea');
      if (!input) return true;
      var err = f.querySelector('.err');
      var ok = true, msg = '';
      if (input.required && !String(input.value).trim()) { ok = false; msg = msgs.required; }
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value)) { ok = false; msg = msgs.email; }
      f.classList.toggle('has-error', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (err) err.textContent = msg;
      return ok;
    }
    form.querySelectorAll('.field').forEach(function (f) {
      var input = f.querySelector('input, select, textarea');
      if (input) input.addEventListener('blur', function () { if (f.classList.contains('has-error') || input.value) validateField(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      status.className = 'form-status'; status.textContent = '';
      var valid = true, firstBad = null;
      form.querySelectorAll('.field').forEach(function (f) { if (!validateField(f)) { valid = false; firstBad = firstBad || f; } });
      var consent = form.querySelector('.consent');
      var cb = consent.querySelector('input');
      consent.classList.toggle('has-error', !cb.checked);
      if (!cb.checked) { valid = false; firstBad = firstBad || consent; }
      if (!valid) { var el = firstBad.querySelector('input, select, textarea'); if (el) el.focus(); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.classList.add('is-loading');
      var endpoint = form.getAttribute('action');
      var done = function (ok) {
        btn.classList.remove('is-loading');
        status.classList.add(ok ? 'ok' : 'fail');
        status.textContent = ok ? (T ? T.ok : 'Müraciətiniz qəbul edildi. Komandamız sizinlə əlaqə saxlayacaq.') : (T && T.fail ? T.fail : 'Müraciəti göndərmək mümkün olmadı. Yenidən cəhd edin və ya telefonla əlaqə saxlayın.');
        status.setAttribute('tabindex', '-1'); status.focus();
        if (ok) form.reset();
      };
      var lf = form.querySelector('[data-form-lang]'); if (lf) lf.value = L;
      var hp = form.querySelector('[name="website"]'); if (hp && hp.value) { done(true); return; } // spam trap
      if (endpoint && endpoint !== '#') {
        fetch(endpoint, { method: 'POST', body: new FormData(form) }).then(function (r) { done(r.ok); }).catch(function () { done(false); });
      } else {
        // No endpoint configured: the preview build fakes success, production reports failure so no request is silently lost
        var demo = !!document.querySelector('.preview-ribbon');
        setTimeout(function () { done(demo); }, 900);
      }
    });
  }

  /* Cookie notice */
  var cookie = document.querySelector('.cookie');
  if (cookie) {
    var key = 'nt-cookie-choice';
    var seen = null;
    try { seen = localStorage.getItem(key); } catch (e) {}
    if (!seen) setTimeout(function () { cookie.classList.add('show'); }, 1200);
    cookie.querySelectorAll('[data-cookie]').forEach(function (b) {
      b.addEventListener('click', function () {
        try { localStorage.setItem(key, b.getAttribute('data-cookie')); } catch (e) {}
        cookie.classList.remove('show');
      });
    });
  }

  /* Footer year */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();

/* Hero: cursor glow on highlighted heading + ambient spotlight */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var words = hero.querySelectorAll('.hl-cyan');
  words.forEach(function (w) { w.setAttribute('data-text', w.textContent); });
  var spot = hero.querySelector('.hero-spot');
  var x = 0, y = 0, raf = null;
  function paint() {
    raf = null;
    var hr = hero.getBoundingClientRect();
    if (spot) { spot.style.setProperty('--hx', (x - hr.left) + 'px'); spot.style.setProperty('--hy', (y - hr.top) + 'px'); }
    words.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var mx = x - r.left, my = y - r.top;
      w.style.setProperty('--mx', mx + 'px');
      w.style.setProperty('--my', my + 'px');
      // glow strength fades with distance from the word
      var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
      var dist = Math.sqrt(dx * dx + dy * dy);
      w.style.setProperty('--glow', Math.max(0, 1 - dist / 220).toFixed(3));
    });
  }
  hero.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; if (spot) spot.style.setProperty('--spot', '1'); if (!raf) raf = requestAnimationFrame(paint); });
  hero.addEventListener('mouseleave', function () {
    if (spot) spot.style.setProperty('--spot', '0');
    words.forEach(function (w) { w.style.setProperty('--glow', '0'); w.style.setProperty('--mx', '-999px'); w.style.setProperty('--my', '-999px'); });
  });
})();

/* Footer: logo mark reveal + pointer light, Baku clock, back to top */
(function () {
  var mark = document.querySelector('[data-footer-mark]');
  if (mark) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mark.classList.add('is-shown'); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(mark);
    } else mark.classList.add('is-shown');
    var inner = mark.querySelector('.footer-mark-inner');
    mark.addEventListener('pointermove', function (e) {
      var r = inner.getBoundingClientRect();
      mark.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      mark.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
  var clock = document.querySelector('[data-baku-clock]');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Baku' });
    var tick = function () { var d = new Date(); clock.textContent = fmt.format(d); clock.setAttribute('datetime', d.toISOString()); };
    tick(); setInterval(tick, 15000);
  }
  var top = document.querySelector('[data-to-top]');
  if (top) top.addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

/* Sonar grid: a dot field behind a section; rings ripple out on a timer and where the user clicks.
   Idles when no ring is alive, pauses off-screen / hidden tab, still grid under reduced motion. */
(function () {
  var TAU = Math.PI * 2;
  document.querySelectorAll('[data-sonar]').forEach(function (canvas) {
    var host = canvas.parentElement, ctx = canvas.getContext('2d');
    if (!ctx) return;
    var o = { spacing: 26, dot: 1.3, base: 0.22, every: 2.6, speed: 260, ring: 90, amp: 2.2, max: 6, area: [0.12, 0.25, 0.88, 0.9] };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var W = 0, H = 0, raf = 0, timer = 0, visible = false, rings = [], nextPing = performance.now() + 600;
    var blue = getComputedStyle(canvas).color, cyan = '#4DDCDC';
    function add(x, y, born) { rings.push({ x: x, y: y, born: born, cyan: rings.length % 4 === 3 }); while (rings.length > o.max) rings.shift(); }
    function draw(now) {
      var life = (Math.hypot(W, H) + o.ring) / o.speed;
      rings = rings.filter(function (r) { return (now - r.born) / 1000 < life; });
      var live = rings.map(function (r) { var age = (now - r.born) / 1000, rad = age * o.speed; return { x: r.x, y: r.y, rad: rad, reach: rad + o.ring, fade: 1 - age / life, cyan: r.cyan }; });
      ctx.clearRect(0, 0, W, H);
      var cols = Math.ceil(W / o.spacing) + 1, rows = Math.ceil(H / o.spacing) + 1;
      var ox = (W - (cols - 1) * o.spacing) / 2, oy = (H - (rows - 1) * o.spacing) / 2, hot = [];
      ctx.fillStyle = blue; ctx.globalAlpha = o.base; ctx.beginPath();
      for (var i = 0; i < cols; i++) {
        var cx = ox + i * o.spacing;
        for (var j = 0; j < rows; j++) {
          var cy = oy + j * o.spacing, e = 0, c = false;
          for (var k = 0; k < live.length; k++) {
            var r = live[k];
            if (Math.abs(cx - r.x) > r.reach || Math.abs(cy - r.y) > r.reach) continue;
            var d = Math.abs(Math.hypot(cx - r.x, cy - r.y) - r.rad);
            if (d >= o.ring) continue;
            var t = 1 - d / o.ring, v = t * t * (3 - 2 * t) * r.fade;
            if (v > e) { e = v; c = r.cyan; }
          }
          if (e < 0.01) { ctx.moveTo(cx + o.dot, cy); ctx.arc(cx, cy, o.dot, 0, TAU); }
          else hot.push(cx, cy, e, c);
        }
      }
      ctx.fill();
      for (var h = 0; h < hot.length; h += 4) {
        ctx.fillStyle = hot[h + 3] ? cyan : blue;
        ctx.globalAlpha = o.base + (0.85 - o.base) * hot[h + 2];
        ctx.beginPath(); ctx.arc(hot[h], hot[h + 1], o.dot * (1 + o.amp * hot[h + 2]), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function resize() {
      var rc = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(rc.width)); H = Math.max(1, Math.round(rc.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }
    function idle(delay) { clearTimeout(timer); timer = setTimeout(function () { tick(performance.now()); }, Math.max(16, delay)); }
    function tick(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (reduce.matches) { rings = []; draw(now); return; }
      if (now >= nextPing) {
        var a = o.area; add(W * (a[0] + Math.random() * (a[2] - a[0])), H * (a[1] + Math.random() * (a[3] - a[1])), now);
        nextPing = now + o.every * 1000;
      }
      draw(now);
      if (rings.length) raf = requestAnimationFrame(tick); else idle(nextPing - now);
    }
    function wake() { if (!raf) { clearTimeout(timer); raf = requestAnimationFrame(tick); } }
    host.addEventListener('pointerdown', function (e) {
      if (reduce.matches) return;
      var rc = host.getBoundingClientRect(); add(e.clientX - rc.left, e.clientY - rc.top, performance.now()); wake();
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
    new ResizeObserver(resize).observe(host);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); }).observe(host);
    resize();
  });
})();

/* Navy sections: a soft light follows the pointer (rAF-throttled, eased) */
(function () {
  if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.section--spot').forEach(function (sec) {
    var card = sec.querySelector('.vcard');
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0, inside = false;
    function step() {
      // ease toward the pointer so the light trails slightly behind it
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      sec.style.setProperty('--sx', x + 'px'); sec.style.setProperty('--sy', y + 'px');
      if (card) {
        var cr = card.getBoundingClientRect(), sr = sec.getBoundingClientRect();
        card.style.setProperty('--vx', (x - (cr.left - sr.left)) + 'px');
        card.style.setProperty('--vy', (y - (cr.top - sr.top)) + 'px');
      }
      raf = (inside || Math.abs(tx - x) > .5 || Math.abs(ty - y) > .5) ? requestAnimationFrame(step) : 0;
    }
    sec.addEventListener('pointerenter', function (e) {
      var r = sec.getBoundingClientRect(); x = tx = e.clientX - r.left; y = ty = e.clientY - r.top;
      inside = true; sec.style.setProperty('--so', '1'); if (!raf) raf = requestAnimationFrame(step);
    });
    sec.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(step);
    });
    sec.addEventListener('pointerleave', function () { inside = false; sec.style.setProperty('--so', '0'); });
  });
})();
