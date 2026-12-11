/* ==========================================================
   SASTRA — Ensiklopedia (logika halaman gerbang)
   Mekanisme dasar sama dengan Tentang: handoff.js menangani transisi
   dari Gateway (bila ada); di sini hanya reveal hero, reveal saat gulir,
   navbar, dan pemeriksaan ringan atas rute perpustakaan utama.
   Tidak ada pencarian, filter, modal, atau pagination (bukan lingkup halaman ini).
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal awal (hero & navbar) ---------- */
  root.dataset.phase = 'ENSIKLOPEDIA_REVEAL';

  function startReveal() {
    root.classList.add('is-revealing');
    requestAnimationFrame(function () {
      var anims = (document.getAnimations ? document.getAnimations() : []).map(function (a) {
        return a.finished.catch(function () {});
      });
      Promise.all(anims).then(function () {
        root.classList.add('is-revealed');
        root.classList.remove('is-revealing');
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
    root.classList.add('is-revealed');
  }

  /* ---------- Reveal saat gulir ---------- */
  var items = document.querySelectorAll('.sr');
  if (!reduceMotion && 'IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    // jeda berjenjang untuk saudara sekelompok; katalog diberi ritme dua kolom
    document.querySelectorAll('.tingkat, .jalan').forEach(function (group) {
      group.querySelectorAll(':scope > .sr').forEach(function (el, i) {
        el.style.setProperty('--d', (i * 110) + 'ms');
      });
    });
    document.querySelectorAll('.koleksi').forEach(function (group) {
      group.querySelectorAll(':scope > .sr').forEach(function (el, i) {
        el.style.setProperty('--d', ((i % 2) * 90) + 'ms');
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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false); });

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Smooth scroll untuk tautan jangkar (#sistem) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
    });
  });

  /* ---------- Gerbang: periksa rute perpustakaan utama ----------
     Kedua tombol (hero & penutup) menuju ../ensiklopedia/index.html.
     Bila server memastikan rute itu belum ada (404/410), tombol tidak
     membawa pengunjung ke halaman galat; sebuah pesan jujur ditampilkan.
     Bila pemeriksaan tidak bisa dilakukan (mis. dibuka via file://),
     tautan dibiarkan bekerja seperti biasa. */
  var gates = document.querySelectorAll('[data-gerbang]');
  var infos = document.querySelectorAll('.gerbang__info');
  var routeMissing = false;

  function showInfo(text) {
    infos.forEach(function (el) { el.textContent = text; });
  }

  if (gates.length && /^https?:$/.test(location.protocol) && window.fetch) {
    var url = gates[0].href;
    fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
      if (res.status === 404 || res.status === 410) routeMissing = true;
    }).catch(function () { /* tidak dapat diperiksa: biarkan tautan normal */ });
  }

  gates.forEach(function (gate) {
    gate.addEventListener('click', function (e) {
      if (!routeMissing) return;
      e.preventDefault();
      showInfo('Perpustakaan utama sedang disiapkan dan belum dapat dimasuki. Silakan kembali lagi nanti.');
    });
  });
})();