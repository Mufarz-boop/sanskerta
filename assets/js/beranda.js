/* ==========================================================
   SASTRA — Beranda (logika halaman)
   Transisi masuk dari Gateway diurus handoff.js; di sini hanya
   memulai Phase 06 dan fungsi halaman (navbar).
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- PHASE 06 — Beranda Reveal ---------- */
  root.dataset.phase = 'BERANDA_REVEAL';

  function startReveal() {
    root.classList.add('is-revealing');
    // tandai COMPLETED setelah seluruh animasi masuk selesai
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

  window.SastraHandoff.arrive({
    imageUrl: '../../assets/image/gateway_background.png',
    onReveal: startReveal,
  });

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

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();