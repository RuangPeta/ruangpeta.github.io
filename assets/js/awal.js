/* Ruang Peta: dijalankan paling awal. Memasang batas keamanan (CSP), memuat konfigurasi pemilik, dan menangani skrip yang gagal dimuat. */
(function () {
  'use strict';
  var web = /^http/.test(location.protocol);
  /* CSP: hanya sumber di daftar ini yang boleh dipakai halaman. Berkas yang dibuka langsung dari folder tidak dibatasi supaya tetap terbaca. */
  if (web) {
    var m = document.createElement('meta');
    m.httpEquiv = 'Content-Security-Policy';
    m.content = [
      "default-src 'none'",
      "script-src 'self' 'sha256-uYpb6FuU0UDGjzsQUJF4WIYqqfTpWDxOfTpFOiv2iPg=' https://unpkg.com/leaflet@1.9.4/ https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com/leaflet@1.9.4/",
      'font-src https://fonts.gstatic.com',
      "img-src 'self' data: blob: https://server.arcgisonline.com",
      "connect-src 'self' https://api.met.no",
      "base-uri 'none'",
      "form-action 'none'"
    ].join('; ');
    document.head.appendChild(m);
  }
  /* logo beranimasi gagal dimuat: kembali ke logo header biasa */
  addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'SCRIPT' && /logo-/.test(e.target.src)) document.documentElement.classList.remove('logo-gulir');
  }, true);
  /* skrip utama tidak jalan: beri tahu pengunjung */
  addEventListener('load', function () { if (!window.RP_APP) document.getElementById('gagalMuat').hidden = false; });
  /* konfigurasi pemilik tanpa tertahan cache: pemilik selalu versi terbaru, pengunjung diperbarui tiap 10 menit */
  var v = Math.floor(Date.now() / 6e5);
  try { if (sessionStorage.getItem('rp-pemilik') === '1') v = Date.now(); } catch (e) { /* abaikan */ }
  document.write('<script src="assets/js/konfigurasi.js?v=' + v + '"><\/script>');
})();
