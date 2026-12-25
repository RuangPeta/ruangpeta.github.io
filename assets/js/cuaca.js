/* Ruang Peta: cuaca di ibu kota tiap kabupaten untuk peta provinsi di pembuka.
   Data: MET Norway Locationforecast (api.met.no, CC BY 4.0). Satu permintaan per kota, lalu disimpan di browser sampai waktu kedaluwarsa dari layanannya. */
(() => {
  'use strict';
  const KOTA = ((window.RP_GEO || {}).hero3d || {}).kota || [], wadah = document.getElementById('lmCuaca');
  if (!wadah || !KOTA.length) return;
  const KAB = { Polewali: 'Polewali Mandar', Tobadak: 'Mamuju Tengah' }, KUNCI = 'rp-cuaca';
  /* urutan penting: aturan pertama yang cocok dipakai */
  const JENIS = [[/thunder/, 'petir', 'Hujan petir'], [/heavyrain/, 'hujan', 'Hujan lebat'], [/lightrain/, 'hujan', 'Hujan ringan'], [/rain|sleet|snow/, 'hujan', 'Hujan'],
    [/fog/, 'kabut', 'Berkabut'], [/partlycloudy|fair/, 'cerahawan', 'Cerah berawan'], [/cloudy/, 'awan', 'Berawan'], [/clearsky/, 'sun', 'Cerah']];
  const bulat = (n, d = 0) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
  const svg = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  let data = [], pilih = 0;

  const baca = () => { try { const s = JSON.parse(localStorage.getItem(KUNCI)); return s && s.sampai > Date.now() && Array.isArray(s.data) && s.data.length ? s.data : null; } catch (e) { return null; } };
  async function ambil(k) {
    const batal = new AbortController(), t = setTimeout(() => batal.abort(), 12000);
    try {
      const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${k.lat.toFixed(3)}&lon=${k.lon.toFixed(3)}`, { signal: batal.signal, credentials: 'omit' });
      if (!r.ok) throw new Error(r.status);
      const deret = (await r.json()).properties.timeseries;
      const kini = deret.filter((d) => Date.parse(d.time) <= Date.now()).pop() || deret[0], d = kini.data.instant.details;
      const lanjut = kini.data.next_1_hours || kini.data.next_6_hours, enam = kini.data.next_6_hours;
      return { kota: k.nama, kab: KAB[k.nama] || k.nama, waktu: Date.parse(kini.time), kode: String(lanjut.summary.symbol_code), suhu: +d.air_temperature, lembap: +d.relative_humidity,
        angin: +d.wind_speed * 3.6, hujan: enam ? +enam.details.precipitation_amount || 0 : 0, sampai: Date.parse(r.headers.get('Expires')) || 0 };
    } finally { clearTimeout(t); }
  }
  function lengkapi(c) {
    const [, ikon, teks] = JENIS.find(([r]) => r.test(c.kode)) || JENIS[6];
    const malam = /_night/.test(c.kode);
    return { ...c, ikon: malam && ikon === 'sun' ? 'moon' : ikon, teks };
  }
  function rinci() {
    const c = data[pilih];
    wadah.querySelectorAll('[data-kab]').forEach((b, i) => b.setAttribute('aria-pressed', i === pilih));
    wadah.querySelector('.lc-rinci').textContent = `${c.kab}: ${c.teks.toLowerCase()}, ${bulat(c.suhu)}°C, kelembapan ${bulat(c.lembap)}%, angin ${bulat(c.angin)} km/jam, ${c.hujan ? `curah hujan ${bulat(c.hujan, 1)} mm` : 'tidak hujan'} dalam 6 jam ke depan.`;
  }
  function tampil() {
    const jam = new Date(Math.max(...data.map((c) => c.waktu))).toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit' });
    wadah.innerHTML = `<div class="lc-kop"><b>Cuaca tiap kabupaten</b><span>pukul ${jam} WITA</span></div>
      <div class="lc-kisi">${data.map((c) => `<button type="button" data-kab aria-pressed="false">${svg(c.ikon)}<span><small></small><b>${bulat(c.suhu)}°</b></span></button>`).join('')}</div>
      <p class="lc-rinci" aria-live="polite"></p>
      <p class="lc-sumber">Prakiraan di ibu kota kabupaten dari <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a> (CC BY 4.0). Peringatan dini tetap mengacu ke <a href="https://www.bmkg.go.id" target="_blank" rel="noopener">BMKG</a>.</p>`;
    wadah.querySelectorAll('[data-kab]').forEach((b, i) => {
      b.querySelector('small').textContent = data[i].kab;
      b.setAttribute('aria-label', `${data[i].kab}: ${data[i].teks}, ${bulat(data[i].suhu)} derajat`);
      b.addEventListener('click', () => { pilih = i; rinci(); });
    });
    pilih = Math.min(pilih, data.length - 1);
    rinci();
    wadah.hidden = false;
    /* peta 2D dan 3D menampilkan cuaca di label kabupaten */
    window.RP_CUACA = Object.fromEntries(data.map((c) => [c.kab, c]));
    document.querySelectorAll('.k-cuaca').forEach((t) => { const c = window.RP_CUACA[t.dataset.kab]; t.innerHTML = c ? `<use href="#i-${c.ikon}" x="-26" y="-15" width="20" height="20"/><text x="0" y="0">${bulat(c.suhu)}°</text>` : ''; });
    document.dispatchEvent(new Event('rp:cuaca'));
  }
  async function muat() {
    const simpan = baca();
    if (simpan) { data = simpan.map(lengkapi); tampil(); return; }
    const hasil = (await Promise.allSettled(KOTA.map(ambil))).filter((r) => r.status === 'fulfilled').map((r) => r.value);
    if (!hasil.length) return;   // tanpa koneksi atau layanan sedang gangguan: panel cuaca tetap tersembunyi
    try { localStorage.setItem(KUNCI, JSON.stringify({ sampai: Math.max(Date.now() + 18e5, Math.min(...hasil.map((h) => h.sampai || Infinity).filter(Number.isFinite), Date.now() + 36e5)), data: hasil })); } catch (e) { /* abaikan */ }
    data = hasil.map(lengkapi);
    tampil();
  }
  /* kabupaten yang diketuk di peta ikut terpilih di panel */
  document.addEventListener('rp:kab', (e) => { const i = data.findIndex((c) => c.kab === e.detail); if (i >= 0) { pilih = i; rinci(); } });
  muat();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !baca()) muat(); });
})();
