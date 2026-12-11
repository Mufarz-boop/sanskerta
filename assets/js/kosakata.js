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
    ["M-009", "Agama, Kepercayaan, dan Moralitas"],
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
  var UPAVARGA = [
    {"kode": "M-001-U01", "maha": "M-001", "nama": "Langit dan Angkasa"},
    {"kode": "M-006-U01", "maha": "M-006", "nama": "Kelompok Masyarakat"},
    {"kode": "M-011-U01", "maha": "M-011", "nama": "Seni Musik"},
    {"kode": "M-016-U01", "maha": "M-016", "nama": "Aktivitas Fisik"},
    {"kode": "M-001-U02", "maha": "M-001", "nama": "Benda Langit"},
    {"kode": "M-006-U02", "maha": "M-006", "nama": "Organisasi Sosial"},
    {"kode": "M-011-U02", "maha": "M-011", "nama": "Seni Tari dan Gerak"},
    {"kode": "M-016-U02", "maha": "M-016", "nama": "Aktivitas Pekerjaan"},
    {"kode": "M-001-U03", "maha": "M-001", "nama": "Cuaca dan Iklim"},
    {"kode": "M-006-U03", "maha": "M-006", "nama": "Struktur Masyarakat"},
    {"kode": "M-011-U03", "maha": "M-011", "nama": "Seni Rupa dan Visual"},
    {"kode": "M-016-U03", "maha": "M-016", "nama": "Aktivitas Rumah Tangga"},
    {"kode": "M-001-U04", "maha": "M-001", "nama": "Air Alam"},
    {"kode": "M-006-U04", "maha": "M-006", "nama": "Kehidupan Bermasyarakat"},
    {"kode": "M-011-U04", "maha": "M-011", "nama": "Seni Pertunjukan"},
    {"kode": "M-016-U04", "maha": "M-016", "nama": "Aktivitas Perjalanan"},
    {"kode": "M-001-U05", "maha": "M-001", "nama": "Api dan Panas Alam"},
    {"kode": "M-006-U05", "maha": "M-006", "nama": "Adat dan Norma Sosial"},
    {"kode": "M-011-U05", "maha": "M-011", "nama": "Seni Sastra"},
    {"kode": "M-016-U05", "maha": "M-016", "nama": "Aktivitas Interaksi"},
    {"kode": "M-001-U06", "maha": "M-001", "nama": "Tanah dan Unsur Alam"},
    {"kode": "M-006-U06", "maha": "M-006", "nama": "Konflik dan Kerja Sama Sosial"},
    {"kode": "M-011-U06", "maha": "M-011", "nama": "Kerajinan dan kriya"},
    {"kode": "M-016-U06", "maha": "M-016", "nama": "Aktivitas Produksi dan Penciptaan"},
    {"kode": "M-001-U07", "maha": "M-001", "nama": "Fenomena Alam"},
    {"kode": "M-006-U07", "maha": "M-006", "nama": "Pemerintahan dan Administrasi Sosial"},
    {"kode": "M-011-U07", "maha": "M-011", "nama": "Tradisi dan Warisan Budaya"},
    {"kode": "M-016-U07", "maha": "M-016", "nama": "Aktivitas Perubahan dan Transformasi"},
    {"kode": "M-011-U08", "maha": "M-011", "nama": "Estetika dan Keindahan Seni"},
    {"kode": "M-016-U08", "maha": "M-016", "nama": "Aktivitas Istirahat dan Rekreasi"},
    {"kode": "M-016-U09", "maha": "M-016", "nama": "Aktivitas Perawatan dan Pemeliharaan"},
    {"kode": "M-002-U01", "maha": "M-002", "nama": "Hewan Mamalia"},
    {"kode": "M-007-U01", "maha": "M-007", "nama": "Orang Tua"},
    {"kode": "M-002-U02", "maha": "M-002", "nama": "Burung"},
    {"kode": "M-007-U02", "maha": "M-007", "nama": "Anak dan Keturunan"},
    {"kode": "M-012-U01", "maha": "M-012", "nama": "Bahasa dan Dialek"},
    {"kode": "M-002-U03", "maha": "M-002", "nama": "Reptil dan Amfibi"},
    {"kode": "M-007-U03", "maha": "M-007", "nama": "Saudara Kandung"},
    {"kode": "M-012-U02", "maha": "M-012", "nama": "Ucapan dan Tuturan"},
    {"kode": "M-017-U01", "maha": "M-017", "nama": "Bilangan Dasar"},
    {"kode": "M-002-U04", "maha": "M-002", "nama": "Ikan dan Hewan Air"},
    {"kode": "M-007-U04", "maha": "M-007", "nama": "Kakek dan Nenek"},
    {"kode": "M-012-U03", "maha": "M-012", "nama": "Tulisan dan Huruf"},
    {"kode": "M-017-U02", "maha": "M-017", "nama": "Bilangan Urutan"},
    {"kode": "M-002-U05", "maha": "M-002", "nama": "Serangga dan Hewan Kecil"},
    {"kode": "M-007-U05", "maha": "M-007", "nama": "Kerabat Keluarga"},
    {"kode": "M-012-U04", "maha": "M-012", "nama": "Kata dan Kosakata"},
    {"kode": "M-017-U03", "maha": "M-017", "nama": "Bilangan Pecahan"},
    {"kode": "M-002-U06", "maha": "M-002", "nama": "Tumbuhan"},
    {"kode": "M-007-U06", "maha": "M-007", "nama": "Hubungan Perkawinan"},
    {"kode": "M-012-U05", "maha": "M-012", "nama": "Tata Bahasa"},
    {"kode": "M-017-U04", "maha": "M-017", "nama": "Bilangan Kelipatan"},
    {"kode": "M-002-U07", "maha": "M-002", "nama": "Organisme Kecil"},
    {"kode": "M-007-U07", "maha": "M-007", "nama": "Garis Keturunan"},
    {"kode": "M-012-U06", "maha": "M-012", "nama": "Komunikasi Lisan"},
    {"kode": "M-017-U05", "maha": "M-017", "nama": "Jumlah dan Banyaknya"},
    {"kode": "M-002-U08", "maha": "M-002", "nama": "Kehidupan dan Pertumbuhan"},
    {"kode": "M-012-U07", "maha": "M-012", "nama": "Komunikasi Tertulis"},
    {"kode": "M-017-U06", "maha": "M-017", "nama": "Ukuran dan Besaran"},
    {"kode": "M-012-U08", "maha": "M-012", "nama": "Makna dan Penafsiran Bahasa"},
    {"kode": "M-017-U07", "maha": "M-017", "nama": "Perhitungan dan Operasi Aritmetika"},
    {"kode": "M-008-U01", "maha": "M-008", "nama": "Individu dan Pribadi"},
    {"kode": "M-017-U08", "maha": "M-017", "nama": "Perbandingan Kuantitatif"},
    {"kode": "M-003-U01", "maha": "M-003", "nama": "Kepala dan Wajah"},
    {"kode": "M-008-U02", "maha": "M-008", "nama": "Identitas Personal"},
    {"kode": "M-003-U02", "maha": "M-003", "nama": "Anggota Gerak"},
    {"kode": "M-008-U03", "maha": "M-008", "nama": "Nama dan Penamaan"},
    {"kode": "M-013-U01", "maha": "M-013", "nama": "Satuan Waktu"},
    {"kode": "M-003-U03", "maha": "M-003", "nama": "Organ Dalam"},
    {"kode": "M-008-U04", "maha": "M-008", "nama": "Jenis dan Kelompok Manusia"},
    {"kode": "M-013-U02", "maha": "M-013", "nama": "Bagian Hari"},
    {"kode": "M-018-U01", "maha": "M-018", "nama": "Warna"},
    {"kode": "M-003-U04", "maha": "M-003", "nama": "Sistem Tubuh"},
    {"kode": "M-008-U05", "maha": "M-008", "nama": "Usia dan Tahapan Kehidupan"},
    {"kode": "M-013-U03", "maha": "M-013", "nama": "Hari dan Pekan"},
    {"kode": "M-018-U02", "maha": "M-018", "nama": "Bentuk dan Wujud"},
    {"kode": "M-003-U05", "maha": "M-003", "nama": "Tulang dan Otot"},
    {"kode": "M-008-U06", "maha": "M-008", "nama": "Status dan Kedudukan Personal"},
    {"kode": "M-013-U04", "maha": "M-013", "nama": "Bulan dan Tahun"},
    {"kode": "M-018-U03", "maha": "M-018", "nama": "Tekstur dan Permukaan"},
    {"kode": "M-003-U06", "maha": "M-003", "nama": "Indra dan Persepsi Fisik"},
    {"kode": "M-008-U07", "maha": "M-008", "nama": "Karakter dan Kepribadian"},
    {"kode": "M-013-U05", "maha": "M-013", "nama": "Musim dan Siklus Tahunan"},
    {"kode": "M-018-U04", "maha": "M-018", "nama": "Ukuran dan Dimensi Fisik"},
    {"kode": "M-003-U07", "maha": "M-003", "nama": "Fungsi dan Kondisi Tubuh"},
    {"kode": "M-013-U06", "maha": "M-013", "nama": "Masa dan Zaman"},
    {"kode": "M-018-U05", "maha": "M-018", "nama": "Kualitas dan Mutu"},
    {"kode": "M-013-U07", "maha": "M-013", "nama": "Durasi dan Keberlangsungan"},
    {"kode": "M-018-U06", "maha": "M-018", "nama": "Karakteristik Fisik"},
    {"kode": "M-009-U01", "maha": "M-009", "nama": "Ketuhanan dan Keilahian"},
    {"kode": "M-013-U08", "maha": "M-013", "nama": "Urutan dan Kronologi"},
    {"kode": "M-018-U07", "maha": "M-018", "nama": "Sifat dan Watak Umum"},
    {"kode": "M-004-U01", "maha": "M-004", "nama": "Pikiran dan Pemikiran"},
    {"kode": "M-009-U02", "maha": "M-009", "nama": "Kepercayaan dan Keyakinan"},
    {"kode": "M-018-U08", "maha": "M-018", "nama": "Keadaan dan Kondisi"},
    {"kode": "M-004-U02", "maha": "M-004", "nama": "Ingatan dan Memori"},
    {"kode": "M-009-U03", "maha": "M-009", "nama": "Spiritualitas"},
    {"kode": "M-004-U03", "maha": "M-004", "nama": "Penalaran dan Logika"},
    {"kode": "M-009-U04", "maha": "M-009", "nama": "Ritual dan Ibadah"},
    {"kode": "M-014-U01", "maha": "M-014", "nama": "Daratan dan Bentang Alam"},
    {"kode": "M-004-U04", "maha": "M-004", "nama": "Pemahaman dan Pengertian"},
    {"kode": "M-009-U05", "maha": "M-009", "nama": "Kitab dan Ajaran Keagamaan"},
    {"kode": "M-014-U02", "maha": "M-014", "nama": "Perairan Geografis"},
    {"kode": "M-019-U01", "maha": "M-019", "nama": "Kepemilikan dan Penguasaan"},
    {"kode": "M-004-U05", "maha": "M-004", "nama": "Kesadaran dan Persepsi Mental"},
    {"kode": "M-009-U06", "maha": "M-009", "nama": "Moral dan Etika"},
    {"kode": "M-014-U03", "maha": "M-014", "nama": "Wilayah dan Kawasan"},
    {"kode": "M-019-U02", "maha": "M-019", "nama": "Persamaan dan Kesamaan"},
    {"kode": "M-004-U06", "maha": "M-004", "nama": "Imajinasi dan Kreativitas Mental"},
    {"kode": "M-009-U07", "maha": "M-009", "nama": "Hukum dan Prinsip Keagamaan"},
    {"kode": "M-014-U04", "maha": "M-014", "nama": "Negara dan Pembagian Teritorial"},
    {"kode": "M-019-U03", "maha": "M-019", "nama": "Perbedaan dan Pertentangan"},
    {"kode": "M-004-U07", "maha": "M-004", "nama": "Kehendak dan Pengambilan Keputusan"},
    {"kode": "M-009-U08", "maha": "M-009", "nama": "Kehidupan Setelah Kematian"},
    {"kode": "M-014-U05", "maha": "M-014", "nama": "Permukiman dan Kota"},
    {"kode": "M-019-U04", "maha": "M-019", "nama": "Sebab dan Akibat"},
    {"kode": "M-014-U06", "maha": "M-014", "nama": "Bangunan dan Ruang"},
    {"kode": "M-019-U05", "maha": "M-019", "nama": "Ketergantungan dan Keterhubungan"},
    {"kode": "M-014-U07", "maha": "M-014", "nama": "Arah dan Posisi Geografis"},
    {"kode": "M-019-U06", "maha": "M-019", "nama": "Bagian dan Keseluruhan"},
    {"kode": "M-005-U01", "maha": "M-005", "nama": "Kebahagiaan dan Kegembiraan"},
    {"kode": "M-010-U01", "maha": "M-010", "nama": "Ilmu Pengetahuan"},
    {"kode": "M-014-U08", "maha": "M-014", "nama": "Jarak dan Letak"},
    {"kode": "M-019-U07", "maha": "M-019", "nama": "Asal dan Sumber"},
    {"kode": "M-005-U02", "maha": "M-005", "nama": "Kesedihan dan Kedukaan"},
    {"kode": "M-010-U02", "maha": "M-010", "nama": "Pendidikan dan Pembelajaran"},
    {"kode": "M-019-U08", "maha": "M-019", "nama": "Perbandingan dan Proporsi Relasional"},
    {"kode": "M-005-U03", "maha": "M-005", "nama": "Kemarahan dan Kebencian"},
    {"kode": "M-010-U03", "maha": "M-010", "nama": "Pengajaran dan Pengajar"},
    {"kode": "M-019-U09", "maha": "M-019", "nama": "Urutan dan Susunan Relasional"},
    {"kode": "M-005-U04", "maha": "M-005", "nama": "Ketakutan dan Kecemasan"},
    {"kode": "M-010-U04", "maha": "M-010", "nama": "Peserta Didik dan Pelajar"},
    {"kode": "M-015-U01", "maha": "M-015", "nama": "Benda Rumah Tangga"},
    {"kode": "M-005-U05", "maha": "M-005", "nama": "Kasih Sayang dan Cinta"},
    {"kode": "M-010-U05", "maha": "M-010", "nama": "Penelitian dan Penyelidikan"},
    {"kode": "M-015-U02", "maha": "M-015", "nama": "Peralatan dan Perkakas"},
    {"kode": "M-005-U06", "maha": "M-005", "nama": "Keberanian dan Kepercayaan Diri"},
    {"kode": "M-010-U06", "maha": "M-010", "nama": "Buku dan Sumber Pembelajaran"},
    {"kode": "M-015-U03", "maha": "M-015", "nama": "Pakaian dan Perlengkapan Busana"},
    {"kode": "M-020-U01", "maha": "M-020", "nama": "Eksistensi dan Keberadaan"},
    {"kode": "M-005-U07", "maha": "M-005", "nama": "Ketenangan dan Kedamaian Batin"},
    {"kode": "M-010-U07", "maha": "M-010", "nama": "Kemampuan dan Keterampilan Intelektual"},
    {"kode": "M-015-U04", "maha": "M-015", "nama": "Perhiasan dan Aksesori"},
    {"kode": "M-020-U02", "maha": "M-020", "nama": "Hakikat dan Esensi"},
    {"kode": "M-005-U08", "maha": "M-005", "nama": "Keinginan dan Kerinduan"},
    {"kode": "M-015-U05", "maha": "M-015", "nama": "Bahan dan Material"},
    {"kode": "M-020-U03", "maha": "M-020", "nama": "Realitas dan Kenyataan"},
    {"kode": "M-015-U06", "maha": "M-015", "nama": "Wadah dan Tempat Penyimpanan"},
    {"kode": "M-020-U04", "maha": "M-020", "nama": "Kebenaran dan Kepalsuan"},
    {"kode": "M-015-U07", "maha": "M-015", "nama": "Kendaraan dan Alat Transportasi"},
    {"kode": "M-020-U05", "maha": "M-020", "nama": "Kebebasan dan Kehendak"},
    {"kode": "M-015-U08", "maha": "M-015", "nama": "Senjata dan Perlengkapan Pertahanan"},
    {"kode": "M-020-U06", "maha": "M-020", "nama": "Prinsip dan Asas"},
    {"kode": "M-015-U09", "maha": "M-015", "nama": "Barang dan Kepemilikan Fisik"},
    {"kode": "M-020-U07", "maha": "M-020", "nama": "Identitas dan Kesadaran Eksistensial"},
    {"kode": "M-020-U08", "maha": "M-020", "nama": "Ruang dan Dimensi Abstrak"},
    {"kode": "M-020-U09", "maha": "M-020", "nama": "Konsep Metafisika"},
    {"kode": "M-020-U10", "maha": "M-020", "nama": "Teori dan Pemikiran Filosofis"}
  ];
  /* TAMBAH KATA DI SINI. Salin contoh tanpa tanda //, pisahkan dengan koma. */
  var ENTRI = [
    // { jenis: 'Sanskerta', kata: 'sūrya', makna: 'matahari', kelas: 'Nomina', gender: 'Maskulin', maha: 'M-001', upa: 'M-001-U02' },
    // { jenis: 'Diksi', kata: 'renjana', makna: 'rasa hati yang kuat' },
  ];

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
      return (e.kata + ' ' + (e.makna || '')).toLocaleLowerCase('id').indexOf(kata) > -1 &&
        (!$('jenis').value || e.jenis === $('jenis').value) &&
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
    $('jenis').addEventListener('change', tampil);
    upa.addEventListener('change', tampil);
    kelas.addEventListener('change', tampil);
    maha.addEventListener('change', function () { isiUpa(); tampil(); });
    $('form').addEventListener('submit', function (e) { e.preventDefault(); });
    $('form').addEventListener('reset', function (e) {
      e.preventDefault();
      q.value = maha.value = kelas.value = $('jenis').value = '';
      isiUpa();
      tampil();
    });
  } catch (err) {
    console.error(err);
    pesan('Data gagal dimuat.', 'Muat ulang halaman. Kalau masih gagal, periksa format data di kosakata.js.');
  }
})();