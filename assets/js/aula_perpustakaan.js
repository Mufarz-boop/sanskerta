(function () {
  'use strict';

  /* Isi dengan data asli. Bentuk:
     { kata, kelas, makna, maha: 'M-001', upa: 'Nama Upavarga', pilihan: true, url: '' } */
  var ENTRI = [];

  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), maha = $('maha'), upa = $('upa'), hasil = $('hasil');
  var bays = document.querySelectorAll('.bay');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lenis = null;

  function el(tag, teks, induk) {
    var n = document.createElement(tag);
    n.textContent = teks;
    induk.appendChild(n);
    return n;
  }
  function kartu(e, induk) {
    var a = el('article', '', induk);
    el('h3', e.kata, a);
    if (e.kelas) el('p', e.kelas, a);
    el('p', e.makna, a);
    el('p', maha.querySelector('[value="' + e.maha + '"]').textContent, a);
    if (e.url) el('a', 'Lihat detail ' + e.kata, a).href = e.url;
  }
  function saring() {
    var kata = q.value.trim().toLowerCase();
    var cocok = ENTRI.filter(function (e) {
      return e.kata.toLowerCase().indexOf(kata) > -1 &&
        (!maha.value || e.maha === maha.value) && (!upa.value || e.upa === upa.value);
    });
    bays.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === maha.value)); });
    hasil.textContent = '';
    cocok.forEach(function (e) { kartu(e, hasil); });
    if (cocok.length) return;
    var nama = maha.value ? maha.selectedOptions[0].textContent : '';
    el('p', !ENTRI.length
      ? (nama ? nama + ': Upavarga dan entri kosakata sedang disusun.' : 'Entri kosakata sedang disusun.')
      : 'Tidak ada kata yang cocok. Ubah kata kunci atau hapus filter.', hasil);
  }
  function isiUpa() {
    var daftar = ENTRI.filter(function (e) { return e.upa && (!maha.value || e.maha === maha.value); })
      .map(function (e) { return e.upa; })
      .filter(function (v, i, a) { return a.indexOf(v) === i; });
    upa.textContent = '';
    el('option', daftar.length ? 'Semua' : 'Belum tersedia', upa).value = '';
    daftar.forEach(function (v) { el('option', v, upa).value = v; });
    upa.disabled = !daftar.length;
  }
  function gulir(target) {
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  q.addEventListener('input', saring);
  upa.addEventListener('change', saring);
  maha.addEventListener('change', function () { isiUpa(); saring(); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('form').addEventListener('reset', function () { setTimeout(function () { isiUpa(); saring(); }); });
  bays.forEach(function (b) {
    b.addEventListener('click', function () {
      maha.value = b.dataset.id;
      isiUpa(); saring(); gulir($('eksplorasi'));
    });
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--x', (e.clientX - r.left) + 'px');
      b.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });
  document.querySelector('a[href="#koleksi"]').addEventListener('click', function (e) {
    e.preventDefault(); gulir($('koleksi'));
  });

  isiUpa();
  var pilihan = ENTRI.filter(function (e) { return e.pilihan; });
  if (pilihan.length) {
    $('pilihan').textContent = '';
    pilihan.forEach(function (e) { kartu(e, $('pilihan')); });
  }

  var toggle = $('nav-toggle');
  toggle.addEventListener('click', function () {
    var buka = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(buka));
    $('nav-menu').classList.toggle('is-open', buka);
  });
  function navScroll() { $('nav').classList.toggle('is-scrolled', scrollY > 12); }
  addEventListener('scroll', navScroll, { passive: true });
  navScroll();

  var scene = $('spline').dataset.scene;
  if (scene && innerWidth > 820 && !reduce) {
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://cdn.jsdelivr.net/npm/@splinetool/viewer@1.9.48/build/spline-viewer.js';
    document.head.appendChild(s);
    el('spline-viewer', '', $('spline')).setAttribute('url', scene);
  }

  /* Animasi: tanpa library, halaman tetap utuh */
  if (reduce) return;
  if (window.Lenis) {
    lenis = new window.Lenis();
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
  }
  if (!window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  if (lenis) lenis.on('scroll', window.ScrollTrigger.update);

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.pintu__bg', { scale: 1.12, opacity: 0, duration: 1.8 })
    .from('.pintu__lengkung', { scaleY: 0, transformOrigin: 'bottom', duration: 1.2 }, 0.2)
    .from('.hero__inner > *', { y: 32, opacity: 0, stagger: 0.15, duration: 0.9 }, 0.5);
  gsap.to('.pintu__bg', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.pintu', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.utils.toArray('.muncul').forEach(function (n) {
    gsap.from(n, { y: 40, opacity: 0, duration: 1, scrollTrigger: { trigger: n, start: 'top 85%', once: true } });
  });
  gsap.set('.galeri li', { y: 48, opacity: 0 });
  window.ScrollTrigger.batch('.galeri li', { start: 'top 90%', once: true, onEnter: function (batch) {
    gsap.to(batch, { y: 0, opacity: 1, stagger: 0.09, duration: 0.8 });
  } });
})();