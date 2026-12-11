/* ==========================================================
   SASTRA — Handoff (sisi PENERIMA transisi Gateway → Beranda)

   Dimuat SINKRON di <head> halaman tujuan, sebelum CSS dipakai, supaya
   kelas `from-gateway` terpasang sebelum paint pertama. Dengan begitu
   layar putih dari Gateway langsung tersambung tanpa kedipan.

   Akses langsung ke Beranda (tanpa flag) → tidak ada overlay.
   Logika ini sengaja dipisah dari beranda.js (logika halaman).
   ========================================================== */
(function () {
  'use strict';

  var KEY = 'sastra:handoff';
  var MAX_AGE = 10000; // flag lebih tua dari ini dianggap basi
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('js');

  /* Baca & hapus flag (sekali pakai) */
  function consumeFlag() {
    var t = 0;
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) { t = JSON.parse(raw).t || 0; sessionStorage.removeItem(KEY); }
    } catch (e) { /* storage diblokir */ }
    var name = String(window.name || '');
    if (name.indexOf(KEY + ':') === 0) {
      t = t || parseInt(name.split(':')[2], 10) || 0;
      window.name = '';
    }
    return t > 0 && Date.now() - t < MAX_AGE;
  }

  var active = consumeFlag() && !reduceMotion;
  if (active) root.classList.add('from-gateway');

  function whenReady(imageUrl) {
    var tasks = [];
    if (document.fonts && document.fonts.ready) tasks.push(document.fonts.ready);
    if (imageUrl) {
      tasks.push(new Promise(function (res) {
        var img = new Image();
        img.onload = img.onerror = res;
        img.src = imageUrl;
      }));
    }
    // batas aman: jangan tertahan selamanya bila jaringan lambat
    var cap = new Promise(function (res) { setTimeout(res, 2500); });
    return Promise.race([Promise.all(tasks), cap]);
  }

  /**
   * Redupkan layar putih lalu panggil onReveal() agar Beranda mulai tampil.
   * Mengembalikan Promise yang selesai saat overlay benar-benar hilang.
   */
  window.SastraHandoff = {
    active: active,
    arrive: function (opts) {
      opts = opts || {};
      return whenReady(opts.imageUrl).then(function () {
        if (opts.onReveal) opts.onReveal();
        if (!active) return;
        var overlay = document.querySelector('.handoff');
        if (!overlay) { root.classList.remove('from-gateway'); return; }
        var anim = overlay.animate(
          [{ opacity: 1 }, { opacity: 0.9, offset: 0.12 }, { opacity: 0 }],
          { duration: 1600, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        );
        return anim.finished.then(function () {
          root.classList.remove('from-gateway'); // overlay tidak tertinggal
          anim.cancel();
        });
      });
    },
  };
})();