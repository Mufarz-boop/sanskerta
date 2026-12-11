(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  $('nav-toggle').onclick = function () {
    this.setAttribute('aria-expanded', String($('nav-menu').classList.toggle('is-open')));
  };

  var MAHAVARGA = ['Alam dan Lingkungan', 'Makhluk Hidup', 'Tubuh dan Anatomi', 'Pikiran dan Kejiwaan',
    'Perasaan dan Emosi', 'Masyarakat dan Hubungan Sosial', 'Keluarga dan Kekerabatan', 'Manusia dan Identitas',
    'Agama, Kepercayaan, dan Moralitas', 'Pengetahuan dan Pendidikan', 'Seni dan Kebudayaan', 'Bahasa dan Komunikasi',
    'Waktu dan Periode', 'Tempat dan Geografi', 'Benda dan Material', 'Tindakan dan Aktivitas',
    'Bilangan dan Kuantitas', 'Sifat dan Karakteristik', 'Hubungan dan Keterkaitan', 'Konsep dan Filosofi'];
  var WARNA = ['#6e4a96', '#b8517a', '#c0716a', '#c4722a', '#35706f', '#4a5cab', '#735a93'];
  var HURUF = ['अ', 'आ', 'इ', 'उ', 'ए', 'ओ', 'क', 'ग', 'च', 'ज', 'त', 'द', 'न', 'प', 'म', 'य', 'र', 'ल', 'व', 'स'];

  // Empat rak, masing-masing lima buku
  var baris;
  MAHAVARGA.forEach(function (nama, i) {
    if (i % 5 === 0) {
      baris = document.createElement('div');
      baris.className = 'baris';
      $('rak').appendChild(baris);
    }
    var a = document.createElement('a');
    a.className = 'buku';
    a.href = 'kosakata.html?mahavarga=M-' + String(i + 1).padStart(3, '0');
    a.setAttribute('aria-label', nama);
    a.textContent = HURUF[i];
    a.style.backgroundColor = WARNA[i % WARNA.length];
    a.style.height = 68 + (i * 17) % 30 + '%';
    a.onmouseenter = a.onfocus = function () { $('plakat').textContent = nama; };
    baris.appendChild(a);
  });

  // Aksara yang melayang seperti debu cahaya
  for (var n = 0; n < 18; n++) {
    var s = document.createElement('span');
    s.className = 'debu';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = HURUF[(n * 7) % HURUF.length];
    s.style.left = (n * 37) % 100 + '%';
    s.style.fontSize = 14 + (n * 11) % 22 + 'px';
    s.style.animationDuration = 14 + (n * 5) % 13 + 's';
    s.style.animationDelay = -(n * 3) + 's';
    document.body.appendChild(s);
  }
})();