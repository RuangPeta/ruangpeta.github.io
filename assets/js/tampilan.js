/* terapkan tampilan dari konfigurasi pemilik sebelum halaman digambar (hindari kedip) */
(function () {
  try {
    var k = window.RP_KONFIG || {}, s = k.tampilan || {}, d = document.documentElement;
    d.classList.add('logo-gulir');
    if (sessionStorage.getItem('rp-pemilik') === '1') {
      var dr = JSON.parse(localStorage.getItem('rp-draf') || 'null');
      if (dr && dr.tampilan) s = dr.tampilan;
    }
    var mode = s.mode || 'light';
    if (mode === 'auto') mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    d.dataset.mode = mode;
    if (s.motion) d.dataset.motion = s.motion;
    if (s.font) d.dataset.font = s.font;
    if (s.radius) d.dataset.radius = s.radius;
    if (s.primary) d.style.setProperty('--primary', s.primary);
    if (s.accent) d.style.setProperty('--accent', s.accent);
    if (s.scale) d.style.setProperty('--text-scale', s.scale);
    if (s.pattern === false) d.dataset.pattern = 'off';
  } catch (e) {}
})();
