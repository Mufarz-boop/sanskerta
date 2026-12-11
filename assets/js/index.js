// SASTRA — Gateway
// Klik "Mulai Menjelajah" → fade out → menuju halaman Beranda.

(function () {
  const button = document.getElementById("btn-mulai");
  if (!button) return;

  const FADE_MS = 600;

  button.addEventListener("click", function (event) {
    // Biarkan ctrl/cmd/shift-click membuka tab baru seperti biasa
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

    event.preventDefault();
    const target = button.getAttribute("href");

    document.body.classList.add("is-leaving");
    setTimeout(function () { window.location.href = target; }, FADE_MS);
  });

  // Saat kembali lewat tombol Back (bfcache), pastikan halaman tampil lagi
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) document.body.classList.remove("is-leaving");
  });
})();