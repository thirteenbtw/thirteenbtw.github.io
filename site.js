(function () {
  var root = document.documentElement;
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var switchers = document.querySelectorAll('[data-theme-switch]');

  /* Theme: from prefers-color-scheme; only the person's own choice is remembered */
  function paint() {
    var theme = root.getAttribute('data-theme');
    switchers.forEach(function (b) { b.textContent = theme === 'dark' ? 'светлая' : 'тёмная'; });
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0d0d0e' : '#f2efe8');
  }
  switchers.forEach(function (b) { b.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('zern-theme', next); } catch (e) {}
    paint();
  }); });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
    var saved = null;
    try { saved = localStorage.getItem('zern-theme'); } catch (err) {}
    if (!saved) { root.setAttribute('data-theme', e.matches ? 'light' : 'dark'); paint(); }
  });
  paint();

  /* Headline words rise one after another */
  document.querySelectorAll('.f-words > span').forEach(function (s, i) {
    s.style.animationDelay = (80 + i * 70) + 'ms';
  });

  /* Blocks appear on scroll */
  var reveals = document.querySelectorAll('.f-reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-on'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-on'); });
  }

  /* The current desk follows the section on screen */
  var desks = Array.prototype.slice.call(document.querySelectorAll('.desks .f-desk'));
  var sections = desks.map(function (d) { return document.querySelector(d.getAttribute('href')); });
  function current() {
    var line = innerHeight * 0.35, pick = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) pick = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) pick = sections.length - 1;
    desks.forEach(function (d, i) {
      d.classList.toggle('is-current', i === pick);
      if (i === pick) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', current, { passive: true });
  addEventListener('resize', current);
  current();

  /* Video: full screen */
  document.querySelectorAll('[data-full]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.closest('.work').querySelector('video');
      if (!v) return;
      var go = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen;
      if (go) go.call(v);
      v.play && v.play().catch(function () {});
    });
  });

  /* Dots under the whole page */
  if (window.Zern && Zern.dots) {
    Zern.dots(document.querySelector('.f-dots'), {
      clear: '[data-clear],h1,h2,h3,.kicker,.prose p,.lead,.stack,.links,.case summary,.f-fact,.metrics,.footnote,.f-window,.go,.contact>p,.desks,.status,.bottomline'
    });
  }
})();
