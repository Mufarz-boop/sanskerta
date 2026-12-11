/* ==========================================================
   SASTRA — Kontributor (logika halaman)
   Memakai mekanisme yang sama dengan Beranda: handoff.js menangani
   transisi dari Gateway (bila ada); di sini hanya reveal hero,
   reveal saat gulir, dan navbar. Navigasi biasa (mis. Beranda → Kontributor)
   tidak membawa flag Gateway, sehingga tidak ada overlay putih.
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal awal (hero & navbar) ---------- */
  root.dataset.phase = 'KONTRIBUTOR_REVEAL';

  function startReveal() {
    root.classList.add('is-revealing');
    requestAnimationFrame(function () {
      var anims = (document.getAnimations ? document.getAnimations() : []).map(function (a) {
        return a.finished.catch(function () {});
      });
      Promise.all(anims).then(function () {
        root.classList.add('is-revealed');
        root.classList.remove('is-revealing'); // keadaan akhir = gaya normal
        root.dataset.phase = 'COMPLETED';
      });
    });
  }

  if (window.SastraHandoff && typeof window.SastraHandoff.arrive === 'function') {
    window.SastraHandoff.arrive({
      imageUrl: '../../assets/image/gateway_background.png',
      onReveal: startReveal,
    });
  } else {
    // handoff.js gagal dimuat: tetap tampilkan halaman
    root.classList.add('is-revealed');
  }

  /* ---------- Reveal saat gulir ---------- */
  var items = document.querySelectorAll('.sr, .timeline');
  if (!reduceMotion && 'IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    // jeda berjenjang untuk saudara sekelompok (daftar)
    document.querySelectorAll('.prose, .forms, .pillars, .timeline').forEach(function (group) {
      group.querySelectorAll(':scope > .sr').forEach(function (el, i) {
        el.style.setProperty('--d', (i * 90) + 'ms');
      });
    });

    root.classList.add('sr-ready');
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Navbar ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false); });

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();