(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var toggle = $('nav-toggle');
  toggle.addEventListener('click', function () {
    var buka = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(buka));
    $('nav-menu').classList.toggle('is-open', buka);
  });
  /* Ilustrasi rak: digambar sekali, tanpa file gambar */
  var warna = ['#6e4a96', '#d9769d', '#c97f7a', '#cf7a30', '#4f8d8c', '#5b70c4', '#8a73a8'];
  var isi = '';
  function kotak(x, y, l, t, f) {
    isi += '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + t + '" rx="2" fill="' + f + '"/>';
  }
  for (var baris = 0; baris < 4; baris++) {
    var dasar = 165 + baris * 175, x = 70, i = baris * 3;
    while (x < 680) {
      var l = 22 + (i * 7) % 19, t = 92 + (i * 29) % 52;
      if (i % 13 === 8) {
        for (var n = 0; n < 3; n++) kotak(x + n * 5, dasar - 22 * (n + 1), 90 - n * 10, 20, warna[(i + n) % 7]);
        x += 96;
      } else {
        kotak(x, dasar - t, l, t, warna[i % 7]);
        kotak(x, dasar - t + 14, l, 5, '#ffffff');
        kotak(x, dasar - 22, l, 5, '#2f4a46');
        x += l + 3;
      }
      i++;
    }
    kotak(0, dasar, 700, 18, '#a2b4ad');
  }
  /* tepi krem bergelombang */
  isi += '<path fill="#ffffff" d="M0 0H90C170 90 10 190 60 300S150 470 55 560 80 660 120 700H0Z"/>';
  $('rak').innerHTML = '<svg viewBox="0 0 700 700" preserveAspectRatio="xMinYMid slice">' + isi + '</svg>';
})();