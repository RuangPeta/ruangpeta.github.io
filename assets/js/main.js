/* Ruang Peta — interaksi website (tanpa framework)
   Semua isi yang bisa diubah pemilik (harga, daftar peta, opsi pesanan, layout, portofolio, FAQ, teks,
   tampilan) ada di objek konfigurasi K. Sumbernya: data bawaan (data.js) yang ditimpa konfigurasi.js. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const RP = window.RP, GEO = window.RP_GEO || {};
  const root = document.documentElement;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } },
  };
  const tenang = () => root.dataset.motion === 'off' || 'jeda' in root.dataset || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pengali = () => (root.dataset.motion === 'soft' ? 0.55 : 1);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ikon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const gbr = (f, kecil) => (!f ? '' : /^data:/.test(f) ? f : `assets/img/${kecil ? 'thumb' : 'peta'}/${f}.jpg`);
  const rupiah = (n) => 'Rp ' + Math.round(+n || 0).toLocaleString('id-ID');
  const salin = (o) => JSON.parse(JSON.stringify(o));
  const cyrb53 = (str, seed = 0) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };

  /* ------------------------------------------------------------------ konfigurasi */
  const BAWAAN_TAMPILAN = { preset: 'pesisir', primary: '#277B72', accent: '#E8772E', mode: 'light', font: 'jakarta', scale: 1, radius: 'sedang', motion: 'full', pattern: true };
  const PIN_BAWAAN = '1601ln8vave';   // sidik PIN bawaan; ganti PIN lewat mode pemilik
  function bawaan() {
    return {
      versi: 2, wa: RP.wa, waTampil: RP.waTampil, pinHash: PIN_BAWAAN,
      tampilan: { ...BAWAAN_TAMPILAN }, teks: {},
      kategori: salin(RP.kategori), katalog: salin(RP.katalog), layouts: salin(RP.layouts), portofolio: salin(RP.portofolio),
      ahp: salin(RP.opsi.ahp), hargaLayout: salin(RP.opsi.hargaLayout), ukuran: salin(RP.opsi.ukuran), format: salin(RP.opsi.format),
      catatanHarga: RP.opsi.catatanHarga, faq: salin(RP.faq),
    };
  }
  function gabung(src) {
    const b = bawaan();
    if (src && typeof src === 'object') Object.keys(b).forEach((k) => { if (src[k] !== undefined && src[k] !== null) b[k] = salin(src[k]); });
    b.tampilan = Object.assign({}, BAWAAN_TAMPILAN, b.tampilan);
    return b;
  }
  let K = gabung(window.RP_KONFIG);

  const kat = (id) => K.kategori.find((k) => k.id === id) || { id, nama: 'Lainnya', warna: '#8A8A8A', ikon: 'layers', ringkas: '' };
  const item = (id) => K.katalog.find((x) => x.id === id);
  const lay = (id) => K.layouts.find((l) => l.id === id);
  const katTampil = () => K.kategori.filter((k) => k.tampil !== false);
  // peta yang ditaruh paling atas; ganti id-nya sesuai peta yang paling sering dipesan
  const UTAMA = ['web-33', 'kkn-01', 'web-03', 'web-24', 'web-15'];
  const urut = (x) => (UTAMA.includes(x.id) ? UTAMA.indexOf(x.id) : UTAMA.length);
  const katalogTampil = () => K.katalog.filter((x) => x.tampil !== false && kat(x.kat).tampil !== false).sort((a, b) => urut(a) - urut(b));
  const layoutTampil = () => K.layouts.filter((l) => l.tampil !== false);
  const portoTampil = () => K.portofolio.filter((p) => p.tampil !== false && p.img);

  function toast(pesan) {
    const t = $('#toast');
    t.textContent = pesan;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ------------------------------------------------------------------ pesanan pengunjung */
  const P = Object.assign({ item: {}, layout: null, modeLay: null, rancang: null, tanggal: '', fleksibel: false, bantu: false, univ: '', nim: '', kkn: null, qr: false, sketsa: null,
    ukuran: null, ukuranLain: '', format: null, nama: '', instansi: '', wilayah: '', catatan: '', khusus: [], langkah: 1 }, store.get('rp-pesanan', {}));
  /* data tersimpan bisa berasal dari versi lama atau rusak: pastikan tiap isian berjenis benar supaya halaman tetap jalan */
  ['nama', 'univ', 'nim', 'instansi', 'wilayah', 'catatan', 'ukuranLain', 'tanggal'].forEach((k) => { if (typeof P[k] !== 'string') P[k] = ''; });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(P.tanggal)) P.tanggal = '';
  ['fleksibel', 'bantu', 'qr'].forEach((k) => { P[k] = P[k] === true; });
  if (typeof P.kkn !== 'boolean') P.kkn = null;
  P.sketsa = P.sketsa && typeof P.sketsa.teks === 'string' ? { cara: P.sketsa.cara === 'scan' ? 'scan' : 'gambar', teks: P.sketsa.teks.slice(0, 300) } : null;
  if (!['serahkan', 'contoh', 'kustom'].includes(P.modeLay)) P.modeLay = null;
  P.langkah = Math.min(4, Math.max(1, Math.floor(+P.langkah) || 1));
  P.item = Object.fromEntries(Object.entries(P.item && typeof P.item === 'object' ? P.item : {}).map(([id, q]) => [id, Math.min(99, Math.floor(+q) || 0)]).filter(([id, q]) => q > 0 && item(id)));
  /* permintaan khusus: peta yang tidak ada di katalog, harga menyusul. Bentuk: { n: nama, k: keterangan, q: jumlah } */
  P.khusus = (Array.isArray(P.khusus) ? P.khusus : []).filter((x) => x && typeof x.n === 'string' && x.n.trim()).map((x) => ({ n: x.n, k: String(x.k || ''), q: Math.max(1, Math.min(99, +x.q || 1)) }));
  if (!store.get('rp-pesanan', null)) {
    store.get('rp-pilihan', []).forEach((id) => { P.item[id] = 1; });
    P.layout = store.get('rp-layout', null);
    P.rancang = store.get('rp-rancang', null);
  }
  /* sistem harga AHP: tujuh faktor, bobotnya dari perbandingan berpasangan K.ahp.m (diatur di mode pemilik) */
  const ATURAN = RP.opsi.aturan, TANYA = RP.opsi.tanya, BATAS_CEPAT = 7;
  /* jawaban kebutuhan peta: nomor pilihan tiap pertanyaan, null = belum dijawab, daftar untuk yang boleh lebih dari satu */
  const isiKosong = () => Object.fromEntries(TANYA.map((q) => [q.id, q.ganda ? [] : null]));
  P.isi = Object.fromEntries(TANYA.map((q) => {
    const v = (P.isi || {})[q.id];
    if (q.ganda) return [q.id, Array.isArray(v) ? v.filter((i) => q.pilihan[i]) : []];
    return [q.id, Number.isInteger(v) && q.pilihan[v] ? v : null];
  }));
  if (!P.modeLay && P.layout) P.modeLay = (P.layout === 'serahkan' || P.layout === 'kustom') ? P.layout : 'contoh';
  if (P.langkah > 4) P.langkah = 4;
  const simpanP = () => store.set('rp-pesanan', P);
  const daftarPesan = () => Object.entries(P.item).map(([id, q]) => ({ x: item(id), q })).filter((r) => r.x && r.x.tampil !== false && r.q > 0);
  const jumlahKhusus = () => P.khusus.reduce((a, x) => a + x.q, 0);
  const jumlahPeta = () => daftarPesan().reduce((a, r) => a + r.q, 0) + jumlahKhusus();
  function bobotAhp(m) {
    const n = m.length + 1, A = Array.from({ length: n }, () => Array(n).fill(1));
    m.forEach((r, i) => r.forEach((v, k) => { A[i][i + 1 + k] = v; A[i + 1 + k][i] = 1 / v; }));
    const kolom = A.map((_, j) => A.reduce((a, r) => a + r[j], 0));
    const w = A.map((r) => r.reduce((a, v, j) => a + v / kolom[j], 0) / n);
    const lam = A.reduce((a, r, i) => a + r.reduce((b, v, j) => b + v * w[j], 0) / w[i], 0) / n;
    /* pasangan yang paling tidak cocok dengan bobotnya, untuk petunjuk saat CR terlalu tinggi */
    let beda = [0, 0, 1];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = Math.abs(Math.log(A[i][j] * w[j] / w[i])); if (s > beda[0]) beda = [s, i, j]; }
    return { w, cr: Math.max(0, (lam - n) / (n - 1) / (n === 7 ? 1.32 : 1.41)), beda };
  }
  let BOBOT = [], RENTANG = {};
  function siapkanHarga() { BOBOT = bobotAhp(K.ahp.m).w; RENTANG = {}; }
  siapkanHarga();
  /* s = nilai 0 sampai 1 untuk kerumitan, jenis, digitasi, luas, data, tenggat, pemesan */
  const hargaAhp = (s) => Math.round((K.ahp.min + s.reduce((a, v, i) => a + v * BOBOT[i], 0) * (K.ahp.max - K.ahp.min)) / 5000) * 5000;
  const nilaiFaktor = (j, k, digit, luas, data, cepat, klien) => [(k - 1) / 5, j / 4, digit / 4, luas / 2, data / 2, cepat / (BATAS_CEPAT - 1), klien / 2];
  const ya = (v) => String(v) === 'true';
  const asliRP = (x) => RP.katalog.find((y) => y.id === x.id) || {};
  const jenisPeta = (x) => { const j = x.jenis !== undefined ? +x.jenis : asliRP(x).jenis; return ATURAN.kelas[j] ? j : 1; };
  /* tiap peta punya pilihan sendiri: isi tambahan, tingkat detail, dan bagian yang digambar dari citra */
  const pilihanPeta = (x, per) => {
    const v = x[per] !== undefined ? x[per] : asliRP(x)[per];
    if (per === 'rinci') return v === undefined ? true : ya(v);
    return Array.isArray(v) ? v.map(Number) : [];
  };
  const perluGambar = () => P.isi.data > 0;
  const dipilih = (x, id) => (id === 'digit' && !perluGambar() ? [] : P.isi[id]).filter((i) => pilihanPeta(x, TANYA.find((q) => q.id === id).per).includes(i));
  /* batas wilayah selalu ada, jadi dihitung satu macam: 1-2, 3-4, 5-6, 7 macam menjadi tingkat 0 sampai 3 */
  const tingkatIsi = (n) => Math.min(3, Math.ceil((n + 1) / 2) - 1);
  const batasKelas = (x, k) => { const [a, b] = ATURAN.kelas[jenisPeta(x)]; return Math.min(b, Math.max(a, k)); };
  const kelasPeta = (x) => batasKelas(x, 1 + tingkatIsi(dipilih(x, 'info').length) + (pilihanPeta(x, 'rinci') ? P.isi.rinci || 0 : 0));
  /* biaya tetap di luar faktor: tambahan peta itu sendiri, dan harga dasar peta program KKN (minKkn) yang lebih tinggi dari min */
  const dasarKkn = () => (Number.isFinite(+K.ahp.minKkn) ? +K.ahp.minKkn : RP.opsi.ahp.minKkn) - K.ahp.min;
  const biayaTetap = (x) => (+x.tambah || 0) + (x.kat === 'kkn' ? dasarKkn() : 0);
  function hargaPeta(x) {
    const s = P.isi, d = pilihanPeta(x, 'pilihGambar').length > 0;
    return hargaAhp(nilaiFaktor(jenisPeta(x), kelasPeta(x), dipilih(x, 'digit').length, s.luas || 0, d ? s.data || 0 : 0, hariCepat(), s.klien || 0)) + biayaTetap(x);
  }
  /* harga terendah dan tertinggi satu peta, dicari dari semua jawaban yang mungkin */
  function rentangPeta(x) {
    const j = jenisPeta(x), g = pilihanPeta(x, 'pilihGambar').length, t = biayaTetap(x), h = ATURAN.hari;
    const bawah = batasKelas(x, 1), atas = batasKelas(x, 1 + tingkatIsi(pilihanPeta(x, 'pilihIsi').length) + (pilihanPeta(x, 'rinci') ? 2 : 0)), kunci = [j, g, atas].join();
    if (!RENTANG[kunci]) {
      let min = Infinity, max = 0;
      const tiga = [0, 1, 2];
      for (let k = bawah; k <= atas; k++) for (let digit = 0; digit <= g; digit++) for (const luas of tiga) for (const data of g ? tiga : [0]) for (const klien of tiga) {
        const hari = Math.min(h.maks[j] || Infinity, Math.ceil(h.jenis[j] + h.kelas[k - 1] + h.luas[luas] + h.data[data] + digit * h.digit[luas] + h.klien[klien]));
        [0, Math.max(0, BATAS_CEPAT - hari)].forEach((cepat) => {
          const v = hargaAhp(nilaiFaktor(j, k, digit, luas, data, cepat, klien));
          min = Math.min(min, v); max = Math.max(max, v);
        });
      }
      RENTANG[kunci] = { min, max };
    }
    return { min: RENTANG[kunci].min + t, max: RENTANG[kunci].max + t };
  }
  /* hari tercepat dari kelas kesulitan peta dan jawaban lain; jenis yang punya batas (administrasi) tidak pernah lebih lama dari batasnya */
  function hariMinimal() {
    const rows = daftarPesan(), h = ATURAN.hari, s = P.isi;
    if (!rows.length) return 0;
    const dasar = rows.reduce((a, { x, q }) => a + (h.jenis[jenisPeta(x)] + h.kelas[kelasPeta(x) - 1]) * q, 0);
    const olah = untukPeta('data').length ? h.data[s.data || 0] + (perluGambar() ? pilihanTampil('digit').filter((i) => s.digit.includes(i)).length * h.digit[s.luas || 0] : 0) : 0;
    const total = Math.ceil(dasar + olah + h.luas[s.luas || 0] + h.klien[s.klien || 0] + (biayaLayout(layoutAktif()) ? h.layout : 0));
    const batas = rows.reduce((a, { x, q }) => a + (h.maks[jenisPeta(x)] || Infinity) * q, 0);
    return Math.min(total, batas);
  }
  /* pertanyaan mengikuti peta yang dipesan: muncul kalau ada peta yang membutuhkannya, dengan pilihan gabungan dari peta itu */
  const tanya = (id) => TANYA.find((q) => q.id === id);
  const punya = (x, per, i) => { const v = pilihanPeta(x, per); return Array.isArray(v) ? (i === undefined ? v.length > 0 : v.includes(i)) : v; };
  const untukPeta = (id, i) => { const { per, ganda } = tanya(id); return daftarPesan().map(({ x }) => x).filter((x) => !per || punya(x, per, ganda ? i : undefined)); };
  /* permintaan khusus belum diketahui isinya, jadi semua pertanyaan ditampilkan kalau hanya itu yang dipesan */
  const khususSaja = () => !daftarPesan().length && P.khusus.length > 0;
  const tanyaTampil = () => TANYA.filter((q) => (!q.per || khususSaja() || untukPeta(q.id).length > 0) && (q.id !== 'digit' || perluGambar()));
  const pilihanTampil = (id) => tanya(id).pilihan.map((_, i) => i).filter((i) => !tanya(id).ganda || khususSaja() || untukPeta(id, i).length > 0);
  const namaPeta = (d) => (d.length > 2 ? `${d[0].nama} dan ${d.length - 1} peta lain` : d.map((x) => x.nama).join(' dan '));
  /* catatan "khusus peta ini" hanya perlu kalau pertanyaannya tidak berlaku untuk semua peta di pesanan */
  const catatanKhusus = (id) => { const d = untukPeta(id); return !khususSaja() && d.length < daftarPesan().length ? `Khusus untuk ${namaPeta(d)}.` : ''; };
  /* semua pemesan bisa menyerahkan layout atau membuat sendiri; contoh siap pakai khusus mahasiswa program KKN. Harganya tetap per peta (K.hargaLayout) */
  const adaKkn = () => daftarPesan().some(({ x }) => x.kat === 'kkn');
  const bolehContoh = () => P.isi.klien === 0 && (adaKkn() || P.kkn === true);
  const biayaLayout = (l) => (!l || l.id === 'serahkan' ? 0 : l.id === 'kustom' ? +K.hargaLayout.sendiri : +K.hargaLayout[P.qr ? 'qr' : 'polos']) || 0;
  /* pesanan yang dimulai dari keranjang kosong selalu mulai dari harga termurah, tanpa jawaban pesanan sebelumnya */
  function mulaiBersih() {
    if (adaPeta()) return;
    Object.assign(P, { isi: isiKosong(), tanggal: '', fleksibel: false, kkn: null, qr: false, langkah: 1 });
  }
  const adaPeta = () => daftarPesan().length > 0 || P.khusus.length > 0;
  const ukuranAktif = () => (P.ukuran === 'lain' ? { id: 'lain', nama: P.ukuranLain.trim() || 'lain', tambah: 0 } : K.ukuran.find((u) => u.id === P.ukuran) || K.ukuran[0] || null);
  const formatAktif = () => (Array.isArray(P.format) ? K.format.filter((f) => P.format.includes(f.id)) : K.format.filter((f) => !+f.harga));
  function layoutAktif() {
    if (P.modeLay === 'kustom') return { id: 'kustom', nama: 'buatan sendiri' };
    if (P.modeLay !== 'contoh' || !bolehContoh()) return { id: 'serahkan', nama: adaKkn() ? 'sesuai contoh peta' : 'diserahkan ke Ruang Peta' };
    const l = lay(P.layout);
    return l && l.tampil !== false ? l : null;
  }

  /* di bawah 7 hari faktor tenggat mulai menaikkan harga */
  const hariCepat = () => (P.fleksibel || !P.tanggal || !daftarPesan().length ? 0 : Math.max(0, BATAS_CEPAT - Math.max(sisaHari(), hariMinimal())));
  const lengkap = () => [1, 2, 3, 4].every((n) => valid(n));
  /* harga peta program KKN baru ditampilkan setelah semua langkah formulir terisi */
  const hargaTutup = () => adaKkn() && !lengkap();
  const NANTI = 'Muncul di akhir', NANTI_KET = 'Harga peta program KKN muncul setelah semua isian formulir lengkap.';
  /* harga berjalan: pertanyaan yang belum dijawab dihitung paling murah, lalu naik mengikuti pilihan. siap = semua langkah terisi */
  const namaLayout = (l) => `Layout ${l.nama}${biayaLayout(l) && l.id !== 'kustom' ? (P.qr ? ', dengan kode QR' : ', tanpa kode QR') : ''}`;
  function hitung() {
    const rows = daftarPesan(), n = jumlahPeta(), siap = rows.length > 0 && lengkap(), tutup = hargaTutup(), l = layoutAktif(), u = ukuranAktif(), tambahan = [];
    const kali = (nama, q) => `${nama}${q > 1 ? ' × ' + q : ''}`;
    const peta = rows.map(({ x, q }) => { const nilai = hargaPeta(x) * q; return { label: kali(x.nama, q), nilai, teks: tutup && x.kat === 'kkn' ? NANTI : rupiah(nilai) }; });
    const nLay = rows.reduce((a, { q }) => a + q, 0);
    if (biayaLayout(l) && nLay) tambahan.push({ label: kali(namaLayout(l), nLay), nilai: biayaLayout(l) * nLay });
    if (u && +u.tambah) tambahan.push({ label: kali(`Ukuran ${u.nama}`, n), nilai: +u.tambah * n });
    formatAktif().forEach((f) => { if (+f.harga) { const q = f.per === 'peta' ? n : 1; tambahan.push({ label: kali(f.nama, q), nilai: +f.harga * q }); } });
    return { peta, tambahan, n, nk: jumlahKhusus(), siap, tutup, total: peta.concat(tambahan).reduce((a, b) => a + b.nilai, 0) };
  }
  const ribu = (v) => (v / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const teksRentang = (a, b) => (b >= 1e6 ? `${rupiah(a)} – ${Math.round(b).toLocaleString('id-ID')}` : `Rp ${ribu(a)} – ${ribu(b)}k`);
  /* di menu dan daftar peta: kisaran harga, kecuali peta program KKN */
  const teksHarga = (x, kkn) => { if (x.kat === 'kkn') return kkn; const r = rentangPeta(x); return teksRentang(r.min, r.max); };
  const labelTotal = (h) => (h.siap || h.tutup || !h.peta.length ? 'Harga pesanan' : 'Harga sementara');
  const teksTotal = (h) => (!h.peta.length ? (h.nk || P.bantu ? 'Konsultasi' : 'Rp 0') : h.tutup ? NANTI : rupiah(h.total) + (h.nk ? ' + menyusul' : ''));

  /* ------------------------------------------------------------------ reveal */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  const amati = (el) => io.observe(el);
  $$('[data-reveal]').forEach(amati);

  /* ------------------------------------------------------------------ header */
  const header = $('header.site');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const menu = $('#menu'), btnMenu = $('#btnMenu');
  btnMenu.addEventListener('click', () => {
    const buka = !menu.classList.contains('open');
    menu.classList.toggle('open', buka);
    btnMenu.setAttribute('aria-expanded', buka);
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) { menu.classList.remove('open'); btnMenu.setAttribute('aria-expanded', 'false'); }
  });
  /* menu ponsel bisa ditutup dengan Escape; fokus kembali ke tombol menu */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.focus();
  });
  const navLinks = $$('.main-nav a');
  const navIO = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('aktif', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => navIO.observe(s));

  /* ------------------------------------------------------------------ angka hero */
  const angkaHero = () => [katalogTampil().length, layoutTampil().length, katTampil().length];
  function renderAngka() {
    const n = angkaHero();
    $$('[data-count]').forEach((el, i) => { el.textContent = n[i]; });
  }
  renderAngka();

  /* ------------------------------------------------------------------ peta hidup (hero): Provinsi Sulawesi Barat */
  (function petaHidup() {
    const H = GEO.hero, svg = $('#heroSvg');
    if (!H || !svg || !H.kabupaten) return;
    svg.setAttribute('viewBox', `0 0 ${H.vw} ${H.vh}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    $('.lm-stage').style.aspectRatio = `${H.vw} / ${H.vh}`;
    if ($('#lmSrc')) $('#lmSrc').textContent = 'Sumber: ' + (H.sumber || '');
    let s = `<rect class="k-laut" width="${H.vw}" height="${H.vh}"/>`;
    for (let i = 0; i < 12; i++) {
      const y = 30 + i * (H.vh / 12);
      let d = `M-40 ${y.toFixed(0)}`;
      for (let x = 0; x < 12; x++) d += ' q 40 -9 80 0';
      s += `<path class="k-wave" d="${d}" style="animation-delay:-${(i * 1.7).toFixed(1)}s"/>`;
    }
    s += (H.darat || []).map((d) => `<path class="k-darat" d="${d}"/>`).join('');
    /* relief yang sama dengan peta 3D, supaya tampilannya serupa di perangkat tanpa WebGL */
    const R = GEO.hero3d, [rx0, ry0] = H.lonlat.kiri_atas, [rx1, ry1] = H.lonlat.kanan_bawah;
    if (R && R.tekstur) {
      const kx = H.vw / (rx1 - rx0), ky = H.vh / (ry0 - ry1);
      s += `<image class="k-relief" href="${esc(R.tekstur)}" x="${((R.lon0 - rx0) * kx).toFixed(1)}" y="${((ry0 - R.lat1) * ky).toFixed(1)}" width="${((R.lon1 - R.lon0) * kx).toFixed(1)}" height="${((R.lat1 - R.lat0) * ky).toFixed(1)}" preserveAspectRatio="none"/>`;
    }
    s += `<defs><clipPath id="kSulbar">${H.kabupaten.map((k) => `<path d="${k.d}"/>`).join('')}</clipPath></defs>`;
    s += H.kabupaten.map((k, i) => `<path class="k-kab" d="${k.d}" data-n="Kabupaten ${esc(k.nama)}" data-kab="${esc(k.nama)}" style="animation-delay:${(0.2 + i * 0.18).toFixed(2)}s"/>`).join('');
    s += '<g clip-path="url(#kSulbar)" class="k-dalam">';
    [...H.kontur].sort((a, b) => a.e - b.e).forEach((k, i) => {
      s += `<path class="k-line${k.m ? ' major' : ''}" d="${k.d}" pathLength="1" style="animation-delay:${(0.6 + i * 0.012).toFixed(3)}s"/>`;
    });
    H.sungai.forEach((d, i) => { s += `<path class="k-river" d="${d}" style="animation-delay:${(1.4 + i * 0.05).toFixed(2)}s"/>`; });
    H.sungai.forEach((d) => { s += `<path class="k-flow" d="${d}"/>`; });
    s += '</g>';
    s += H.kabupaten.map((k) => `<path class="k-kabgaris" d="${k.d}"/>`).join('');
    /* label yang terlalu dekat dengan tetangganya digeser sedikit */
    const GESER = { Majene: [-34, -18], Mamasa: [-34, 0], 'Mamuju Tengah': [0, -14], Pasangkayu: [0, 12] };
    H.kabupaten.forEach((k, i) => {
      const [gx, gy] = GESER[k.nama] || [0, 0], lx = k.lx + gx, ly = k.ly + gy;
      s += `<text class="k-kablabel" data-n="Kabupaten ${esc(k.nama)}" data-kab="${esc(k.nama)}" x="${lx}" y="${ly}" text-anchor="middle" style="animation-delay:${(1.8 + i * 0.12).toFixed(2)}s">${esc(String(k.nama).toUpperCase())}</text><g class="k-cuaca" data-kab="${esc(k.nama)}" transform="translate(${lx} ${ly - 18})"></g>`;
    });
    (H.label || []).forEach((l) => {
      s += `<text class="${l.laut ? 'k-lautlabel' : 'k-tetangga'}" x="${l.x}" y="${l.y}" text-anchor="middle">${esc(l.t)}</text>`;
    });
    (H.kota || []).forEach((c, i) => {
      const r = c.prov ? 8 : 6;
      s += `<g class="k-poi k-kota${c.prov ? ' prov' : ''}" tabindex="0" role="img" aria-label="${esc(c.nama)}" data-n="${esc(c.nama)}" data-k="${c.prov ? 'ibu kota provinsi' : 'ibu kota kabupaten'}" style="animation-delay:${(2.2 + i * 0.1).toFixed(2)}s">` +
        `<circle class="p" cx="${c.x}" cy="${c.y}" r="${r + 1}" style="animation-delay:${(i * 0.3).toFixed(1)}s"/><circle class="c" cx="${c.x}" cy="${c.y}" r="${r}"/>` +
        `<text class="k-kotalabel" x="${c.x + r + 5}" y="${c.y + 5}">${esc(c.nama)}</text></g>`;
    });
    svg.innerHTML = s;
    svg.querySelector('.k-relief')?.addEventListener('load', () => svg.classList.add('relief'));

    const stage = $('.lm-stage'), tip = $('#lmTip'), coord = $('#lmCoord');
    const [lon0, lat0] = H.lonlat.kiri_atas, [lon1, lat1] = H.lonlat.kanan_bawah;
    const dms = (v, pos, neg) => {
      const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), sec = Math.round(((a - d) * 60 - m) * 60);
      return `${d}°${String(m).padStart(2, '0')}′${String(sec).padStart(2, '0')}″ ${v < 0 ? neg : pos}`;
    };
    const keSvg = (cx2, cy2) => {
      const pt = svg.createSVGPoint();
      pt.x = cx2; pt.y = cy2;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };
    const tunjuk = (e) => {
      const p = keSvg(e.clientX, e.clientY);
      const lon = lon0 + (p.x / H.vw) * (lon1 - lon0), lat = lat0 + (p.y / H.vh) * (lat1 - lat0);
      coord.textContent = `${dms(lat, 'LU', 'LS')} · ${dms(lon, 'BT', 'BB')}`;
      const t = e.target.closest && e.target.closest('[data-n]');
      if (t) {
        const sr = stage.getBoundingClientRect();
        const c = (window.RP_CUACA || {})[t.dataset.kab];
        tip.textContent = t.dataset.k ? `${t.dataset.n} · ${t.dataset.k}` : t.dataset.n + (c ? ` · ${Math.round(c.suhu)}°, ${c.teks.toLowerCase()}` : '');
        tip.style.left = `${e.clientX - sr.left}px`;
        tip.style.top = `${e.clientY - sr.top - 6}px`;
        tip.hidden = false;
        return t.dataset.kab;
      }
      tip.hidden = true;
      return null;
    };
    stage.addEventListener('pointermove', tunjuk);
    /* ketukan di layar sentuh: nama kabupaten tetap tampil, dan panel cuaca ikut memilih kabupaten itu */
    stage.addEventListener('click', (e) => {
      if (stage.classList.contains('tiga-d')) return;
      const kab = tunjuk(e);
      if (kab) document.dispatchEvent(new CustomEvent('rp:kab', { detail: kab }));
    });
    stage.addEventListener('pointerleave', () => { tip.hidden = true; });
    svg.addEventListener('focusin', (e) => {
      const g = e.target.closest('.k-poi');
      if (!g) return;
      const r = g.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      tip.textContent = `${g.dataset.n} · ${g.dataset.k}`;
      tip.style.left = `${r.left + r.width / 2 - sr.left}px`;
      tip.style.top = `${r.top - sr.top}px`;
      tip.hidden = false;
    });
    svg.addEventListener('focusout', () => { tip.hidden = true; });

    const skala = () => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const mPerPx = (H.lebar_m / H.vw) / ctm.a;
      const nilai = [5000, 10000, 20000, 25000, 50000, 100000].find((v) => v / mPerPx >= 45) || 100000;
      $('.lm-scale i').style.width = `${Math.round(nilai / mPerPx)}px`;
      $('#lmScale').textContent = `${nilai / 1000} km`;
    };
    skala();
    addEventListener('resize', skala);
  })();

  /* ------------------------------------------------------------------ layanan */
  function renderLayanan() {
    $('#svcGrid').innerHTML = katTampil().map((k, i) => {
      const daftar = katalogTampil().filter((x) => x.kat === k.id);
      const r = daftar.filter((x) => x.kat !== 'kkn').map(rentangPeta), kisaran = r.length ? ' · ' + teksRentang(Math.min(...r.map((v) => v.min)), Math.max(...r.map((v) => v.max))) : '';
      return `<button class="svc in" data-kat="${esc(k.id)}" style="--c:${esc(k.warna)};--i:${i % 4}">
        <span class="ic">${ikon(k.ikon || 'layers')}</span><h3>${esc(k.nama)}</h3><p>${esc(k.ringkas)}</p>
        <span class="n">${daftar.length} jenis peta${kisaran} ${ikon('arrow')}</span></button>`;
    }).join('');
  }
  $('#svcGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kat]');
    if (!b) return;
    setFilter(b.dataset.kat);
    $('#katalog').scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------ katalog */
  let filterKat = 'semua', kueri = '', batas = 12;
  const katGrid = $('#catGrid');

  function renderChips() {
    if (filterKat !== 'semua' && !katTampil().some((k) => k.id === filterKat)) filterKat = 'semua';
    const semua = `<button role="tab" data-f="semua" aria-selected="${filterKat === 'semua'}">Semua <span class="cnt">${katalogTampil().length}</span></button>`;
    $('#filterKat').innerHTML = semua + katTampil().map((k) =>
      `<button role="tab" data-f="${esc(k.id)}" style="--c:${esc(k.warna)}" aria-selected="${filterKat === k.id}"><i></i>${esc(k.nama)} <span class="cnt">${katalogTampil().filter((x) => x.kat === k.id).length}</span></button>`).join('');
  }
  const cocokCari = (x, kata) => {
    const teks = [x.nama, x.fungsi, x.isi, x.data, x.kunci, kat(x.kat).nama].join(' ').toLowerCase();
    return kata.toLowerCase().split(/\s+/).filter((w) => w && !['peta', 'pembuatan', 'buat', 'dan', 'untuk', 'di'].includes(w)).every((w) => teks.includes(w));
  };
  function tersaring() {
    const q = kueri.trim();
    return katalogTampil().filter((x) => (filterKat === 'semua' || x.kat === filterKat) &&
      (!q || cocokCari(x, q)));
  }
  function pola(seed) {
    let p = '';
    for (let j = 0; j < 6; j++) {
      const y = 18 + j * 24 + ((seed * 7 + j * 13) % 9);
      const a = (seed * 5 + j * 11) % 26 - 13;
      p += `<path d="M-10 ${y} C 50 ${y - 18 + a}, 110 ${y + 20 - a}, 210 ${y - 4}"/>`;
    }
    return p;
  }
  const tombolPilih = (pilih) => `${ikon(pilih ? 'check' : 'plus')}<span>${pilih ? 'Ada di pesanan' : 'Tambah ke pesanan'}</span>`;
  function kartu(x, i) {
    const k = kat(x.kat), pilih = !!P.item[x.id];
    const gambar = x.contoh
      ? `<button class="thumb" data-lb-item="${esc(x.id)}" aria-label="Lihat contoh ${esc(x.nama)}">
          <span class="badge">${esc(k.nama)}</span>
          <img src="${gbr(x.contoh, true)}" alt="Contoh ${esc(x.nama)}" loading="lazy" width="720" height="540">
          <span class="zoom-hint">${ikon('expand')}</span></button>`
      : `<div class="thumb"><div class="ph"><span class="badge">${esc(k.nama)}</span>
          <svg class="kt" viewBox="0 0 200 150" preserveAspectRatio="none" aria-hidden="true">${pola(i + x.nama.length)}</svg>
          <span class="ph-ic">${ikon(k.ikon || 'layers')}</span><small>Contoh menyusul · bisa dipesan</small></div></div>`;
    return `<article class="card${pilih ? ' dipilih' : ''}" style="--c:${esc(k.warna)};--d:${i % 12}" data-id="${esc(x.id)}">
      ${gambar}
      <div class="body">
        <h3>${esc(x.nama)}</h3>
        <p class="f">${esc(x.fungsi)}</p>
        <div class="meta">${x.skala ? `<span>${esc(x.skala)}</span>` : ''}${x.kesulitan ? `<span class="lv-${esc(x.kesulitan)}">${esc(x.kesulitan)}</span>` : ''}</div>
        <p class="price${x.kat === 'kkn' ? ' nanti' : ''}"><b>${teksHarga(x, 'Harga muncul setelah formulir diisi')}</b></p>
        <details><summary>Detail</summary><dl>
          <dt>Isi peta</dt><dd>${esc(x.isi || '-')}</dd><dt>Data &amp; sumber</dt><dd>${esc(x.data || '-')}</dd><dt>Software</dt><dd>${esc(x.software || '-')}</dd>
        </dl></details>
        <div class="act"><button class="pick" data-pick="${esc(x.id)}" aria-pressed="${pilih}">${tombolPilih(pilih)}</button></div>
      </div></article>`;
  }
  function renderKatalog() {
    const daftar = tersaring();
    const tampil = daftar.slice(0, batas);
    katGrid.innerHTML = tampil.length ? tampil.map(kartu).join('')
      : `<div class="empty"><p>Tidak ada peta yang cocok${kueri.trim() ? ` dengan “${esc(kueri.trim())}”` : ''}. ${/sertif|bpn|ukur tanah/i.test(kueri) ? 'Sertifikat tanah diterbitkan kantor pertanahan (BPN), jadi petanya tidak kami buat. Untuk peta lokasi sebagai gambaran, kami bisa bantu.' : 'Kami tetap bisa membuatkannya.'}</p><button type="button" class="btn btn-primary" data-minta-isi="kat">${ikon('plus')}Minta peta ini</button></div>`;
    hitungKatalog();
    const more = $('#catMore');
    more.hidden = daftar.length <= batas;
    more.textContent = `Tampilkan lebih banyak (${daftar.length - tampil.length} lagi)`;
  }
  function hitungKatalog() {
    $('#katCount').textContent = `${tersaring().length} jenis peta${filterKat !== 'semua' ? ' · ' + kat(filterKat).nama : ''} · ${daftarPesan().length + P.khusus.length} dipilih`;
  }
  function setFilter(f) {
    filterKat = f;
    batas = 12;
    renderChips();
    renderKatalog();
  }
  $('#filterKat').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) setFilter(b.dataset.f); });
  let tCari;
  $('#cari').addEventListener('input', (e) => {
    clearTimeout(tCari);
    tCari = setTimeout(() => { kueri = e.target.value; batas = 12; renderKatalog(); }, 160);
  });
  $('#catMore').addEventListener('click', () => { batas += 12; renderKatalog(); });
  katGrid.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]');
    if (p) { togglePilih(p.dataset.pick); return; }
    const t = e.target.closest('[data-lb-item]');
    if (t) {
      const daftar = tersaring().filter((x) => x.contoh);
      const list = daftar.map((x) => ({ img: x.contoh, judul: x.nama, item: x.id }));
      bukaLightbox(list, Math.max(0, daftar.findIndex((x) => x.id === t.dataset.lbItem)));
    }
  });

  function setQty(id, q, diam) {
    const ada = !!P.item[id];
    if (q > 0) mulaiBersih();
    if (q > 0) P.item[id] = Math.min(99, q); else delete P.item[id];
    if (!adaPeta() && P.modeLay) { P.modeLay = null; P.layout = null; renderLayout(); }
    simpanP();
    const jadi = !!P.item[id];
    const card = katGrid.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (card) {
      card.classList.toggle('dipilih', jadi);
      const b = card.querySelector('[data-pick]');
      b.setAttribute('aria-pressed', jadi);
      b.innerHTML = tombolPilih(jadi);
    }
    if (!diam && jadi !== ada && item(id)) toast(jadi ? `${item(id).nama} masuk pesanan` : `${item(id).nama} dihapus dari pesanan`);
    hitungKatalog();
    renderPesanan();
  }
  const togglePilih = (id, paksa) => setQty(id, (paksa === undefined ? !P.item[id] : paksa) ? (P.item[id] || 1) : 0);

  /* ------------------------------------------------------------------ layout (galeri) */
  function renderLayout() {
    const h = K.hargaLayout;
    $('#layHarga').textContent = `Tambahan per peta: ${rupiah(h.polos)} tanpa kode QR, ${rupiah(h.qr)} dengan kode QR, atau ${rupiah(h.sendiri)} untuk rancangan sendiri.`;
    const daftar = layoutTampil();
    $('#layGrid').innerHTML = daftar.map((l, i) => {
      const cek = P.modeLay === 'contoh' && P.layout === l.id;
      return `<div class="lay in" role="radio" tabindex="${cek || (!P.layout && i === 0) ? 0 : -1}" aria-checked="${cek}" data-lay="${esc(l.id)}" style="--i:${i % 4}">
        <div class="im">${l.img ? `<img src="${gbr(l.img, true)}" alt="Contoh layout ${esc(l.nama)}" loading="lazy" width="720" height="500">` : ''}
          ${l.img ? `<button type="button" class="lihat icon-btn" data-lihat="${esc(l.id)}" aria-label="Perbesar layout ${esc(l.nama)}">${ikon('expand')}</button>` : ''}
          <span class="ck">${ikon('check')}</span></div>
        <div class="tx"><b>${esc(l.nama)}</b><span class="d">${esc(l.desk)}</span>
          <div class="tags"><i>${esc(l.orientasi)}</i>${(l.tag || []).map((t) => `<i>${esc(t)}</i>`).join('')}</div>
          </div></div>`;
    }).join('');
  }
  function pilihLayout(id, diam) {
    P.modeLay = 'contoh';
    P.layout = id;
    simpanP();
    $$('#layGrid .lay').forEach((el) => {
      const c = el.dataset.lay === id;
      el.setAttribute('aria-checked', c);
      el.tabIndex = c ? 0 : -1;
    });
    const l = layoutAktif();
    if (!diam && l) toast(bolehContoh() ? `Layout “${l.nama}” dipakai untuk pesanan Anda` : 'Contoh layout disimpan. Berlaku untuk mahasiswa yang memesan peta program KKN.');
    renderPesanan();
  }
  const layGrid = $('#layGrid');
  layGrid.addEventListener('click', (e) => {
    const lihat = e.target.closest('[data-lihat]');
    if (lihat) {
      e.stopPropagation();
      const daftar = layoutTampil().filter((l) => l.img);
      const list = daftar.map((l) => ({ img: l.img, judul: 'Layout · ' + l.nama, layout: l.id }));
      bukaLightbox(list, daftar.findIndex((l) => l.id === lihat.dataset.lihat));
      return;
    }
    const el = e.target.closest('[data-lay]');
    if (el) pilihLayout(el.dataset.lay);
  });
  layGrid.addEventListener('keydown', (e) => {
    const el = e.target.closest('[data-lay]');
    if (!el || e.target.closest('[data-lihat]')) return;
    const semua = $$('#layGrid .lay'), i = semua.indexOf(el);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pilihLayout(el.dataset.lay); }
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const n = semua[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + semua.length) % semua.length];
      semua.forEach((x) => { x.tabIndex = -1; });
      n.tabIndex = 0;
      n.focus();
    }
  });

  /* perancang layout: pratinjau memakai peta dan foto asli (assets/img/rancang dan assets/img/foto) */
  const B_AWAL = { orientasi: 'lanskap', panel: 'kanan', foto: 'kiri-kanan', gaya: 'klasik', isi: 'citra', aksen: 'hijau', judul: '', judulAtas: false, inset: true, qr: true, logo: true, grid: true, tabel: false };
  const paper = $('#paper');
  const AKSEN = { hijau: ['Hijau laut', '#277B72'], oranye: ['Oranye', '#C9581A'], biru: ['Biru', '#2C5F9E'], merah: ['Merah bata', '#A63D2F'], hitam: ['Hitam', '#2A2F33'] };
  const NAMA_B = {
    orientasi: { lanskap: 'Lanskap', potret: 'Potret' },
    isi: { citra: 'peta citra satelit', lahan: 'peta penggunaan lahan', administrasi: 'peta administrasi' },
    panel: { kanan: 'panel kanan', kiri: 'panel kiri', bawah: 'panel bawah' },
    foto: { tanpa: 'tanpa foto', 'atas-bawah': 'foto atas-bawah', 'kiri-kanan': 'foto kiri-kanan', keliling: 'foto keliling' },
    gaya: { klasik: 'gaya klasik putih', gelap: 'gaya modern gelap', infografis: 'gaya infografis' },
  };
  /* rancangan tersimpan: hanya nilai yang dikenal yang dipakai */
  const B = { ...B_AWAL };
  Object.entries(P.rancang || {}).forEach(([k, v]) => {
    if (k === 'judul') { if (typeof v === 'string') B.judul = v.slice(0, 80); } else if (typeof B_AWAL[k] === 'boolean') B[k] = v === true; else if ((NAMA_B[k] || (k === 'aksen' ? AKSEN : {}))[v]) B[k] = v;
  });
  const CONTOH_B = [
    ['Laporan', { ...B_AWAL, isi: 'administrasi', foto: 'tanpa', qr: false, aksen: 'hitam' }],
    ['Program KKN', { ...B_AWAL, foto: 'keliling', judulAtas: true, aksen: 'oranye' }],
    ['Papan informasi', { ...B_AWAL, orientasi: 'potret', panel: 'bawah', foto: 'kiri-kanan', logo: false }],
    ['Data sarana', { ...B_AWAL, foto: 'atas-bawah', tabel: true, inset: false, aksen: 'biru' }],
    ['Presentasi', { ...B_AWAL, isi: 'lahan', gaya: 'gelap', foto: 'tanpa', judulAtas: true, qr: false, logo: false, aksen: 'oranye' }],
  ];
  function teksRancang(b) {
    return [(b.judul || '').trim() && `judul “${b.judul.trim()}”`, NAMA_B.orientasi[b.orientasi], NAMA_B.isi[b.isi], NAMA_B.panel[b.panel], NAMA_B.foto[b.foto], NAMA_B.gaya[b.gaya], AKSEN[b.aksen] && `aksen ${AKSEN[b.aksen][0].toLowerCase()}`,
      b.judulAtas && 'pita judul atas', b.inset && 'diagram lokasi', b.qr && 'kode QR', b.logo && 'logo dan tanda tangan', b.grid && 'garis koordinat', b.tabel && 'tabel sarana'].filter(Boolean).join(', ');
  }
  const JUDUL_B = { citra: 'Peta Sarana dan Prasarana', lahan: 'Peta Penggunaan Lahan', administrasi: 'Peta Administrasi' };
  const LEGENDA_B = {
    citra: [['#FFE45C', 'Batas desa', 1], ['#B8B2A4', 'Jalan', 1], ['#3A86D0', 'Sungai', 1], ['#D64541', 'Kesehatan'], ['#3A7DC1', 'Pendidikan'], ['#2E9A6B', 'Rumah ibadah']],
    lahan: [['#3C9A4B', 'Kebun campuran'], ['#B5D96B', 'Semak belukar'], ['#F6D9A0', 'Padang rumput'], ['#FFF04D', 'Ladang'], ['#F03B20', 'Permukiman'], ['#C0392B', 'Batas desa', 1]],
    administrasi: [['#F6C9C3', 'Galung Paara'], ['#FBE5B0', 'Galung Paara Selatan'], ['#CFE8C6', 'Pamboborang'], ['#C9DDF3', 'Pamboborang Selatan'], ['#E3D0EC', 'Konja'], ['#F9D3A8', 'Konja Selatan']],
  };
  /* pola hiasan yang menyerupai kode QR (bukan kode sungguhan) */
  const polaQR = (() => {
    let d = '', n = 7;
    const mata = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { n = (n * 16807) % 2147483647; if (!mata(x, y) && n % 100 < 48) d += `M${x} ${y}h1v1h-1z`; }
    [[0, 0], [14, 0], [0, 14]].forEach(([x, y]) => { d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`; });
    return `<svg viewBox="-1 -1 23 23" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
  })();
  function isiKertas() {
    const G = GEO.hero, foto = (dari, n) => Array.from({ length: n }, (_, i) => `<i data-f="${String(dari + i).padStart(2, '0')}"></i>`).join('');
    const pulau = G ? `<svg viewBox="190 540 360 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="in-darat" d="${G.darat.join('')}"/><circle cx="357" cy="757" r="13"/></svg>` : '';
    const koord = (k, arr) => `<span class="p-k ${k}">${arr.map((t) => `<b>${t}</b>`).join('')}</span>`;
    return `<div class="p-title"><b data-j></b><small>Kecamatan Banggae, Kabupaten Majene</small></div>
      <div class="p-body"><div class="p-map"><img class="p-peta" alt="" data-peta>
        <span class="p-grid"></span>${koord('t', ['118°55′', '118°56′', '118°57′'])}${koord('l', ['3°31′', '3°32′', '3°33′'])}
        <svg class="p-utara" viewBox="0 0 20 28" aria-hidden="true"><path d="M10 0 17 20 10 16 3 20z"/><path d="M7.5 28v-6h1l3 4.200v-4.200h1v6h-1l-3-4.200V28z"/></svg>
        <div class="p-foto at">${foto(1, 6)}</div><div class="p-foto bw">${foto(7, 6)}</div><div class="p-foto kr">${foto(13, 4)}</div><div class="p-foto kn">${foto(16, 4)}</div></div>
      <div class="p-panel"><div class="pp-head"><b data-j></b><small>Desa Pamboborang, Kecamatan Banggae</small></div>
        <div class="pp-legend"><h5>Legenda</h5><div data-legenda></div></div>
        <div class="pp-tabel"><h5>Daftar sarana</h5><table><tbody>${[['1', 'Kantor Desa'], ['2', 'BP3K Pamboborang'], ['3', 'Sentra IKM'], ['4', "TK Bura' Landerang"], ['5', 'SDN 21 Pamboborang']].map((r) => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>
        <div class="pp-scale"><i></i><small>0 &nbsp; 500 &nbsp; 1.000 m</small></div>
        <div class="pp-inset"><h5>Diagram lokasi</h5><div>${pulau}</div></div>
        <div class="pp-qr">${polaQR}</div>
        <div class="pp-logo"><img src="assets/img/logo/simbol-ruang-peta-hitam.svg" alt=""><span></span></div></div></div>`;
  }
  paper.innerHTML = isiKertas();
  if ($('#miniPaper')) $('#miniPaper').innerHTML = paper.outerHTML.replace(' id="paper"', '');
  $('#bdContoh').innerHTML = CONTOH_B.map(([n], i) => `<button type="button" data-contoh="${i}" aria-pressed="false">${esc(n)}</button>`).join('');
  $('#bdWarna').innerHTML = Object.entries(AKSEN).map(([k, [n, c]]) => `<button type="button" data-aksen="${k}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="false"></button>`).join('');
  function terapkanBuilder() {
    const kertas = $$('.paper'), judul = (B.judul || '').trim() || JUDUL_B[B.isi];
    ['orientasi', 'panel', 'foto', 'gaya', 'isi'].forEach((k) => {
      kertas.forEach((pp) => { pp.dataset[k] = B[k]; });
      $$(`.seg[data-b="${k}"] button`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === B[k]));
    });
    ['judulAtas', 'inset', 'qr', 'logo', 'grid', 'tabel'].forEach((k) => {
      kertas.forEach((pp) => pp.classList.toggle(k, !!B[k]));
      $$(`input[data-b="${k}"]`).forEach((cb) => { cb.checked = !!B[k]; });
    });
    kertas.forEach((pp) => {
      pp.style.setProperty('--pacc', (AKSEN[B.aksen] || AKSEN.hijau)[1]);
      pp.querySelectorAll('[data-j]').forEach((j) => { j.textContent = judul; });
      const im = pp.querySelector('[data-peta]'), src = `assets/img/rancang/${B.isi}.jpg`;
      if (siapLayout && im.getAttribute('src') !== src) im.src = src;
      pp.querySelector('[data-legenda]').innerHTML = LEGENDA_B[B.isi].map(([c, n, g]) => `<p><i class="${g ? 'garis' : ''}" style="--w:${c}"></i>${esc(n)}</p>`).join('');
      if (siapLayout && B.foto !== 'tanpa') pp.querySelectorAll('.p-foto i:not([style])').forEach((i) => { i.style.backgroundImage = `url(assets/img/foto/k${i.dataset.f}.jpg)`; });
    });
    $$('#bdWarna button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.aksen === B.aksen));
    const kunci = Object.keys(B_AWAL).filter((k) => k !== 'judul');
    $$('#bdContoh button').forEach((b, i) => b.setAttribute('aria-pressed', kunci.every((k) => CONTOH_B[i][1][k] === B[k])));
    if (document.activeElement !== $('#bdJudul')) $('#bdJudul').value = B.judul || '';
    $('#bdJudul').placeholder = JUDUL_B[B.isi];
    $('#paperCap').textContent = teksRancang(B);
  }
  /* gambar pratinjau baru diunduh saat perancang hampir terlihat, atau saat lembar pesanan dibuka */
  let siapLayout = false;
  const siapkanLayout = () => { if (!siapLayout) { siapLayout = true; terapkanBuilder(); } };
  const bdIO = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { bdIO.disconnect(); siapkanLayout(); } }, { rootMargin: '400px' });
  bdIO.observe(paper);
  $('#bdContoh').addEventListener('click', (e) => { const b = e.target.closest('[data-contoh]'); if (!b) return; Object.assign(B, CONTOH_B[+b.dataset.contoh][1], { judul: B.judul }); ubahRancang(false); });
  $('#bdWarna').addEventListener('click', (e) => { const b = e.target.closest('[data-aksen]'); if (!b) return; B.aksen = b.dataset.aksen; ubahRancang(false); });
  $('#bdJudul').addEventListener('input', (e) => { B.judul = e.target.value; ubahRancang(false); });
  $('#bdUlang').addEventListener('click', () => { Object.assign(B, B_AWAL); $('#bdJudul').value = ''; ubahRancang(false); toast('Rancangan dikembalikan ke awal'); });
  function ubahRancang(diDialog) {
    terapkanBuilder();
    if (diDialog) { P.modeLay = 'kustom'; P.rancang = { ...B }; simpanP(); renderLayMode(); renderRingkas(); }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.seg[data-b] button');
    if (!b) return;
    B[b.closest('.seg').dataset.b] = b.dataset.v;
    ubahRancang(!!b.closest('#checkout'));
  });
  document.addEventListener('change', (e) => {
    const cb = e.target.closest && e.target.closest('input[data-b]');
    if (!cb) return;
    B[cb.dataset.b] = cb.checked;
    ubahRancang(!!cb.closest('#checkout'));
  });
  $('#pakaiRancangan').addEventListener('click', () => {
    P.modeLay = 'kustom';
    P.rancang = { ...B };
    simpanP();
    $$('#layGrid .lay').forEach((el) => el.setAttribute('aria-checked', 'false'));
    toast(`Rancangan dipakai untuk pesanan Anda (+${rupiah(K.hargaLayout.sendiri)}/peta)`);
    renderPesanan();
  });

  /* ------------------------------------------------------------------ peta interaktif
     Data dari assets/js/peta-tema.js (dibuat tools/siapkan_peta_baru.py). Tiap tema berupa gambar kelas:
     nilai piksel = kode kelas x 20, jadi satu gambar kecil cukup untuk mewarnai, menyorot kelas, dan menjawab klik. */
  const JENIS = {
    'Pemerintahan': { w: '#1F2328', k: ['Kantor Desa', 'Kantor Pemerintah Lainnya'] }, 'Pendidikan': { w: '#3A7DC1', k: ['Taman Kanak-Kanak', 'Sekolah Dasar'] },
    'Kesehatan': { w: '#D64541', k: ['Poskesdes'] }, 'Ibadah': { w: '#2E9A6B', k: ['Masjid', 'Musholla'] }, 'Wisata': { w: '#B0126A', k: ['Wisata alam', 'Wisata religi'] },
    'Lainnya': { w: '#C9581A', k: [] },
  };
  const jenisDari = (kat_) => Object.keys(JENIS).find((j) => JENIS[j].k.includes(kat_)) || 'Lainnya';
  const TEMA_PRODUK = { lahan: 'web-03', lereng: 'web-07', topografi: 'web-24', kesesuaian: 'web-20', ruang: 'web-22', akses: 'web-14', penduduk: 'web-19' };
  const angka1 = (v) => (+v).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const muatSkrip = (src) => new Promise((ya, tidak) => { const e = document.createElement('script'); e.src = src; e.onload = ya; e.onerror = tidak; document.head.appendChild(e); });

  async function petaWeb() {
    const el = $('#wmMap'), gagal = (t) => { el.innerHTML = `<div class="wm-fallback"><p>${t}</p></div>`; $('#webmap').classList.add('gagal'); };
    try { if (!window.RP_PETA) await muatSkrip('assets/js/peta-tema.js?v=20261226'); } catch (e) { gagal('Data peta belum bisa dimuat. Silakan muat ulang halaman.'); return; }
    if (!window.L) { gagal('Peta interaktif memerlukan koneksi internet. Silakan muat ulang halaman saat terhubung.'); return; }
    const L = window.L, D = window.RP_PETA, { nx, ny } = D, temaId = (id) => D.tema.find((t) => t.id === id);
    const map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, zoomControl: false, minZoom: 10, maxZoom: 17 });
    L.control.zoom({ position: 'topright', zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(map);
    L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map);
    el.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });
    [['tema', 350], ['garis', 380], ['label', 390]].forEach(([n, z]) => { const q = map.createPane(n); q.style.zIndex = z; q.style.pointerEvents = 'none'; });

    /* peta dasar */
    const esri = (n, o) => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${n}/MapServer/tile/{z}/{y}/{x}`, o);
    const base = { kalem: esri('Canvas/World_Light_Gray_Base', { maxNativeZoom: 16, maxZoom: 19, attribution: 'Peta dasar &copy; Esri' }), citra: esri('World_Imagery', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Citra &copy; Esri, Vantor' }), jalan: esri('World_Street_Map', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Peta dasar &copy; Esri' }) };
    let baseAktif = base.kalem.addTo(map);

    /* garis dan batas */
    const garis = (d, style) => L.geoJSON(d, { style, interactive: false, pane: 'garis' });
    const lapis = {
      sekitar: ['Batas desa sekitar', garis(D.desa_sekitar, { color: '#8C8579', weight: 1, dashArray: '4 4', fill: false }), true],
      jalanLuas: ['Jalan di luar desa', garis(D.jalan_luas, { color: '#8F887C', weight: 1, opacity: .6 }), false],
      kontur: ['Garis kontur', garis(D.kontur, (f) => ({ color: '#7A4A22', weight: f.properties.jenis === 'Indeks' ? 1.4 : .6, opacity: .7 })), false],
      sungai: ['Sungai', garis(D.sungai, { color: '#2F7FC4', weight: 2.2, opacity: .95 }), true],
      jalan: ['Jalan desa', L.layerGroup([garis(D.jalan, { color: '#fff', weight: 4.5, opacity: .85 }), garis(D.jalan, (f) => ({ color: f.properties.kelas === 'Jalan Lokal' ? '#B23A2E' : '#5E4B3C', weight: 2, dashArray: f.properties.kelas === 'Jalan Setapak' ? '4 4' : null }))]), true],
      dusun: ['Batas dan nama dusun', L.layerGroup([garis(D.dusun, { color: '#4A4F54', weight: 1.2, dashArray: '5 4', fill: false })]), true],
      sarana: ['Titik sarana', L.layerGroup(), true],
    };
    L.geoJSON(D.dusun).eachLayer((l) => { const c = titikDalam(l.feature.geometry); L.marker(c, { pane: 'label', interactive: false, keyboard: false, icon: L.divIcon({ className: 'wm-dusun', html: `<span>${esc(l.feature.properties.dusun)}</span>`, iconSize: [0, 0] }) }).addTo(lapis.dusun[1]); });
    /* titik label: baris mendatar terlebar di sekitar tengah poligon */
    function titikDalam(g) {
      const r = (g.type === 'MultiPolygon' ? g.coordinates.map((q) => q[0]).sort((x, y) => y.length - x.length)[0] : g.coordinates[0]);
      const ys = r.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); let best = [0, 0, 0];
      for (let k = 3; k <= 7; k++) { const y = y0 + (y1 - y0) * k / 10, xs = []; for (let i = 0; i < r.length - 1; i++) if ((r[i][1] > y) !== (r[i + 1][1] > y)) xs.push(r[i][0] + (y - r[i][1]) / (r[i + 1][1] - r[i][1]) * (r[i + 1][0] - r[i][0])); xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > best[2]) best = [y, (xs[i] + xs[i + 1]) / 2, xs[i + 1] - xs[i]]; }
      return [best[0], best[1]];
    }
    const desa = garis(D.desa, { color: '#1F2328', weight: 2.6, fill: false }).addTo(map), batasDesa = desa.getBounds();
    const pas = (anim) => { const o = { padding: [28, 28] }; if (anim && !tenang()) map.flyToBounds(batasDesa, { ...o, duration: 1.1 * pengali() + .2 }); else map.fitBounds(batasDesa, o); };
    map.fitBounds(batasDesa.pad(.5));

    /* ---- tema */
    const cache = {}, baca = (id) => (cache[id] = cache[id] || new Promise((ya, tidak) => {
      const im = new Image(); im.onerror = tidak;
      im.onload = () => { const c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, nx, ny).data, o = new Uint8Array(nx * ny); for (let i = 0; i < o.length; i++) o[i] = Math.round(d[i * 4] / 20); ya(o); };
      im.src = temaId(id).png;
    }));
    const batasGambar = L.latLngBounds(D.batas), gambarTema = L.imageOverlay('data:image/gif;base64,R0lGODlhAQABAAAAACw=', batasGambar, { opacity: .8, interactive: false, className: 'ov-tema', pane: 'tema' }).addTo(map);
    let temaKini = 'lahan', sorot = null, pekat = .8, giliran = 0;
    async function lukisTema() {
      const no = ++giliran, t = temaId(temaKini), idx = await baca(temaKini); if (no !== giliran) return;
      const w = {}; t.kelas.forEach(([k, , c]) => { w[k] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; });
      const c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d'), im = g.createImageData(nx, ny), d = im.data;
      for (let i = 0, j = 0; i < idx.length; i++, j += 4) { const q = w[idx[i]]; if (!q) continue; d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = sorot === null || sorot === idx[i] ? 255 : 38; }
      g.putImageData(im, 0, 0);
      c.toBlob((bl) => { if (no !== giliran) return; const lama = gambarTema._rpUrl, u = URL.createObjectURL(bl); gambarTema.setUrl(u); gambarTema._rpUrl = u; if (lama) setTimeout(() => URL.revokeObjectURL(lama), 1500); });
    }
    function legendaTema() {
      const t = temaId(temaKini), maks = Math.max(...t.kelas.map((k) => k[3])), tot = t.kelas.reduce((x, k) => x + k[3], 0);
      $('#wmLegend').innerHTML = `<h4>${esc(t.judul)} <small>${t.satuan === 'ha' ? 'klik kelas untuk menyorot' : 'klik dusun untuk menyorot'}</small></h4>` + t.kelas.map(([k, n, c, v], i) =>
        `<button type="button" class="row" data-kls="${k}" aria-pressed="${sorot === k}" style="--c:${c};--d:${i};--p:${(v / maks * 100).toFixed(1)}%"><span class="sw"></span><span class="nm">${esc(n)}</span><span class="v">${angka1(v)} ${esc(t.satuan)}${t.satuan === 'ha' ? `<small>${angka1(v / tot * 100)}%</small>` : ''}</span><i></i></button>`).join('');
      $('#wmSumber').textContent = `Sumber: ${t.sumber}. Hasil analisis untuk contoh, bukan peta resmi.`;
      const x = item(TEMA_PRODUK[t.id]), b = $('#wmPesan'); b.hidden = !x || x.tampil === false; if (x) { b.dataset.id = x.id; b.innerHTML = `${ikon(P.item[x.id] ? 'check' : 'plus')}${P.item[x.id] ? 'Ada di pesanan' : 'Pesan peta seperti ini'}`; }
    }
    function setTema(id) {
      temaKini = id; sorot = null;
      $$('#wmTema button').forEach((b) => { const y = b.dataset.tema === id; b.setAttribute('aria-checked', y); b.tabIndex = y ? 0 : -1; });
      legendaTema(); lukisTema();
    }
    $('#wmTema').innerHTML = D.tema.map((t) => `<button type="button" role="radio" data-tema="${t.id}"><i style="background:linear-gradient(90deg,${t.kelas.map((k, i, r) => `${k[2]} ${i / r.length * 100}% ${(i + 1) / r.length * 100}%`).join(',')})"></i>${esc(t.nama)}</button>`).join('');
    $('#wmTema').addEventListener('click', (e) => { const b = e.target.closest('[data-tema]'); if (b) setTema(b.dataset.tema); });
    $('#wmTema').addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const bs = $$('#wmTema button'), n = bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length]; setTema(n.dataset.tema); n.focus();
    });
    $('#wmLegend').addEventListener('click', (e) => { const b = e.target.closest('[data-kls]'); if (!b) return; const k = +b.dataset.kls; sorot = sorot === k ? null : k; $$('#wmLegend [data-kls]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.kls === sorot)); $('#wmLegend').classList.toggle('disorot', sorot !== null); lukisTema(); });
    $('#wmPekat').addEventListener('input', (e) => { pekat = e.target.value / 100; gambarTema.setOpacity(pekat); $('#wmPekatN').textContent = `${e.target.value}%`; });
    $('#wmPesan').addEventListener('click', (e) => { togglePilih(e.currentTarget.dataset.id); legendaTema(); });

    /* ---- klik di peta: baca semua tema pada titik itu */
    const dms = (v, a, b) => { const x = Math.abs(v), d = Math.floor(x), m = Math.floor((x - d) * 60), s = Math.round(((x - d) * 60 - m) * 60); return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″ ${v < 0 ? b : a}`; };
    const pr = L.CRS.EPSG3857, sw = pr.project(batasGambar.getSouthWest()), ne = pr.project(batasGambar.getNorthEast());
    map.on('click', async (e) => {
      const q = pr.project(e.latlng), x = Math.floor((q.x - sw.x) / (ne.x - sw.x) * nx), y = Math.floor((ne.y - q.y) / (ne.y - sw.y) * ny);
      if (x < 0 || y < 0 || x >= nx || y >= ny) return;
      const urut = ['lahan', 'lereng', 'topografi', 'kesesuaian', 'ruang', 'akses'], nilai = await Promise.all(['penduduk', ...urut].map(baca)), i = y * nx + x;
      if (!nilai[0][i]) return;
      const kls = (id, v) => temaId(id).kelas.find((k) => k[0] === v), ds = kls('penduduk', nilai[0][i]);
      L.popup({ maxWidth: 300, minWidth: 230, className: 'wm-info' }).setLatLng(e.latlng).setContent(`<b>Dusun ${esc(ds[1])}</b><small class="mono">${dms(e.latlng.lat, 'LU', 'LS')} · ${dms(e.latlng.lng, 'BT', 'BB')}</small><dl>${urut.map((id, n) => { const k = kls(id, nilai[n + 1][i]); return k ? `<div${id === temaKini ? ' class="kini"' : ''}><dt>${esc(temaId(id).nama)}</dt><dd><i style="background:${k[2]}"></i>${esc(k[1])}</dd></div>` : ''; }).join('')}</dl>`).openOn(map);
    });
    if (matchMedia('(hover: hover)').matches) { map.on('mousemove', (e) => { $('#wmKoord').textContent = `${dms(e.latlng.lat, 'LU', 'LS')}  ${dms(e.latlng.lng, 'BT', 'BB')}`; }); map.on('mouseout', () => { $('#wmKoord').textContent = ''; }); }

    /* ---- sarana dan wisata */
    const titik = D.sarana.features.map((f) => ({ ...f.properties, ll: f.geometry.coordinates, foto: String(f.properties.no).padStart(2, '0') }))
      .concat(D.wisata.features.filter((f) => !/Imanang/.test(f.properties.nama)).map((f) => ({ nama: f.properties.nama, kategori: f.properties.jenis, dusun: f.properties.dusun, ll: f.geometry.coordinates })));
    titik.forEach((t, i) => {
      t.jenis = jenisDari(t.kategori); t.i = i; const ll = [t.ll[1], t.ll[0]];
      t.m = L.marker(ll, { title: t.nama, keyboard: true, alt: t.nama, icon: L.divIcon({ className: '', iconSize: [18, 18], html: `<div class="pulse-pin" style="--c:${JENIS[t.jenis].w};width:18px;height:18px"><span></span></div>` }) })
        .bindPopup(`${t.foto ? `<img src="assets/img/foto/${t.foto}.jpg" alt="Foto ${esc(t.nama)}" width="240" height="180">` : ''}<b>${esc(t.nama)}</b><span>${esc(t.kategori)} · Dusun ${esc(t.dusun)}</span>`, { className: 'wm-foto', minWidth: 240, maxWidth: 240 });
    });
    let katS = 'Semua';
    const cocok = () => { const q = $('#wmCari').value.trim().toLowerCase(); return titik.filter((t) => (katS === 'Semua' || t.jenis === katS) && (!q || `${t.nama} ${t.kategori} ${t.dusun}`.toLowerCase().includes(q))); };
    function renderSarana() {
      const d = cocok(), ada = Object.keys(JENIS).filter((j) => titik.some((t) => t.jenis === j));
      $('#wmKat').innerHTML = ['Semua', ...ada].map((j) => `<button type="button" data-j="${j}" aria-selected="${j === katS}" aria-pressed="${j === katS}" style="--c:${j === 'Semua' ? 'transparent' : JENIS[j].w}">${j === 'Semua' ? '' : '<i></i>'}${j}</button>`).join('');
      $('#wmDaftar').innerHTML = d.length ? d.map((t) => `<button type="button" data-t="${t.i}" style="--c:${JENIS[t.jenis].w}">${t.foto ? `<img src="assets/img/foto/k${t.foto}.jpg" alt="" width="64" height="48" loading="lazy">` : `<span class="tf">${ikon('pin')}</span>`}<span><b>${esc(t.nama)}</b><small><i></i>${esc(t.kategori)} · ${esc(t.dusun)}</small></span></button>`).join('') : '<p class="muted small">Tidak ada sarana yang cocok.</p>';
      lapis.sarana[1].clearLayers(); d.forEach((t) => t.m.addTo(lapis.sarana[1]));
    }
    $('#wmCari').addEventListener('input', renderSarana);
    $('#wmKat').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) { katS = b.dataset.j; renderSarana(); } });
    $('#wmDaftar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return; const t = titik[+b.dataset.t], ll = L.latLng(t.ll[1], t.ll[0]);
      if (!map.hasLayer(lapis.sarana[1])) { lapis.sarana[1].addTo(map); $('#wmLapis [data-l="sarana"]').checked = true; }
      $$('#wmDaftar button').forEach((x) => x.classList.toggle('kini', x === b));
      if (innerWidth <= 960) $('.wm-bidang').scrollIntoView({ block: 'center', behavior: tenang() ? 'auto' : 'smooth' });
      const z = Math.max(map.getZoom(), 16); map.once('moveend', () => t.m.openPopup());
      if (tenang()) map.setView(ll, z, { animate: false }); else map.flyTo(ll, z, { duration: .9 * pengali() + .2 });
    });

    /* ---- lapisan, peta dasar, alat */
    $('#wmLapis').innerHTML = ['sarana', 'dusun', 'jalan', 'sungai', 'kontur', 'sekitar', 'jalanLuas'].map((k) => `<label class="tg"><input type="checkbox" data-l="${k}"${lapis[k][2] ? ' checked' : ''}><span></span>${esc(lapis[k][0])}</label>`).join('');
    ['sekitar', 'jalanLuas', 'kontur', 'sungai', 'jalan', 'dusun', 'sarana'].forEach((k) => { if (lapis[k][2]) lapis[k][1].addTo(map); });
    $('#wmLapis').addEventListener('change', (e) => { const l = lapis[e.target.dataset.l][1]; if (e.target.checked) l.addTo(map); else l.remove(); });
    $('#wmBase').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#wmBase button').forEach((x) => x.setAttribute('aria-pressed', x === b)); map.removeLayer(baseAktif); baseAktif = base[b.dataset.v].addTo(map); baseAktif.bringToBack(); });
    const tab = $$('.wm-pilih [data-p]');
    const bukaTab = (b) => { tab.forEach((x) => { const y = x === b; x.setAttribute('aria-selected', y); x.setAttribute('aria-pressed', y); x.tabIndex = y ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !y; }); };
    tab.forEach((b, i) => { b.addEventListener('click', () => bukaTab(b)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = tab[(i + d + tab.length) % tab.length]; bukaTab(n); n.focus(); } }); });
    bukaTab(tab[0]);
    $('#wmPas').addEventListener('click', () => { map.closePopup(); pas(true); });
    const wadah = $('#webmap'), penuh = $('#wmPenuh');
    if (!wadah.requestFullscreen) penuh.hidden = true;
    penuh.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else wadah.requestFullscreen().catch(() => toast('Layar penuh tidak tersedia di sini')); });
    document.addEventListener('fullscreenchange', () => { const y = document.fullscreenElement === wadah; penuh.setAttribute('aria-label', y ? 'Keluar dari layar penuh' : 'Layar penuh'); penuh.title = penuh.getAttribute('aria-label'); setTimeout(() => map.invalidateSize(), 120); });
    new ResizeObserver(() => map.invalidateSize()).observe(el);
    renderSarana(); setTema('lahan');
    setTimeout(() => { map.invalidateSize(); pas(true); }, 250);
  }
  const wmIO = new IntersectionObserver((ents) => {
    if (ents.some((e) => e.isIntersecting)) { wmIO.disconnect(); petaWeb(); }
  }, { rootMargin: '150px' });
  wmIO.observe($('#wmMap'));

  /* ------------------------------------------------------------------ portofolio */
  let grupPorto = 'semua', batasPorto = 12;
  const NAMA_GRUP = { tematik: 'Tematik', nontematik: 'Non-tematik', layout: 'Layout' };
  function portoCampur() {
    const semua = portoTampil();
    const g = ['tematik', 'nontematik', 'layout'].map((k) => semua.filter((p) => p.grup === k));
    const lain = semua.filter((p) => !NAMA_GRUP[p.grup]);
    const out = [];
    for (let i = 0; out.length < semua.length - lain.length; i++) g.forEach((arr) => { if (arr[i]) out.push(arr[i]); });
    return out.concat(lain);
  }
  const portoList = () => (grupPorto === 'semua' ? portoCampur() : portoTampil().filter((p) => p.grup === grupPorto));
  function renderPorto() {
    const daftar = portoList(), tampil = daftar.slice(0, batasPorto);
    const wadah = $('#porto');
    /* di ponsel tetap dua kolom agar galeri tidak memanjang menjadi satu deret gambar besar */
    const nKol = Math.max(wadah.clientWidth >= 300 ? 2 : 1, Math.min(4, Math.floor((wadah.clientWidth + 16) / 256)));
    const kol = Array.from({ length: nKol }, () => ({ h: 0, html: '' }));
    tampil.forEach((p, i) => {
      const tw = 720, th = Math.round(720 * (p.h || 1) / (p.w || 1));
      const k = kol.reduce((a, c) => (c.h < a.h ? c : a), kol[0]);
      k.h += th / tw + 0.05;
      k.html += `<button class="tile" data-i="${i}" style="--d:${i % 12}" aria-label="Buka ${esc(p.judul)}">
        <img src="${gbr(p.img, true)}" alt="${esc(p.judul)}" loading="lazy" width="${tw}" height="${th}">
        <span class="grp">${esc(NAMA_GRUP[p.grup] || p.grup || 'Karya')}</span><span class="cap">${esc(p.judul)}</span></button>`;
    });
    wadah.style.setProperty('--kol', nKol);
    wadah.innerHTML = kol.map((c) => `<div class="m-kol">${c.html}</div>`).join('');
    const more = $('#portoMore');
    more.hidden = daftar.length <= batasPorto;
    more.textContent = `Muat lebih banyak (${daftar.length - tampil.length} lagi)`;
  }
  $('#filterPorto').addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    grupPorto = b.dataset.g;
    batasPorto = 12;
    $$('#filterPorto button').forEach((x) => x.setAttribute('aria-selected', x === b));
    renderPorto();
  });
  $('#portoMore').addEventListener('click', () => { batasPorto += 12; renderPorto(); });
  let lebarPorto = 0;
  addEventListener('resize', () => { const w = $('#porto').clientWidth; if (Math.abs(w - lebarPorto) > 60) { lebarPorto = w; renderPorto(); } });
  $('#porto').addEventListener('click', (e) => {
    const t = e.target.closest('.tile');
    if (t) bukaLightbox(portoList(), +t.dataset.i);
  });

  /* ------------------------------------------------------------------ lightbox (zoom & geser) */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbStage = $('#lbStage');
  const LB = { list: [], i: 0, s: 1, x: 0, y: 0, fit: 1, kembali: null };
  const terapkan = (anim) => {
    lbImg.classList.toggle('anim', !!anim);
    lbImg.style.transform = `translate(${LB.x}px, ${LB.y}px) scale(${LB.s})`;
  };
  function pas(anim) {
    const W = lbStage.clientWidth, H = lbStage.clientHeight, w = lbImg.naturalWidth || 1, h = lbImg.naturalHeight || 1;
    LB.fit = Math.min((W * 0.94) / w, (H * 0.94) / h);
    LB.s = LB.fit;
    LB.x = (W - w * LB.s) / 2;
    LB.y = (H - h * LB.s) / 2;
    terapkan(anim);
  }
  function zoomDi(f, cx, cy, anim) {
    const s2 = Math.min(LB.fit * 10, Math.max(LB.fit * 0.7, LB.s * f));
    LB.x = cx - (cx - LB.x) * (s2 / LB.s);
    LB.y = cy - (cy - LB.y) * (s2 / LB.s);
    LB.s = s2;
    terapkan(anim);
  }
  function tampilLB() {
    const it = LB.list[LB.i];
    $('#lbCap').textContent = `${it.judul}  (${LB.i + 1}/${LB.list.length})`;
    lbImg.style.opacity = 0;
    lbImg.onload = () => {
      pas(false);
      LB.s = LB.fit * 0.94;
      terapkan(false);
      requestAnimationFrame(() => { lbImg.style.opacity = 1; pas(true); });
    };
    lbImg.alt = it.judul;
    lbImg.src = gbr(it.img, false);
    $('#lbPrev').hidden = $('#lbNext').hidden = LB.list.length < 2;
    $('#lbPesan').hidden = !(it.item || it.layout);
  }
  function bukaLightbox(list, i) {
    if (!list.length) return;
    LB.list = list;
    LB.i = Math.max(0, i);
    LB.kembali = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    tampilLB();
    $('#lbClose').focus();
  }
  function tutupLB() {
    lb.hidden = true;
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
    if (LB.kembali) LB.kembali.focus();
  }
  const geserLB = (d) => { LB.i = (LB.i + d + LB.list.length) % LB.list.length; tampilLB(); };
  $('#lbClose').addEventListener('click', tutupLB);
  $('#lbPrev').addEventListener('click', () => geserLB(-1));
  $('#lbNext').addEventListener('click', () => geserLB(1));
  $('#lbFit').addEventListener('click', () => pas(true));
  $('#lbIn').addEventListener('click', () => zoomDi(1.5, lbStage.clientWidth / 2, lbStage.clientHeight / 2, true));
  $('#lbOut').addEventListener('click', () => zoomDi(1 / 1.5, lbStage.clientWidth / 2, lbStage.clientHeight / 2, true));
  $('#lbPesan').addEventListener('click', () => {
    const it = LB.list[LB.i];
    if (it.item) togglePilih(it.item, true);
    if (it.layout) pilihLayout(it.layout, true);
    tutupLB();
    if ($('#checkout').hidden) bukaPesan(it.item ? 1 : 2); else keLangkah(it.item ? 1 : 2, true);
  });
  lbStage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = lbStage.getBoundingClientRect();
    zoomDi(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top, false);
  }, { passive: false });
  lbStage.addEventListener('dblclick', (e) => {
    const r = lbStage.getBoundingClientRect();
    if (LB.s > LB.fit * 1.3) pas(true); else zoomDi(2.4, e.clientX - r.left, e.clientY - r.top, true);
  });
  const ptr = new Map();
  let jarak0 = 0;
  lbStage.addEventListener('pointerdown', (e) => {
    lbStage.setPointerCapture(e.pointerId);
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lbStage.classList.add('drag');
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; jarak0 = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  lbStage.addEventListener('pointermove', (e) => {
    if (!ptr.has(e.pointerId)) return;
    const lama = ptr.get(e.pointerId);
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptr.size === 1) {
      LB.x += e.clientX - lama.x;
      LB.y += e.clientY - lama.y;
      terapkan(false);
    } else if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = lbStage.getBoundingClientRect();
      if (jarak0) zoomDi(d / jarak0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, false);
      jarak0 = d;
    }
  });
  const lepas = (e) => { ptr.delete(e.pointerId); if (!ptr.size) lbStage.classList.remove('drag'); jarak0 = 0; };
  lbStage.addEventListener('pointerup', lepas);
  lbStage.addEventListener('pointercancel', lepas);
  addEventListener('resize', () => { if (!lb.hidden) pas(false); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') tutupLB();
    else if (e.key === 'ArrowRight') geserLB(1);
    else if (e.key === 'ArrowLeft') geserLB(-1);
    else if (e.key === '+' || e.key === '=') $('#lbIn').click();
    else if (e.key === '-') $('#lbOut').click();
    else if (e.key === 'Tab') {
      const f = $$('button:not([hidden])', lb), i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ------------------------------------------------------------------ pemesanan: lembar terpandu 4 langkah */
  const namaLangkah = (n) => ['', 'Pilih peta', 'Kebutuhan peta', 'Layout & waktu', 'Data & kirim'][n];
  const labelLangkah = (n) => ['Lanjut', 'Lanjut: isi kebutuhan', 'Lanjut: layout & waktu', 'Lanjut: data & kirim'][n] || 'Lanjut';
  const co = $('#checkout');
  let coKembali = null;
  const hariIni = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const keTanggal = (v) => { const [y, m, d] = String(v).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
  const tglIndo = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  const tglPendek = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  const sisaHari = () => { const d = keTanggal(P.tanggal); return d ? Math.round((d - hariIni()) / 864e5) : null; };
  const tambahHari = (n) => { const d = hariIni(); d.setDate(d.getDate() + n); return isoLokal(d); };

  const terjawab = (q) => (q.ganda ? !q.wajib || P.isi[q.id].length > 0 : P.isi[q.id] !== null);
  const mahasiswa = () => P.isi.klien === 0 && !hanyaBantu();
  const mhsLengkap = () => !mahasiswa() || (!!P.univ.trim() && !!P.nim.trim() && (adaKkn() || P.kkn !== null));
  function valid(n) {
    if (n === 1) return adaPeta() || !!P.bantu;
    if (n === 2) return hanyaBantu() || (tanyaTampil().every(terjawab) && mhsLengkap());
    if (n === 3) return !!layoutAktif() && (P.fleksibel || (!!P.tanggal && sisaHari() >= hariMinimal()));
    if (n === 4) return !!P.wilayah.trim() && !!P.nama.trim() && (P.ukuran !== 'lain' || !!P.ukuranLain.trim());
    return true;
  }
  const salahPertama = (sampai) => { for (let i = 1; i < sampai; i++) if (!valid(i)) return i; return 0; };

  function bukaPesan(ke) {
    if (typeof ke === 'number') P.langkah = ke;
    if (!P.langkah || P.langkah > 4) P.langkah = adaPeta() || P.bantu ? Math.min(P.langkah || 1, 4) : 1;
    coKembali = document.activeElement;
    co.hidden = false;
    document.body.classList.add('co-buka');
    $('#orderBar').hidden = true;
    siapkanLayout();
    renderPesanan();
    keLangkah(salahPertama(P.langkah) || P.langkah, true);
    setTimeout(() => $('#coJudul').focus(), 60);
  }
  function tutupPesan() {
    co.hidden = true;
    document.body.classList.remove('co-buka');
    rincianMobil(false);
    if (P.langkah === 5) P.langkah = 4;
    simpanP();
    renderStatus();
    barPesanan();
    if (coKembali && coKembali.focus && document.contains(coKembali)) coKembali.focus();
  }
  $('#coJudul').tabIndex = -1;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buka-pesan]');
    if (!b) return;
    e.preventDefault();
    menu.classList.remove('open');
    bukaPesan();
  });
  $('#coTutup').addEventListener('click', tutupPesan);
  co.addEventListener('click', (e) => { if (e.target === co) tutupPesan(); });
  co.addEventListener('keydown', (e) => {
    if (!lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); if ($('#coSum').classList.contains('buka')) rincianMobil(false); else tutupPesan(); return; }
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, select, textarea, summary, [tabindex="0"]', $('.co-box'))
        .filter((x) => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // hanya minta dibantu memilih: lewati langkah kebutuhan, layout, dan waktu
  const hanyaBantu = () => !!P.bantu && !adaPeta();
  const labelLanjut = () => (P.langkah === 1 && hanyaBantu() ? 'Lanjut: isi nama & wilayah' : labelLangkah(P.langkah));
  function keLangkah(n, paksa) {
    if (hanyaBantu() && (n === 2 || n === 3)) {
      if (!P.modeLay) P.modeLay = 'serahkan';
      if (!P.tanggal) P.fleksibel = true;
      renderRingkas();
      n = P.langkah >= 4 ? 1 : 4;
    }
    let salah = 0;
    if (!paksa && n <= 4) { salah = salahPertama(n); if (salah) n = salah; }
    P.langkah = Math.max(1, Math.min(5, n));
    if (P.langkah === 3 && !P.modeLay) { P.modeLay = 'serahkan'; renderLayMode(); renderRingkas(); }
    simpanP();
    $$('.co-pane').forEach((s) => {
      const aktif = +s.dataset.step === P.langkah;
      if (aktif && s.hidden) { s.hidden = false; s.classList.remove('masuk'); void s.offsetWidth; s.classList.add('masuk'); }
      else if (!aktif) s.hidden = true;
    });
    $$('.co-err').forEach((e) => { e.hidden = true; });
    $('#coStep').textContent = P.langkah <= 4 ? `Langkah ${P.langkah} dari 4` : 'Selesai';
    $('#coJudul').textContent = P.langkah <= 4 ? namaLangkah(P.langkah) : 'Pesanan siap dikirim';
    $$('#coDots li').forEach((li, i) => {
      const k = i + 1;
      li.classList.toggle('aktif', k === P.langkah);
      li.classList.toggle('selesai', (k < P.langkah || P.langkah === 5) && valid(k));
      const b = li.querySelector('button');
      if (k === P.langkah) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('#wizBack').hidden = P.langkah === 1 || P.langkah === 5;
    $('#wizNext').hidden = P.langkah >= 4;
    $('#wizNext').innerHTML = `${labelLanjut()}${ikon('right')}`;
    $('#kirimWA').hidden = P.langkah !== 4;
    $('.co-foot').hidden = P.langkah === 5;
    $('.co-box').classList.toggle('tamat', P.langkah === 5);
    $('#orderForm').scrollTo({ top: 0, behavior: 'instant' });
    if (P.langkah === 4) renderRincian();
    if (salah) tandaiSalah(salah);
    document.dispatchEvent(new CustomEvent('rp:langkah', { detail: P.langkah }));
  }
  function tandaiSalah(n) {
    const err = $('#err' + n);
    if (n === 2) {
      const kurang = tanyaTampil().filter((q) => !terjawab(q)).map((q) => $(`[data-tanya="${q.id}"]`));
      kurang.forEach((b) => { b.classList.add('salah'); b.querySelector('.err').hidden = false; });
      if (mahasiswa()) {
        [['#fUniv', P.univ], ['#fNim', P.nim]].forEach(([id, v]) => {
          const f = $(id).closest('.fld'), kosong = !v.trim();
          f.classList.toggle('salah', kosong);
          f.querySelector('.err').hidden = !kosong;
          $(id).setAttribute('aria-invalid', kosong);
        });
        $('#errKkn').hidden = adaKkn() || P.kkn !== null;
        if (!kurang[0] && !mhsLengkap()) { $('#mhs').scrollIntoView({ block: 'center', behavior: tenang() ? 'auto' : 'smooth' }); setTimeout(() => (!P.univ.trim() ? $('#fUniv') : !P.nim.trim() ? $('#fNim') : $('[data-kkn]')).focus({ preventScroll: true }), 80); }
      }
      if (kurang[0]) { kurang[0].scrollIntoView({ block: 'center', behavior: tenang() ? 'auto' : 'smooth' }); setTimeout(() => kurang[0].querySelector('button').focus({ preventScroll: true }), 80); }
      return;
    }
    if (n === 3) {
      err.textContent = !layoutAktif() ? 'Pilih salah satu contoh layout, atau ganti ke pilihan pertama.'
        : P.tanggal && !P.fleksibel ? `Tanggalnya terlalu cepat. Pilih ${tglIndo(tambahHari(hariMinimal()))} atau setelahnya.` : 'Pilih kapan peta dibutuhkan (atau “Tidak buru-buru”).';
    }
    if (err) {
      err.hidden = false;
      err.classList.remove('goyang');
      void err.offsetWidth;
      err.classList.add('goyang');
      err.scrollIntoView({ block: 'nearest', behavior: tenang() ? 'auto' : 'smooth' });
    }
    if (n === 4) {
      const wajib = [['#fNama', P.nama], ['#fWilayah', P.wilayah], ...(P.ukuran === 'lain' ? [['#fUkuran', P.ukuranLain]] : [])];
      wajib.forEach(([id, v]) => {
        const f = $(id).closest('.fld'), kosong = !String(v).trim();
        f.classList.toggle('salah', kosong);
        f.querySelector('.err').hidden = !kosong;
        $(id).setAttribute('aria-invalid', kosong);
      });
      const pertama = wajib.find(([, v]) => !String(v).trim());
      if (pertama) setTimeout(() => $(pertama[0]).focus(), 80);
    }
  }
  $('#wizNext').addEventListener('click', () => {
    if (!valid(P.langkah)) { tandaiSalah(P.langkah); return; }
    keLangkah(P.langkah + 1);
  });
  $('#wizBack').addEventListener('click', () => keLangkah(P.langkah - 1, true));
  $('#coDots').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) keLangkah(+b.dataset.ke); });
  $('#orderForm').addEventListener('submit', (e) => { e.preventDefault(); if (P.langkah < 4) $('#wizNext').click(); });

  /* langkah 1: peta */
  let pickKat = 'semua';
  function renderCart() {
    const rows = daftarPesan(), tutup = hargaTutup();
    const khusus = P.khusus.map((x, i) => `<div class="cart-row" style="--c:var(--accent)"><i class="dot"></i>
        <div class="cr-n"><b>${esc(x.n)}</b><small>Permintaan khusus${x.k ? ' · ' + esc(x.k) : ''}</small></div>
        <div class="qty" role="group" aria-label="Jumlah ${esc(x.n)}">
          <button type="button" data-kq="-1" data-i="${i}" aria-label="Kurangi jumlah">−</button><span aria-live="polite">${x.q}</span>
          <button type="button" data-kq="1" data-i="${i}" aria-label="Tambah jumlah">+</button></div>
        <b class="cr-h">Menyusul</b>
        <button type="button" class="icon-btn sm" data-khapus="${i}" aria-label="Hapus ${esc(x.n)}">${ikon('trash')}</button></div>`).join('');
    $('#cart').innerHTML = rows.length || khusus ? rows.map(({ x, q }) => {
      const k = kat(x.kat);
      return `<div class="cart-row" style="--c:${esc(k.warna)}"><i class="dot"></i>
        <div class="cr-n"><b>${esc(x.nama)}</b><small>${esc(k.nama)}</small></div>
        <div class="qty" role="group" aria-label="Jumlah ${esc(x.nama)}">
          <button type="button" data-qty="-1" data-id="${esc(x.id)}" aria-label="Kurangi jumlah">−</button><span aria-live="polite">${q}</span>
          <button type="button" data-qty="1" data-id="${esc(x.id)}" aria-label="Tambah jumlah">+</button></div>
        ${tutup && x.kat === 'kkn' ? `<b class="cr-h nanti">${NANTI}</b>` : `<b class="cr-h">${rupiah(hargaPeta(x) * q)}</b>`}
        <button type="button" class="icon-btn sm" data-hapus="${esc(x.id)}" aria-label="Hapus ${esc(x.nama)}">${ikon('trash')}</button></div>`;
    }).join('') + khusus + '<p class="cart-tips">Butuh peta yang sama untuk beberapa wilayah? Ubah jumlahnya dengan tombol − / +.</p>'
      : `<p class="cart-kosong">${P.bantu ? 'Anda minta dibantu memilih jenis peta. Boleh tetap menambah peta dari daftar di bawah.' : 'Belum ada peta. Pilih dari daftar <b>Tambah jenis peta</b> di bawah.'}</p>`;
    $('#fBantu').checked = !!P.bantu;
    renderIsi();
    if (valid(1)) $('#err1').hidden = true;
  }
  /* langkah 2: kebutuhan peta, dengan gambar contoh untuk tingkat detail */
  const GAMBAR = { rinci: n=>{const rumah=[[24,16],[36,14],[48,13],[24,42],[37,41],[50,40],[92,34],[104,33],[92,50],[104,50],[78,60],[64,62]];
return `<svg class="ex" viewBox="0 0 130 78" aria-hidden="true"><path d="M8 12 58 5l60 8 5 42-32 17-66-2L6 48Z" fill="#efe7c4" stroke="#6b4a22" stroke-width="2" stroke-dasharray="6 3"/>${n>1?'<path d="M70 6c-6 16 12 24 4 38s-14 16-12 27" fill="none" stroke="#2f8fc4" stroke-width="4"/><path d="M30 31 32 69M98 24 96 69" stroke="#8a6a3a" stroke-width="1.8"/>':''}${n>2?'<path d="M14 50 58 47M82 43 120 41M52 28 54 46M112 22 112 42" stroke="#8a6a3a" stroke-width="1.2"/>'+rumah.map(([x,y])=>`<rect x="${x}" y="${y}" width="6" height="5" fill="#7a3b2e"/>`).join(''):''}<path d="M7 33 121 23" stroke="#c2452d" stroke-width="3.5"/>${n>1?'<circle cx="42" cy="54" r="4" fill="#12242f"/><circle cx="106" cy="18" r="4" fill="#12242f"/>':''}</svg>`} };
  const MHS = `<div class="mhs" id="mhs" hidden>
      <div class="of-grid">
        <label class="fld"><span>Universitas <em>*</em></span><input id="fUniv" autocomplete="organization" placeholder="mis. Universitas Sulawesi Barat"><small class="err" hidden>Universitas wajib diisi.</small></label>
        <label class="fld"><span>NIM <em>*</em></span><input id="fNim" autocomplete="off" placeholder="mis. D0123456"><small class="err" hidden>NIM wajib diisi.</small></label>
      </div>
      <div id="mhsKkn"><p class="mhs-t" id="tq-kkn">Petanya untuk apa? <em>*</em></p>
        <div class="opsi" role="radiogroup" aria-labelledby="tq-kkn">${[['1', 'Program KKN', 'Bisa memilih contoh layout'], ['0', 'Tugas kuliah atau penelitian', '']].map(([v, a, b]) => `<button type="button" class="opt" role="radio" aria-checked="false" data-kkn="${v}"><span class="opt-tx"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span><span class="ck">${ikon('check')}</span></button>`).join('')}</div>
        <small class="err" id="errKkn" role="alert" hidden>Pilih salah satu.</small></div>
      <p class="muted small">Harga mahasiswa berlaku setelah foto kartu mahasiswa dicek lewat WhatsApp.</p></div>`;
  $('#tanya').innerHTML = TANYA.map((q) => `<div class="co-blok tanya" data-tanya="${q.id}"><h3 id="tq-${q.id}">${esc(q.tanya)}</h3><p class="khusus-peta" data-khusus hidden></p>${q.ket ? `<p class="muted small">${esc(q.ket)}</p>` : ''}
    <div class="opsi" role="${q.ganda ? 'group' : 'radiogroup'}" aria-labelledby="tq-${q.id}">${q.pilihan.map(([a, b], i) => `<button type="button" class="opt" role="${q.ganda ? 'checkbox' : 'radio'}" aria-checked="false" data-v="${i}">
      ${GAMBAR[q.id] ? GAMBAR[q.id](i + 1) : ''}<span class="opt-tx"><b>${esc(a)}</b>${b || q.ganda ? `<small>${esc(b)}</small>` : ''}</span><span class="ck">${ikon('check')}</span></button>`).join('')}</div>
    <small class="err" role="alert" hidden>${q.ganda ? 'Pilih minimal satu.' : 'Pilih salah satu.'}</small>${q.id === 'klien' ? MHS : ''}</div>`).join('');
  $('#tanya').addEventListener('click', (e) => {
    const kk = e.target.closest('[data-kkn]');
    if (kk) { P.kkn = kk.dataset.kkn === '1'; simpanP(); renderPesanan(); return; }
    const b = e.target.closest('[data-v]');
    if (!b) return;
    const q = TANYA.find((x) => x.id === b.closest('[data-tanya]').dataset.tanya), v = +b.dataset.v;
    if (!q.ganda) P.isi[q.id] = v;
    else P.isi[q.id] = P.isi[q.id].includes(v) ? P.isi[q.id].filter((i) => i !== v) : [...P.isi[q.id], v].sort();
    simpanP();
    renderPesanan();
  });
  function renderIsi() {
    TANYA.forEach((q) => {
      const el = $(`[data-tanya="${q.id}"]`), v = P.isi[q.id];
      const tampil = pilihanTampil(q.id), semua = untukPeta(q.id), khusus = catatanKhusus(q.id);
      el.querySelectorAll('[data-v]').forEach((b) => {
        const i = +b.dataset.v;
        b.setAttribute('aria-checked', q.ganda ? v.includes(i) : v === i);
        b.hidden = !tampil.includes(i);
        if (q.ganda) { const d = untukPeta(q.id, i); b.querySelector('small').textContent = d.length && d.length < semua.length ? `Khusus ${namaPeta(d)}` : ''; }
      });
      el.hidden = !tanyaTampil().includes(q);
      el.querySelector('[data-khusus]').textContent = khusus;
      el.querySelector('[data-khusus]').hidden = !khusus;
      if (terjawab(q)) { el.classList.remove('salah'); el.querySelector('.err').hidden = true; }
    });
    /* peta yang isinya baku: jelaskan isinya, tambahan lain lewat catatan */
    const baku = daftarPesan().map(({ x }) => x).filter((x) => !punya(x, 'pilihIsi'));
    $('#isiBaku').hidden = !baku.length;
    $('#isiBaku').innerHTML = baku.length ? `${baku.slice(0, 4).map((x) => `<b>${esc(x.nama)}</b> berisi ${esc(String(x.isi || '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()))}.`).join(' ')}${baku.length > 4 ? ` Begitu juga ${baku.length - 4} peta lain.` : ''} Ingin menambahkan isi lain? Tulis di catatan pada langkah terakhir.` : '';
    $('#mhs').hidden = P.isi.klien !== 0;
    $('#mhsKkn').hidden = adaKkn();
    $$('[data-kkn]').forEach((b) => b.setAttribute('aria-checked', P.kkn === (b.dataset.kkn === '1')));
    if (P.kkn !== null) $('#errKkn').hidden = true;
  }
  $('#cart').addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (q) { setQty(q.dataset.id, (P.item[q.dataset.id] || 0) + +q.dataset.qty, true); return; }
    const h = e.target.closest('[data-hapus]');
    if (h) { setQty(h.dataset.hapus, 0); return; }
    const kq = e.target.closest('[data-kq]'), kh = e.target.closest('[data-khapus]');
    if (kq) { const x = P.khusus[+kq.dataset.i], q = x.q + +kq.dataset.kq; if (q > 0) { x.q = Math.min(99, q); simpanKhusus(); } else hapusKhusus(+kq.dataset.i); }
    if (kh) hapusKhusus(+kh.dataset.khapus);
  });

  /* permintaan peta di luar katalog: formulir yang sama dipakai di menu peta dan di lembar pemesanan */
  function simpanKhusus() { simpanP(); hitungKatalog(); renderPesanan(); }
  function hapusKhusus(i) { const [x] = P.khusus.splice(i, 1); simpanKhusus(); if (x) toast(`${x.n} dihapus dari pesanan`); }
  $$('[data-minta]').forEach((el) => {
    const id = 'minta-' + el.dataset.minta;
    el.innerHTML = `<div class="mt-teks"><h3>Peta yang Anda cari tidak ada?</h3>
        <p>Tulis saja peta yang Anda butuhkan. Kami cek datanya, lalu kabari harga dan waktunya lewat WhatsApp.</p></div>
      <div class="mt-form">
        <label class="fld"><span>Peta yang dibutuhkan <em>*</em></span><input id="${id}-n" maxlength="100" placeholder="mis. Peta pemodelan banjir" autocomplete="off"><small class="err" id="${id}-e" role="alert" hidden>Tulis dulu nama petanya.</small></label>
        <label class="fld"><span>Keterangan <small>(opsional)</small></span><textarea id="${id}-k" rows="2" maxlength="400" placeholder="Isi peta, tujuan, atau contoh yang Anda punya"></textarea></label>
        <button type="button" class="btn btn-primary" data-minta-kirim>${ikon('plus')}Tambah permintaan</button>
      </div>`;
    const n = $(`#${id}-n`), k = $(`#${id}-k`), er = $(`#${id}-e`);
    const salah = (ya) => { er.hidden = !ya; n.closest('.fld').classList.toggle('salah', ya); if (ya) { n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', er.id); } else { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); } };
    const tambah = () => {
      const nama = n.value.replace(/\s+/g, ' ').trim(), ket = k.value.replace(/\s+/g, ' ').trim();
      if (!nama) { salah(true); n.focus(); return; }
      const sama = P.khusus.find((x) => x.n.toLowerCase() === nama.toLowerCase());
      if (sama) { if (ket) sama.k = ket; } else if (P.khusus.length >= 10) { toast('Maksimal 10 permintaan khusus per pesanan'); return; } else { mulaiBersih(); P.khusus.push({ n: nama, k: ket, q: 1 }); }
      n.value = ''; k.value = ''; salah(false); simpanKhusus();
      toast(sama ? `${nama} sudah ada, keterangannya diperbarui` : `${nama} masuk pesanan`);
    };
    el.querySelector('[data-minta-kirim]').addEventListener('click', tambah);
    n.addEventListener('input', () => { if (n.value.trim()) salah(false); });
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tambah(); } });
  });
  /* dari hasil pencarian kosong: isi formulir dengan kata yang dicari */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-minta-isi]');
    if (!b) return;
    const m = b.dataset.mintaIsi, kata = (m === 'kat' ? kueri : $('#pickCari').value).trim(), n = $(`#minta-${m}-n`);
    if (kata) { n.value = /^peta\b/i.test(kata) ? kata : `Peta ${kata}`; n.dispatchEvent(new Event('input')); }
    n.closest('[data-minta]').scrollIntoView({ block: 'center', behavior: tenang() ? 'auto' : 'smooth' });
    n.focus({ preventScroll: true });
  });
  $('#fBantu').addEventListener('change', (e) => { P.bantu = e.target.checked; simpanP(); renderPesanan(); });
  function renderPickKat() {
    if (pickKat !== 'semua' && !katTampil().some((k) => k.id === pickKat)) pickKat = 'semua';
    $('#pickKat').innerHTML = `<button type="button" role="tab" data-pk="semua" aria-selected="${pickKat === 'semua'}">Semua</button>` +
      katTampil().map((k) => `<button type="button" role="tab" data-pk="${esc(k.id)}" style="--c:${esc(k.warna)}" aria-selected="${pickKat === k.id}"><i></i>${esc(k.nama)}</button>`).join('');
  }
  function renderPicker() {
    const q = $('#pickCari').value.trim();
    const daftar = katalogTampil().filter((x) => (pickKat === 'semua' || x.kat === pickKat) &&
      (!q || cocokCari(x, q)));
    $('#pickList').innerHTML = daftar.length ? daftar.map((x) => {
      const ada = !!P.item[x.id];
      return `<div class="pick-row${ada ? ' ada' : ''}" style="--c:${esc(kat(x.kat).warna)}"><i class="dot"></i>
        <span class="pr-n">${esc(x.nama)}<small>${esc(kat(x.kat).nama)}</small></span><b${x.kat === 'kkn' ? ' class="nanti"' : ''}>${teksHarga(x, NANTI)}</b>
        <button type="button" class="btn sm ${ada ? 'btn-primary' : 'btn-ghost'}" data-tambah="${esc(x.id)}" aria-pressed="${ada}">${ikon(ada ? 'check' : 'plus')}${ada ? 'Ditambahkan' : 'Tambah'}</button></div>`;
    }).join('') : `<div class="pick-kosong"><p class="muted small">Peta ini belum ada di daftar, tetapi tetap bisa diminta.</p><button type="button" class="btn btn-ghost sm" data-minta-isi="co">${ikon('plus')}Minta peta ini</button></div>`;
  }
  $('#pickCari').addEventListener('input', renderPicker);
  $('#pickKat').addEventListener('click', (e) => { const b = e.target.closest('[data-pk]'); if (b) { pickKat = b.dataset.pk; renderPickKat(); renderPicker(); } });
  $('#pickList').addEventListener('click', (e) => { const b = e.target.closest('[data-tambah]'); if (b) togglePilih(b.dataset.tambah); });

  /* langkah 3: layout */
  function renderLayMode() {
    const h = K.hargaLayout, contoh = bolehContoh(), pilih = P.modeLay === 'contoh' && !contoh ? 'serahkan' : P.modeLay || 'serahkan';
    const MODE = [
      adaKkn() ? { id: 'serahkan', ikon: 'file', nama: 'Sesuai contoh peta', desk: 'Layoutnya sama dengan contoh peta yang Anda pilih.', harga: 'Tanpa tambahan' }
        : { id: 'serahkan', ikon: 'user', nama: 'Serahkan ke Ruang Peta', desk: 'Kami pilihkan layout yang paling cocok untuk peta Anda.', harga: 'Tanpa tambahan' },
      ...(contoh ? [{ id: 'contoh', ikon: 'grid', nama: 'Pilih dari contoh', desk: `${layoutTampil().length} layout siap pakai, sebagian besar dengan foto lokasi.`, harga: `+${rupiah(h.polos)} tanpa kode QR, +${rupiah(h.qr)} dengan kode QR` }] : []),
      { id: 'kustom', ikon: 'pencil', nama: 'Layout sendiri', desk: 'Gambar dengan pulpen atau jari, scan sketsa, atau atur dengan tombol.', harga: `+${rupiah(h.sendiri)}` },
    ];
    $('#layMode').innerHTML = MODE.map((m) => `<button type="button" class="opt besar" role="radio" aria-checked="${pilih === m.id}" data-mode-lay="${m.id}">
      <span class="opt-ic">${ikon(m.ikon)}</span><span class="opt-tx"><b>${m.nama}</b><small>${esc(m.desk)}</small><em>${m.harga}</em></span>
      <span class="ck">${ikon('check')}</span></button>`).join('');
    $('#layMode').classList.toggle('dua', !contoh);
    $$('[data-qr]').forEach((b) => b.setAttribute('aria-checked', P.qr === (b.dataset.qr === '1')));
    $('#qrPolos').textContent = `+${rupiah(h.polos)}/peta`;
    $('#qrIsi').textContent = `+${rupiah(h.qr)}/peta`;
    $('#layContoh').hidden = !contoh || P.modeLay !== 'contoh';
    $('#layKustom').hidden = P.modeLay !== 'kustom';
  }
  $('#layMode').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode-lay]');
    if (!b) return;
    P.modeLay = b.dataset.modeLay;
    if (P.modeLay === 'kustom') P.rancang = { ...B };
    simpanP();
    renderLayMode();
    renderLayPick();
    renderLayout();
    renderWaktu();
    renderRingkas();
    const tujuan = P.modeLay === 'contoh' ? $('#layContoh') : P.modeLay === 'kustom' ? $('#layKustom') : null;
    if (tujuan) setTimeout(() => tujuan.scrollIntoView({ block: 'nearest', behavior: tenang() ? 'auto' : 'smooth' }), 60);
  });
  function renderLayPick() {
    $('#layPick').innerHTML = layoutTampil().map((l) => {
      const cek = P.modeLay === 'contoh' && P.layout === l.id;
      return `<div class="opt lay-opt" role="radio" tabindex="0" aria-checked="${cek}" data-pilih-lay="${esc(l.id)}">
        <span class="opt-im">${l.img ? `<img src="${gbr(l.img, true)}" alt="" loading="lazy" width="720" height="500">` : ikon('grid')}</span>
        <span class="opt-tx"><b>${esc(l.nama)}</b></span>
        ${l.img ? `<button type="button" class="opt-zoom" data-lihat-lay="${esc(l.id)}" aria-label="Perbesar ${esc(l.nama)}">${ikon('expand')}</button>` : ''}
        <span class="ck">${ikon('check')}</span></div>`;
    }).join('');
  }
  $('#layQr').addEventListener('click', (e) => { const b = e.target.closest('[data-qr]'); if (b) { P.qr = b.dataset.qr === '1'; simpanP(); renderPesanan(); } });
  $('#layPick').addEventListener('click', (e) => {
    const z = e.target.closest('[data-lihat-lay]');
    if (z) {
      e.stopPropagation();
      const daftar = layoutTampil().filter((l) => l.img);
      bukaLightbox(daftar.map((l) => ({ img: l.img, judul: 'Layout · ' + l.nama, layout: l.id })), daftar.findIndex((l) => l.id === z.dataset.lihatLay));
      return;
    }
    const b = e.target.closest('[data-pilih-lay]');
    if (b) { pilihLayout(b.dataset.pilihLay, true); }
  });
  $('#layPick').addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-pilih-lay]');
    if (b && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-lihat-lay]')) { e.preventDefault(); pilihLayout(b.dataset.pilihLay, true); }
  });

  /* langkah 3: waktu */
  const CEPAT = [{ id: '3', t: '3 hari lagi', n: 3 }, { id: '7', t: '1 minggu lagi', n: 7 }, { id: '14', t: '2 minggu lagi', n: 14 }, { id: 'bebas', t: 'Tidak buru-buru' }];
  function renderWaktu() {
    const min = hariMinimal();
    const rows = daftarPesan(), kelas = Math.max(...rows.map(({ x }) => kelasPeta(x)));
    $('#kelasInfo').hidden = !rows.length;
    if (rows.length) $('#kelasInfo').innerHTML = `Tingkat kesulitan pesanan ini <b>kelas ${kelas} dari 6</b>. Paling cepat selesai dalam <b>${min} hari</b>, jadi ${min <= 3 ? 'bisa dipesan untuk 3 hari lagi' : 'belum bisa untuk 3 hari lagi'}.`;
    const inp = $('#fTanggal');
    inp.min = tambahHari(min);
    if (inp.value !== (P.fleksibel ? '' : P.tanggal)) inp.value = P.fleksibel ? '' : (P.tanggal || '');
    const pilihanWaktu = min && !CEPAT.some((c) => c.n === min) ? [{ id: 'segera', t: `Secepatnya (${min} hari)`, n: min }, ...CEPAT] : CEPAT;
    $('#tglCepat').innerHTML = pilihanWaktu.map((c) => {
      const on = c.id === 'bebas' ? !!P.fleksibel : (!P.fleksibel && P.tanggal === tambahHari(c.n));
      return `<button type="button" role="radio" aria-checked="${on}" data-cepat="${c.id}"${c.n < min ? ' aria-disabled="true"' : ''}>${ikon('calendar')}${c.t}</button>`;
    }).join('');
    const sisa = P.fleksibel ? null : sisaHari();
    const info = $('#tglInfo');
    info.className = 'hint';
    if (P.fleksibel) info.textContent = `Tidak buru-buru: selesai sekitar ${Math.max(BATAS_CEPAT, min)} hari.`;
    else if (!P.tanggal) { info.textContent = 'Pilih salah satu pilihan di atas, atau isi tanggal.' + (min ? ` Pesanan ini paling cepat selesai ${tglIndo(tambahHari(min))} (${min} hari).` : ''); info.classList.add('kosong'); }
    else if (sisa < 0) { info.textContent = 'Tanggal itu sudah lewat. Pilih tanggal lain.'; info.classList.add('warn'); }
    else if (sisa < min) { info.innerHTML = `Pesanan ini butuh minimal ${min} hari. Pilih <b>${esc(tglIndo(tambahHari(min)))}</b> atau setelahnya.`; info.classList.add('warn'); }
    else {
      let t = `Dibutuhkan <b>${esc(tglIndo(P.tanggal))}</b> (${sisa === 0 ? 'hari ini' : sisa + ' hari lagi'}).`;
      if (!min) t += ' Harga dan waktunya kami kabari lewat WhatsApp.';
      else if (hariCepat()) t += ' Harganya lebih tinggi karena kurang dari 7 hari.';
      info.innerHTML = t;
    }
    if (valid(3)) $('#err3').hidden = true;
  }
  $('#tglCepat').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cepat]');
    if (!b) return;
    const c = CEPAT.find((x) => x.id === b.dataset.cepat) || { id: 'segera', n: hariMinimal() };
    if (c.n < hariMinimal()) { toast(`Pesanan ini butuh minimal ${hariMinimal()} hari`); return; }
    if (c.id === 'bebas') { P.fleksibel = true; P.tanggal = ''; }
    else { P.fleksibel = false; P.tanggal = tambahHari(c.n); }
    simpanP();
    renderPesanan();
  });
  $('#fTanggal').addEventListener('change', (e) => {
    P.fleksibel = false;
    P.tanggal = e.target.value;
    simpanP();
    renderPesanan();
  });
  /* langkah 4: data & kirim */
  const KOLOM = [['#fWilayah', 'wilayah'], ['#fNama', 'nama'], ['#fUniv', 'univ'], ['#fNim', 'nim'], ['#fUkuran', 'ukuranLain'], ['#fInstansi', 'instansi'], ['#fCatatan', 'catatan']];
  const labelTambah = (n, per) => (+n ? ` <small>+${rupiah(n)}${per === 'peta' ? '/peta' : ''}</small>` : '');
  function renderDetail() {
    const u = ukuranAktif();
    $('#ukuranPick').innerHTML = K.ukuran.concat({ id: 'lain', nama: 'Minta ukuran lain', tambah: 0 }).map((x) => `<label><input type="radio" name="ukuran" value="${esc(x.id)}"${u && u.id === x.id ? ' checked' : ''}> ${esc(x.nama)}${labelTambah(x.tambah, 'peta')}</label>`).join('');
    $('#fldUkuran').hidden = P.ukuran !== 'lain';
    const f = formatAktif().map((x) => x.id);
    $('#formatPick').innerHTML = K.format.map((x) => `<label><input type="checkbox" name="format" value="${esc(x.id)}"${f.includes(x.id) ? ' checked' : ''}> ${esc(x.nama)}${labelTambah(x.harga, x.per)}</label>`).join('') || '<span class="muted small">Belum ada pilihan format.</span>';
    KOLOM.forEach(([id, k]) => { if ($(id).value !== P[k]) $(id).value = P[k] || ''; });
  }
  $('#ukuranPick').addEventListener('change', (e) => {
    P.ukuran = e.target.value;
    $('#fldUkuran').hidden = P.ukuran !== 'lain';
    if (P.ukuran === 'lain') $('#fUkuran').focus();
    simpanP();
    renderRingkas();
  });
  $('#formatPick').addEventListener('change', () => { P.format = $$('#formatPick input:checked').map((c) => c.value); simpanP(); renderRingkas(); });
  KOLOM.forEach(([id, k]) => {
    $(id).addEventListener('input', (e) => {
      P[k] = e.target.value;
      simpanP();
      const f = e.target.closest('.fld'), er = f && f.querySelector('.err');
      if (er && e.target.value.trim()) { f.classList.remove('salah'); er.hidden = true; e.target.removeAttribute('aria-invalid'); }
      if (valid(4)) $('#err4').hidden = true;
      renderRingkas();
    });
  });

  /* ringkasan, rincian, pesan WA */
  const waLink = (pesan) => `https://wa.me/${String(K.wa).replace(/\D/g, '')}?text=${encodeURIComponent(pesan)}`;
  function teksLayoutPesan() {
    const l = layoutAktif();
    if (!l) return '-';
    if (l.id === 'kustom') return `buatan sendiri (${teksRancang(P.rancang || B)})`;
    return namaLayout(l).replace('Layout ', '');
  }
  const jawaban = (id) => {
    const q = TANYA.find((x) => x.id === id), v = P.isi[id];
    if (q.ganda) return v.filter((i) => pilihanTampil(id).includes(i)).map((i) => q.pilihan[i][0]).join('; ') || (id === 'info' ? 'batas wilayah saja' : 'tidak ada');
    return v === null ? '-' : q.pilihan[v][0];
  };
  function susunPesan() {
    const h = hitung(), u = ukuranAktif(), rows = daftarPesan();
    const baris = ['Halo Ruang Peta, saya ingin memesan peta.', ''];
    baris.push(`Nama: ${P.nama.trim() || '-'}`);
    if (!hanyaBantu()) baris.push(`Pemesan: ${jawaban('klien')}`);
    if (mahasiswa()) baris.push(`Universitas: ${P.univ.trim() || '-'}`, `NIM: ${P.nim.trim() || '-'}`, `Keperluan: ${adaKkn() || P.kkn ? 'program KKN' : 'tugas kuliah atau penelitian'}`, 'Foto kartu mahasiswa saya kirim setelah pesan ini.');
    if (P.instansi.trim()) baris.push(`Instansi/keperluan: ${P.instansi.trim()}`);
    baris.push(`Wilayah: ${P.wilayah.trim() || '-'}`, '', 'Jenis peta:');
    if (rows.length) baris.push(...h.peta.map((p, i) => `${i + 1}. ${p.label}${p.teks === NANTI ? '' : ` (${p.teks})`}`));
    P.khusus.forEach((x, i) => { baris.push(`${rows.length + i + 1}. ${x.n}${x.q > 1 ? ' × ' + x.q : ''} (permintaan khusus, harga menyusul)`); if (x.k) baris.push(`   Keterangan: ${x.k}`); });
    if (P.bantu) baris.push(adaPeta() ? '(saya juga minta saran jenis peta lain yang cocok)' : 'Saya belum yakin, mohon dibantu memilihkan jenis peta.');
    if (!adaPeta() && !P.bantu) baris.push('(belum dipilih)');
    if (!hanyaBantu()) {
      baris.push('', ...tanyaTampil().filter((q) => q.id !== 'klien').map((q) => `${q.nama}: ${jawaban(q.id)}${catatanKhusus(q.id) ? ` (${catatanKhusus(q.id).replace(/\.$/, '').replace('Khusus', 'khusus')})` : ''}`));
      if (rows.length) baris.push(`Waktu minimal: ${hariMinimal()} hari`);
    }
    baris.push('', `Layout: ${teksLayoutPesan()}`);
    if (layoutAktif()?.id === 'kustom' && P.sketsa) baris.push(`Sketsa layout: ${P.sketsa.cara === 'scan' ? 'foto sketsa' : 'gambar tangan'}, terbaca ${P.sketsa.teks}. Gambarnya saya kirim setelah pesan ini.`);
    baris.push(`Dibutuhkan: ${P.fleksibel ? (P.bantu && !adaPeta() ? 'dibicarakan lewat WhatsApp' : 'tidak buru-buru') : (P.tanggal ? tglIndo(P.tanggal) : '-')}${!P.fleksibel && P.tanggal && rows.length ? ` (${sisaHari()} hari)` : ''}`);
    baris.push(`Ukuran: ${u ? u.nama : '-'}`);
    const f = formatAktif();
    baris.push(`Format hasil: ${f.length ? f.map((x) => x.nama).join(', ') : '-'}`);
    baris.push('', h.peta.length ? `Perkiraan harga: ${h.tutup ? 'muncul setelah semua isian lengkap' : rupiah(h.total)}${h.nk ? ' (belum termasuk permintaan khusus)' : ''}` : 'Perkiraan harga: menunggu konsultasi', '(mohon konfirmasi harga akhir)');
    if (P.catatan.trim()) baris.push('', `Catatan: ${P.catatan.trim()}`);
    baris.push('', 'Terima kasih.');
    return baris.join('\n');
  }
  function renderRingkas() {
    const h = hitung(), l = layoutAktif(), rows = daftarPesan(), n = h.n;
    const baris = (nama, nilai, ket) => `<div class="sum-row"><span>${esc(nama)}${ket ? `<small>${esc(ket)}</small>` : ''}</span><b${nilai === NANTI ? ' class="nanti"' : ''}>${esc(nilai)}</b></div>`;
    const kosong = (t) => `<div class="sum-row kosong"><span>${esc(t)}</span></div>`;
    const bagian = (judul, ke, isi) => `<div class="sum-sec"><div class="sum-kep"><span>${judul}</span><button type="button" class="link" data-ke="${ke}" aria-label="Ubah ${namaLangkah(ke).toLowerCase()}">Ubah</button></div>${isi}</div>`;
    const harga = (v) => (+v ? rupiah(v) : 'Termasuk');
    const kali = (v) => (n > 1 && +v ? `${rupiah(v)} × ${n} peta` : '');
    const html = [];
    let isiPeta = h.peta.map((p) => baris(p.label, p.teks)).join('');
    isiPeta += P.khusus.map((x) => baris(x.n + (x.q > 1 ? ' × ' + x.q : ''), 'Menyusul', 'Permintaan khusus')).join('');
    if (P.bantu) isiPeta += baris('Minta dibantu memilih', 'Konsultasi');
    html.push(bagian(`Peta${n ? ` (${n})` : ''}`, 1, isiPeta || kosong('Belum dipilih')));
    const dijawab = tanyaTampil().filter((q) => (q.ganda ? P.isi[q.id].some((i) => pilihanTampil(q.id).includes(i)) : P.isi[q.id] !== null));
    if (!hanyaBantu()) html.push(bagian('Kebutuhan', 2, dijawab.map((q) => `<div class="sum-row"><span><small>${esc(q.nama)}</small>${esc(jawaban(q.id))}</span></div>`).join('') || kosong('Belum diisi')));
    html.push(bagian('Layout & waktu', 3, (l ? baris(namaLayout(l), biayaLayout(l) ? `+${rupiah(biayaLayout(l))}/peta` : 'Termasuk') : kosong('Layout belum dipilih'))
      + (P.fleksibel || P.tanggal ? baris(P.fleksibel ? 'Tidak buru-buru' : tglPendek(P.tanggal), '') : kosong('Waktu belum ditentukan'))));
    const u = ukuranAktif(), f = formatAktif(), isiDetail = [];
    if (u) isiDetail.push(baris(`Ukuran ${u.nama}`, harga((+u.tambah || 0) * Math.max(n, 1)), kali(u.tambah)));
    const gratis = f.filter((x) => !+x.harga);
    if (gratis.length) isiDetail.push(baris(gratis.map((x) => x.nama).join(', '), 'Termasuk'));
    f.filter((x) => +x.harga).forEach((x) => isiDetail.push(baris(x.nama, rupiah(+x.harga * (x.per === 'peta' ? Math.max(n, 1) : 1)), x.per === 'peta' && n > 1 ? `${rupiah(x.harga)} × ${n} peta` : '')));
    html.push(bagian('Ukuran & format', 4, isiDetail.join('') || kosong('Belum dipilih')));
    $('#sumIsi').innerHTML = html.join('');
    const totalTeks = teksTotal(h);
    $('#sumLabel').textContent = labelTotal(h);
    $('#coLabel').textContent = labelTotal(h);
    $('#sumN').textContent = n ? `${n} peta${h.nk ? ' · harga permintaan khusus menyusul' : ''}` : (P.bantu ? 'harga setelah konsultasi' : 'belum ada peta');
    $('#sumTotal').textContent = totalTeks;
    $('#coTotal').textContent = totalTeks;
    [$('#sumTotal'), $('#coTotal')].forEach((b) => b.classList.toggle('nanti', h.tutup));
    $('#sumCatatan').textContent = h.tutup ? NANTI_KET : h.siap || !h.peta.length ? K.catatanHarga || '' : 'Harga bertambah sesuai pilihan Anda.';
    $('#obCount').textContent = n;
    $('#obTotal').textContent = h.tutup ? 'harga muncul di akhir' : totalTeks;
    const pesan = susunPesan();
    $('#waPreview').textContent = pesan;
    $('#kirimWA').href = waLink(pesan);
    $('#bukaLagiWA').href = waLink(pesan);
    $$('#coDots li').forEach((li, i) => li.classList.toggle('selesai', (i + 1 < P.langkah || P.langkah === 5) && valid(i + 1)));
    if (P.langkah === 4) renderRincian();
    renderStatus();
    barPesanan();
  }
  function renderRincian() {
    const h = hitung(), baris = (nama, nilai) => `<div class="rc"><span>${esc(nama)}</span><b${nilai === NANTI ? ' class="nanti"' : ''}>${esc(nilai)}</b></div>`;
    const kurang = [[valid(2), 'kebutuhan peta'], [valid(3), namaLangkah(3).toLowerCase()], [P.nama.trim(), 'nama'], [P.wilayah.trim(), 'wilayah'], [P.ukuran !== 'lain' || P.ukuranLain.trim(), 'ukuran kertas']].filter(([ok]) => !ok).map(([, t]) => t);
    const isi = !h.peta.length ? baris('Harga dihitung setelah konsultasi', '-')
      : h.peta.concat(h.tambahan).map((b) => baris(b.label, b.teks || rupiah(b.nilai))).join('');
    const khusus = h.peta.length ? P.khusus.map((x) => baris(`${x.n}${x.q > 1 ? ' × ' + x.q : ''} (permintaan khusus)`, 'Menyusul')).join('') : '';
    $('#rincian').innerHTML = `<div class="rc-rows">${isi}${khusus}
      <div class="rc total"><span>${labelTotal(h)}</span><b${h.tutup ? ' class="nanti"' : ''}>${teksTotal(h)}</b></div></div>
      <p class="muted small">${esc(h.siap || !h.peta.length ? K.catatanHarga || '' : `${h.tutup ? 'Harga muncul setelah semua isian lengkap.' : 'Masih bisa berubah.'} Belum diisi: ${kurang.join(', ')}.`)}</p>`;
  }
  $('#sumIsi').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) { rincianMobil(false); keLangkah(+b.dataset.ke, true); } });
  function rincianMobil(buka) {
    $('#coSum').classList.toggle('buka', buka);
    $('#coTotalBtn').setAttribute('aria-expanded', buka);
  }
  $('#coTotalBtn').addEventListener('click', () => rincianMobil(!$('#coSum').classList.contains('buka')));
  function renderPesanan() {
    renderCart();
    $('#wizNext').innerHTML = `${labelLanjut()}${ikon('right')}`;
    renderPickKat();
    renderPicker();
    renderLayMode();
    renderLayPick();
    renderWaktu();
    renderDetail();
    renderRingkas();
  }
  function renderStatus() {
    const h = hitung(), ada = h.n > 0 || P.bantu;
    $('#pesanStatus').innerHTML = h.n ? `Pesanan Anda: <b>${h.n} peta</b> · ${h.tutup ? 'harga muncul setelah formulir lengkap' : h.peta.length ? `${labelTotal(h).toLowerCase()} <b>${teksTotal(h)}</b>` : 'harga setelah konsultasi'}. Lanjutkan kapan saja, isian tersimpan.`
      : (P.bantu ? 'Anda minta dibantu memilih jenis peta. Lanjutkan pesanan untuk mengirimkannya.' : 'Belum ada peta di pesanan Anda.');
    $('#btnMulai').innerHTML = `${ikon('cart')}${ada ? 'Lanjutkan pesanan' : 'Mulai pesan'}`;
    const n = $('#cartN');
    n.textContent = h.n;
    n.hidden = !h.n;
    $$('.cart-btn').forEach((b) => b.setAttribute('aria-label', `Buka pesanan (${h.n} peta)`));
  }
  const kirim = $('#kirimWA');
  kirim.addEventListener('click', (e) => {
    kirim.href = waLink(susunPesan());
    const salah = salahPertama(5);
    if (salah) { e.preventDefault(); keLangkah(salah, true); tandaiSalah(salah); return; }
    setTimeout(() => keLangkah(5, true), 400);
  });
  $('#salinPesan').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(susunPesan()); toast('Pesan disalin'); }
    catch (e) { toast('Gagal menyalin di browser ini'); }
  });
  $('#coSelesai').addEventListener('click', tutupPesan);
  $('#coBaru').addEventListener('click', () => {
    Object.assign(P, { item: {}, layout: null, modeLay: null, rancang: null, tanggal: '', fleksibel: false, bantu: false, nama: '', univ: '', nim: '', instansi: '', wilayah: '', catatan: '', khusus: [], isi: isiKosong(), kkn: null, qr: false, sketsa: null, langkah: 1 });
    document.dispatchEvent(new Event('rp:baru'));
    simpanP();
    renderKatalog();
    renderLayout();
    renderPesanan();
    keLangkah(1, true);
    toast('Pesanan baru dimulai');
  });
  /* tombol WA cepat: langsung buka chat dengan salam + pilihan bila ada */
  $$('[data-wa-cepat], [data-wa-langsung]').forEach((a) => {
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
    a.addEventListener('click', () => {
      const pilih = daftarPesan().map(({ x }) => '- ' + x.nama).concat(P.khusus.map((x) => `- ${x.n} (permintaan khusus)${x.k ? ': ' + x.k : ''}`));
      const pesan = ['Halo Ruang Peta, saya ingin pesan peta.', '', ...(pilih.length ? ['Peta yang dibutuhkan:', ...pilih] : ['Peta yang dibutuhkan: ']), 'Wilayah: ' + P.wilayah.trim(), 'Dibutuhkan tanggal: ' + (P.fleksibel ? 'tidak buru-buru' : P.tanggal ? tglIndo(P.tanggal) : '')].join('\n');
      a.href = waLink(pesan);
    });
  });
  const pesanSec = $('#pesan');
  function barPesanan() {
    const r = pesanSec.getBoundingClientRect();
    const sembunyi = !adaPeta() || !co.hidden || (r.top < innerHeight && r.bottom > 0);
    $('#orderBar').hidden = sembunyi;
    /* saat bilah pesanan tampil, tombol WhatsApp melayang naik agar tidak menutupi tombol "Lanjutkan" */
    document.body.classList.toggle('ada-bar', !sembunyi);
  }
  let rafBar = 0;
  addEventListener('scroll', () => { if (!rafBar) rafBar = requestAnimationFrame(() => { rafBar = 0; barPesanan(); }); }, { passive: true });

  /* ------------------------------------------------------------------ FAQ, teks, kontak */
  function renderFaq() {
    $('#faqList').innerHTML = K.faq.map((f) => `<details class="faq"><summary>${esc(f.t)}</summary><p>${esc(f.j)}</p></details>`).join('');
    $('.faq-wrap').hidden = !K.faq.length;
  }
  const asli = {};
  $$('[data-edit]').forEach((el) => { asli[el.dataset.edit] = el.textContent; });
  function renderTeks() {
    $$('[data-edit]').forEach((el) => {
      if (document.activeElement === el) return;
      const t = K.teks && K.teks[el.dataset.edit];
      el.textContent = t != null && t !== '' ? t : asli[el.dataset.edit];
    });
  }
  function renderKontak() {
    const nomor = String(K.wa).replace(/\D/g, '');
    $$('[data-wa-tampil]').forEach((el) => { el.textContent = K.waTampil || nomor; });
    $$('[data-wa-langsung], [data-wa-cepat]').forEach((a) => { a.href = `https://wa.me/${nomor}`; });
  }

  /* ------------------------------------------------------------------ garis proses */
  new IntersectionObserver((ents, o) => {
    if (ents[0].isIntersecting) { $('#steps').classList.add('jalan'); o.disconnect(); }
  }, { threshold: 0.3 }).observe($('#steps'));

  /* ------------------------------------------------------------------ tampilan (dari konfigurasi) */
  const PRESET = [
    { id: 'pesisir', nama: 'Pesisir', p: '#277B72', a: '#E8772E' },
    { id: 'hutan', nama: 'Hutan', p: '#4C8C5A', a: '#D9A441' },
    { id: 'samudra', nama: 'Samudra', p: '#3478B8', a: '#F08A5D' },
    { id: 'senja', nama: 'Senja', p: '#C8693F', a: '#2E8C82' },
    { id: 'batu', nama: 'Batu', p: '#56677A', a: '#E8772E' },
    { id: 'kabut', nama: 'Kabut', p: '#7467B0', a: '#E39B5B' },
  ];
  const mqGelap = matchMedia('(prefers-color-scheme: dark)');
  function luminans(hex) {
    const c = String(hex).replace('#', '').match(/.{2}/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const rasio = (a, b) => { const x = luminans(a), y = luminans(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const gelapkan = (hex) => '#' + String(hex).replace('#', '').match(/.{2}/g).map((h) => Math.round(parseInt(h, 16) * 0.94).toString(16).padStart(2, '0')).join('');
  /* warna utama dipakai sebagai latar tombol: teks di atasnya wajib terbaca (WCAG AA 4,5:1).
     Bila putih maupun gelap tidak cukup kontras, warna digelapkan sedikit demi sedikit sampai lolos. */
  function warnaTombol(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return ['#277B72', '#FFFFFF'];
    if (rasio(hex, '#FFFFFF') >= 4.5) return [hex, '#FFFFFF'];
    if (rasio(hex, '#1E2326') >= 4.5) return [hex, '#1E2326'];
    let h = hex;
    for (let i = 0; i < 30 && rasio(h, '#FFFFFF') < 4.5; i++) h = gelapkan(h);
    return [h, '#FFFFFF'];
  }
  function terapkanTampilan() {
    const S = K.tampilan;
    const [utama, diAtasUtama] = warnaTombol(S.primary);
    root.style.setProperty('--primary', utama);
    root.style.setProperty('--accent', S.accent);
    root.style.setProperty('--on-primary', diAtasUtama);
    root.style.setProperty('--text-scale', S.scale);
    root.dataset.mode = S.mode === 'auto' ? (mqGelap.matches ? 'dark' : 'light') : S.mode;
    root.dataset.font = S.font;
    root.dataset.radius = S.radius;
    root.dataset.motion = S.motion;
    root.dataset.pattern = S.pattern ? 'on' : 'off';
    $('meta[name="theme-color"]').content = utama;
    aturTombolJeda();
  }

  /* tombol jeda animasi peta hidup (animasi berjalan terus, jadi pengunjung harus bisa menghentikannya) */
  const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)');
  function aturJeda(jeda, simpan) {
    if (jeda) root.dataset.jeda = ''; else delete root.dataset.jeda;
    const t = $('#lmJeda');
    if (t) { t.classList.toggle('dijeda', jeda); t.querySelector('span').textContent = jeda ? 'Putar animasi' : 'Jeda animasi'; }
    if (simpan) store.set('rp-jeda', jeda);
    if (!jeda) document.dispatchEvent(new Event('rp-gerak'));
  }
  function aturTombolJeda() {
    const t = $('#lmJeda');
    if (t) t.hidden = root.dataset.motion === 'off' || kurangiGerak.matches;
  }
  kurangiGerak.addEventListener('change', aturTombolJeda);
  $('#lmJeda')?.addEventListener('click', () => aturJeda(!('jeda' in root.dataset), true));
  if (store.get('rp-jeda', false)) aturJeda(true, false);
  mqGelap.addEventListener('change', () => { if (K.tampilan.mode === 'auto') terapkanTampilan(); });

  /* ------------------------------------------------------------------ render semua & API untuk mode pemilik */
  function renderSemua() {
    siapkanHarga();
    terapkanTampilan();
    renderTeks();
    renderKontak();
    renderAngka();
    renderLayanan();
    renderChips();
    renderKatalog();
    renderLayout();
    terapkanBuilder();
    renderPorto();
    renderPickKat();
    renderFaq();
    renderPesanan();
    keLangkah(P.langkah, true);
  }
  window.RP_APP = {
    get K() { return K; },
    setK(baru) { K = gabung(baru); renderSemua(); },
    gabung, bawaan, renderSemua, terapkanTampilan, toast, cyrb53, rupiah, esc, ikon, gbr, salin, PRESET, BAWAAN_TAMPILAN, PIN_BAWAAN, bobotAhp,
    /* dipakai sketsa.js: terapkan hasil bacaan sketsa ke perancang layout dan pesanan */
    pasangSketsa(cfg, info) { Object.entries(cfg).forEach(([k, v]) => { if (k in B_AWAL) B[k] = v; }); P.sketsa = info; ubahRancang(true); },
    lepasSketsa() { if (P.sketsa) { P.sketsa = null; simpanP(); renderRingkas(); } },
    get caraSketsa() { return P.modeLay === 'kustom' && P.sketsa ? P.sketsa.cara : null; },
    ATURAN, pilihanTanya: (id) => tanya(id).pilihan.map(([n]) => n),
    terbit: window.RP_KONFIG || null, asliTeks: asli, store,
  };

  renderSemua();
  document.dispatchEvent(new CustomEvent('rp:siap'));
})();
