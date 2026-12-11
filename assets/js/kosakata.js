(function () {
  'use strict';

  /* ===== DATA =====
     MAHAVARGA mengikuti halaman Ensiklopedia.
     UPAVARGA: { kode: 'M-005-U02', maha: 'M-005', nama: '...' }
     ENTRI:    { kata, kelas, makna, gender, maha: 'M-005', upa: 'M-005-U02' }
     Isi dari spreadsheet sumber. Jangan diisi contoh rekaan. */
  var MAHAVARGA = [
    ["M-001", "Alam dan Lingkungan"],
    ["M-002", "Makhluk Hidup"],
    ["M-003", "Tubuh dan Anatomi"],
    ["M-004", "Pikiran dan Kejiwaan"],
    ["M-005", "Perasaan dan Emosi"],
    ["M-006", "Masyarakat dan Hubungan Sosial"],
    ["M-007", "Keluarga dan Kekerabatan"],
    ["M-008", "Manusia dan Identitas"],
    ["M-009", "Agama, Kepercayan, dan Moralitas"],
    ["M-010", "Pengetahuan dan Pendidikan"],
    ["M-011", "Seni dan Kebudayaan"],
    ["M-012", "Bahasa dan Komunikasi"],
    ["M-013", "Waktu dan Periode"],
    ["M-014", "Tempat dan Geografi"],
    ["M-015", "Benda dan Material"],
    ["M-016", "Tindakan dan Aktivitas"],
    ["M-017", "Bilangan dan Kuantitas"],
    ["M-018", "Sifat dan Karakteristik"],
    ["M-019", "Hubungan dan Keterkaitan"],
    ["M-020", "Konsep dan Filosofi"]
  ];
  var UPAVARGA = [];
  var ENTRI = [];

  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), maha = $('maha'), upa = $('upa'), kelas = $('kelas');

  function el(tag, teks, induk) {
    var n = document.createElement(tag);
    n.textContent = teks;
    induk.appendChild(n);
    return n;
  }
  function pilihan(select, daftar, semua) {
    select.textContent = '';
    el('option', daftar.length ? semua : 'Belum tersedia', select).value = '';
    daftar.forEach(function (d) { el('option', d[1], select).value = d[0]; });
    select.disabled = !daftar.length;
  }
  function label(kode) {
    var m = MAHAVARGA.filter(function (x) { return x[0] === kode; })[0];
    var u = UPAVARGA.filter(function (x) { return x.kode === kode; })[0];
    return m ? m[0] + ' — ' + m[1] : u ? u.kode + ' — ' + u.nama : kode;
  }
  function isiUpa() {
    pilihan(upa, UPAVARGA.filter(function (u) { return !maha.value || u.maha === maha.value; })
      .map(function (u) { return [u.kode, u.kode + ' — ' + u.nama]; }), 'Semua Upavarga');
  }
  function pesan(judul, isi) {
    var k = $('kosong');
    k.textContent = '';
    el('h2', judul, k);
    el('p', isi, k);
    k.hidden = false;
  }
  function buka(e) {
    $('d-kata').textContent = e.kata;
    $('d-makna').textContent = e.makna || '';
    var info = $('d-info');
    info.textContent = '';
    [['Kelas kata', e.kelas], ['Mahāvarga', e.maha && label(e.maha)],
     ['Upavarga', e.upa && label(e.upa)], ['Gender gramatikal', e.gender]].forEach(function (b) {
      if (b[1]) { el('dt', b[0], info); el('dd', b[1], info); }
    });
    $('detail').showModal();
  }
  function tampil() {
    var kata = q.value.trim().toLocaleLowerCase('id');
    var cocok = ENTRI.filter(function (e) {
      return e.kata.toLocaleLowerCase('id').indexOf(kata) > -1 &&
        (!maha.value || e.maha === maha.value) &&
        (!upa.value || e.upa === upa.value) &&
        (!kelas.value || e.kelas === kelas.value);
    }).sort(function (a, b) { return a.kata.localeCompare(b.kata, 'id'); });

    $('posisi').textContent = maha.value
      ? 'Mahāvarga: ' + label(maha.value) + (upa.value ? ' · Upavarga: ' + label(upa.value) : '')
      : 'Seluruh koleksi';
    $('jumlah').textContent = cocok.length ? cocok.length + ' kata' : '';
    $('daftar').textContent = '';
    $('kosong').hidden = true;

    cocok.forEach(function (e, i) {
      var li = el('li', '', $('daftar'));
      li.style.setProperty('--i', Math.min(i, 10));
      var b = el('button', '', li);
      b.type = 'button';
      el('strong', e.kata, b);
      var meta = [e.kelas, e.gender, e.maha, e.upa].filter(Boolean).join(' · ');
      if (meta) el('small', meta, b);
      if (e.makna) el('span', e.makna, b);
      b.addEventListener('click', function () { buka(e); });
    });
    if (cocok.length) return;

    var adaDiKategori = ENTRI.some(function (e) {
      return (!maha.value || e.maha === maha.value) && (!upa.value || e.upa === upa.value);
    });
    if (!ENTRI.length) pesan('Koleksi kata untuk bagian ini belum tersedia.', 'Ruang ini sedang menunggu kata-kata untuk mengisinya.');
    else if (!adaDiKategori) pesan('Kategori ini belum memiliki kosakata.', 'Pilih kategori lain atau atur ulang filter.');
    else pesan('Kata belum ditemukan.', 'Periksa ejaan atau atur ulang filter.');
  }

  var toggle = $('toggle');
  toggle.addEventListener('click', function () {
    var open = $('menu').classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  try {
    pilihan(maha, MAHAVARGA.map(function (m) { return [m[0], m[0] + ' — ' + m[1]]; }), 'Semua Mahāvarga');
    var p = new URLSearchParams(location.search);
    var u = UPAVARGA.filter(function (x) { return x.kode === p.get('upavarga'); })[0];
    var m = u ? u.maha : p.get('mahavarga');
    maha.value = MAHAVARGA.some(function (x) { return x[0] === m; }) ? m : '';
    isiUpa();
    if (u) upa.value = u.kode;
    pilihan(kelas, ENTRI.map(function (e) { return e.kelas; })
      .filter(function (v, i, a) { return v && a.indexOf(v) === i; })
      .map(function (v) { return [v, v]; }), 'Semua kelas');
    tampil();

    q.addEventListener('input', tampil);
    upa.addEventListener('change', tampil);
    kelas.addEventListener('change', tampil);
    maha.addEventListener('change', function () { isiUpa(); tampil(); });
    $('form').addEventListener('submit', function (e) { e.preventDefault(); });
    $('form').addEventListener('reset', function (e) {
      e.preventDefault();
      q.value = maha.value = kelas.value = '';
      isiUpa();
      tampil();
    });
  } catch (err) {
    console.error(err);
    pesan('Data gagal dimuat.', 'Muat ulang halaman. Kalau masih gagal, periksa format data di kosakata.js.');
  }
})();