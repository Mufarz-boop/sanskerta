/* Daftar mengikuti pages/landing_page/ensiklopedia.html */
(function () {
  'use strict';
  var DATA = [
    ["M-001", "Alam dan Lingkungan", "Kata-kata yang berkaitan dengan alam, unsur-unsurnya, dan lingkungan tempat makhluk hidup berada."],
    ["M-002", "Makhluk Hidup", "Kosakata mengenai ragam makhluk hidup di sekitar manusia."],
    ["M-003", "Tubuh dan Anatomi", "Kata untuk menyebut bagian-bagian tubuh dan susunannya."],
    ["M-004", "Pikiran dan Kejiwaan", "Kosakata tentang cara berpikir, kesadaran, dan keadaan batin."],
    ["M-005", "Perasaan dan Emosi", "Kata-kata untuk menyebut rasa dan gejolak batin."],
    ["M-006", "Masyarakat dan Hubungan Sosial", "Kosakata mengenai kehidupan bersama dan hubungan antarmanusia."],
    ["M-007", "Keluarga dan Kekerabatan", "Kata-kata yang menamai ikatan dalam keluarga dan kerabat."],
    ["M-008", "Manusia dan Identitas", "Kosakata tentang diri manusia dan jati dirinya."],
    ["M-009", "Agama, Kepercayan, dan Moralitas", "Kata-kata yang bertalian dengan keyakinan, ajaran, dan nilai moral."],
    ["M-010", "Pengetahuan dan Pendidikan", "Kosakata mengenai ilmu, belajar, dan pengajaran."],
    ["M-011", "Seni dan Kebudayaan", "Kata-kata dari dunia seni dan kebudayaan."],
    ["M-012", "Bahasa dan Komunikasi", "Kosakata tentang bahasa itu sendiri dan cara manusia berkomunikasi."],
    ["M-013", "Waktu dan Periode", "Kata-kata penanda waktu dan rentang masa."],
    ["M-014", "Tempat dan Geografi", "Kosakata mengenai tempat, wilayah, dan bentang bumi."],
    ["M-015", "Benda dan Material", "Kata untuk menyebut benda dan bahan pembentuknya."],
    ["M-016", "Tindakan dan Aktivitas", "Kosakata tentang perbuatan dan kegiatan manusia."],
    ["M-017", "Bilangan dan Kuantitas", "Kata-kata yang menyatakan bilangan, jumlah, dan ukuran."],
    ["M-018", "Sifat dan Karakteristik", "Kosakata untuk menggambarkan sifat dan ciri."],
    ["M-019", "Hubungan dan Keterkaitan", "Kata-kata yang menyatakan pertalian antara satu hal dan hal lainnya."],
    ["M-020", "Konsep dan Filosofi", "Kosakata tentang gagasan abstrak dan pemikiran mendasar."]
  ];
  var $ = function (id) { return document.getElementById(id); };

  var buku = DATA.map(function (d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'buku';
    var nama = document.createElement('span');
    nama.textContent = d[1];
    var kode = document.createElement('small');
    kode.textContent = d[0].slice(2);
    b.append(nama, kode);
    b.addEventListener('click', function () { pilih(d, b); });
    $('rak').appendChild(b);
    return b;
  });

  function pilih(d, el) {
    buku.forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
    $('kode').textContent = d[0];
    $('nama').textContent = d[1];
    $('desk').textContent = d[2];
  }
  pilih(DATA[0], buku[0]);

  $('cari').addEventListener('input', function () {
    var q = this.value.trim().toLowerCase();
    var cocok = [];
    DATA.forEach(function (d, i) {
      buku[i].hidden = d.join(' ').toLowerCase().indexOf(q) === -1;
      if (!buku[i].hidden) cocok.push(i);
    });
    $('kosong').hidden = cocok.length > 0;
    if (cocok.length) pilih(DATA[cocok[0]], buku[cocok[0]]);
  });

  var toggle = $('nav-toggle');
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    $('nav-menu').classList.toggle('is-open', open);
  });
  window.addEventListener('scroll', function () {
    $('nav').classList.toggle('is-scrolled', window.scrollY > 12);
  }, { passive: true });
})();