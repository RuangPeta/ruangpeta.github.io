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
  const tenang = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  const BAWAAN_TAMPILAN = { preset: 'pesisir', primary: '#2E8C82', accent: '#E8772E', mode: 'light', font: 'jakarta', scale: 1, radius: 'sedang', motion: 'full', pattern: true };
  function bawaan() {
    return {
      versi: 2, wa: RP.wa, waTampil: RP.waTampil, pinHash: cyrb53('rp:ruangpeta'),
      tampilan: { ...BAWAAN_TAMPILAN }, teks: {},
      kategori: salin(RP.kategori), katalog: salin(RP.katalog), layouts: salin(RP.layouts), portofolio: salin(RP.portofolio),
      hargaRancang: RP.opsi.hargaRancang, ukuran: salin(RP.opsi.ukuran), format: salin(RP.opsi.format), waktu: salin(RP.opsi.waktu),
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
  const katalogTampil = () => K.katalog.filter((x) => x.tampil !== false && kat(x.kat).tampil !== false);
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
  const P = Object.assign({ item: {}, layout: null, rancang: null, waktu: null, tanggal: '', ukuran: null, format: null,
    nama: '', instansi: '', wilayah: '', catatan: '', langkah: 1 }, store.get('rp-pesanan', {}));
  if (!store.get('rp-pesanan', null)) {
    store.get('rp-pilihan', []).forEach((id) => { P.item[id] = 1; });
    P.layout = store.get('rp-layout', null);
    P.rancang = store.get('rp-rancang', null);
  }
  const simpanP = () => store.set('rp-pesanan', P);
  const daftarPesan = () => Object.entries(P.item).map(([id, q]) => ({ x: item(id), q })).filter((r) => r.x && r.x.tampil !== false && r.q > 0);
  const jumlahPeta = () => daftarPesan().reduce((a, r) => a + r.q, 0);
  const ukuranAktif = () => K.ukuran.find((u) => u.id === P.ukuran) || K.ukuran[1] || K.ukuran[0] || null;
  const formatAktif = () => (Array.isArray(P.format) ? K.format.filter((f) => P.format.includes(f.id)) : K.format.filter((f) => !+f.harga));
  const waktuAktif = () => K.waktu.find((w) => w.id === P.waktu) || null;
  const LAYOUT_SERAH = { id: 'serahkan', nama: 'Serahkan ke Ruang Peta', desk: 'Kami pilihkan layout yang paling cocok untuk peta Anda.', harga: 0 };
  function layoutAktif() {
    if (P.layout === 'serahkan') return LAYOUT_SERAH;
    if (P.layout === 'kustom') return { id: 'kustom', nama: 'Rancangan sendiri', desk: teksRancang(P.rancang || B), harga: +K.hargaRancang || 0 };
    const l = lay(P.layout);
    return l && l.tampil !== false ? l : null;
  }

  function hitung() {
    const baris = [], n = jumlahPeta();
    daftarPesan().forEach(({ x, q }) => baris.push({ label: `${x.nama}${q > 1 ? ' × ' + q : ''}`, nilai: (+x.harga || 0) * q }));
    const l = layoutAktif();
    if (l && +l.harga) baris.push({ label: `Layout: ${l.nama}${n > 1 ? ' × ' + n : ''}`, nilai: +l.harga * n });
    const u = ukuranAktif();
    if (u && +u.tambah) baris.push({ label: `Ukuran ${u.nama}${n > 1 ? ' × ' + n : ''}`, nilai: +u.tambah * n });
    formatAktif().forEach((f) => { if (+f.harga) baris.push({ label: `${f.nama}${f.per === 'peta' && n > 1 ? ' × ' + n : ''}`, nilai: +f.harga * (f.per === 'peta' ? n : 1) }); });
    const sub = baris.reduce((a, b) => a + b.nilai, 0);
    const w = waktuAktif();
    let tambahWaktu = 0;
    if (w && +w.persen) { tambahWaktu = Math.round(sub * (+w.persen) / 100); baris.push({ label: `Paket ${w.nama} (+${w.persen}%)`, nilai: tambahWaktu }); }
    return { baris, total: sub + tambahWaktu, n };
  }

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
  const navLinks = $$('.main-nav a');
  const navIO = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('aktif', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => navIO.observe(s));

  /* ------------------------------------------------------------------ angka hero */
  let angkaSelesai = false;
  const angkaHero = () => [katalogTampil().length, layoutTampil().length, portoTampil().length];
  function renderAngka() {
    const n = angkaHero();
    $$('[data-count]').forEach((el, i) => { el.dataset.count = n[i]; if (angkaSelesai) el.textContent = n[i]; });
  }
  renderAngka();
  const countIO = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, n = +el.dataset.count;
      const selesai = () => { angkaSelesai = true; el.textContent = el.dataset.count; };
      if (tenang()) { selesai(); return; }
      const dur = 1400 * pengali(), t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      setTimeout(selesai, dur + 150);
    });
  });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ------------------------------------------------------------------ ticker */
  function renderTicker() {
    const nama = [];
    katTampil().forEach((k) => katalogTampil().filter((x) => x.kat === k.id).slice(0, 3).forEach((x) => nama.push(x.nama)));
    const isi = nama.map((n) => `<span>${esc(n)}</span>`).join('');
    $('#ticker').innerHTML = isi + isi;
  }

  /* ------------------------------------------------------------------ peta hidup (hero) */
  const WARNA_FAS = {
    'Kantor Desa': '#1F2328', 'Perkantoran': '#6B6F76', 'Pendidikan': '#3A7DC1', 'Kesehatan': '#D64541',
    'Masjid': '#2E9A6B', 'Musholla': '#7CC49E', 'Makam': '#8A6E55', 'Lapangan': '#E8772E',
  };
  (function petaHidup() {
    const H = GEO.hero, svg = $('#heroSvg');
    if (!H || !svg) return;
    svg.setAttribute('viewBox', `0 0 ${H.vw} ${H.vh}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    let s = '<g class="k-grid">';
    for (let x = 100; x < H.vw; x += 100) for (let y = 100; y < H.vh; y += 100) s += `<path class="k-cross" d="M${x - 9} ${y}h18M${x} ${y - 9}v18"/>`;
    s += '</g>';
    [...H.kontur].sort((a, b) => a.e - b.e).forEach((k, i) => {
      s += `<path class="k-line${k.m ? ' major' : ''}" d="${k.d}" pathLength="1" style="animation-delay:${(i * 0.035).toFixed(3)}s"/>`;
    });
    H.sungai.forEach((d, i) => { s += `<path class="k-river" d="${d}" style="animation-delay:${(1.1 + i * 0.03).toFixed(2)}s"/>`; });
    H.sungai.forEach((d) => { s += `<path class="k-flow" d="${d}"/>`; });
    s += `<path class="k-desa" d="${H.desa}" style="animation-delay:1.5s"/>`;
    const nums = H.desa.match(/-?\d+(\.\d+)?/g).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.3;
    s += `<text class="k-label" x="${cx}" y="${cy}" text-anchor="middle" style="opacity:0;animation:muncul 1s 2.2s forwards">PAMBOBORANG</text>`;
    H.poi.forEach((p, i) => {
      const c = WARNA_FAS[p.kat] || '#2E8C82';
      s += `<g class="k-poi" tabindex="0" role="img" aria-label="${esc(p.nama)} (${esc(p.kat)})" data-n="${esc(p.nama)}" data-k="${esc(p.kat)}" style="animation-delay:${(2 + i * 0.08).toFixed(2)}s">` +
        `<circle class="p" cx="${p.x}" cy="${p.y}" r="11" stroke="${c}" style="animation-delay:${(i * 0.17).toFixed(2)}s"/>` +
        `<circle class="c" cx="${p.x}" cy="${p.y}" r="10" fill="${c}"/></g>`;
    });
    svg.innerHTML = s;

    const stage = $('.lm-stage'), tip = $('#lmTip'), coord = $('#lmCoord'), fig = $('#livingMap');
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
    stage.addEventListener('pointermove', (e) => {
      const p = keSvg(e.clientX, e.clientY);
      const lon = lon0 + (p.x / H.vw) * (lon1 - lon0), lat = lat0 + (p.y / H.vh) * (lat1 - lat0);
      coord.textContent = `${dms(lat, 'LU', 'LS')} · ${dms(lon, 'BT', 'BB')}`;
      if (!tenang()) {
        const r = fig.getBoundingClientRect();
        fig.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 5 * pengali()}deg`);
        fig.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 5 * pengali()}deg`);
      }
    });
    stage.addEventListener('pointerleave', () => { fig.style.setProperty('--rx', '0deg'); fig.style.setProperty('--ry', '0deg'); tip.hidden = true; });
    const tunjuk = (g) => {
      const r = g.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      tip.textContent = `${g.dataset.n} · ${g.dataset.k}`;
      tip.style.left = `${r.left + r.width / 2 - sr.left}px`;
      tip.style.top = `${r.top - sr.top}px`;
      tip.hidden = false;
    };
    svg.addEventListener('pointerover', (e) => { const g = e.target.closest('.k-poi'); if (g) tunjuk(g); });
    svg.addEventListener('pointerout', (e) => { if (e.target.closest('.k-poi')) tip.hidden = true; });
    svg.addEventListener('focusin', (e) => { const g = e.target.closest('.k-poi'); if (g) tunjuk(g); });
    svg.addEventListener('focusout', () => { tip.hidden = true; });

    const skala = () => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const mPerPx = (H.lebar_m / H.vw) / ctm.a;
      const nilai = [100, 200, 250, 500, 1000].find((v) => v / mPerPx >= 40) || 1000;
      $('.lm-scale i').style.width = `${Math.round(nilai / mPerPx)}px`;
      $('#lmScale').textContent = nilai >= 1000 ? `${nilai / 1000} km` : `${nilai} m`;
    };
    skala();
    addEventListener('resize', skala);
  })();

  /* ------------------------------------------------------------------ layanan */
  function renderLayanan() {
    $('#svcGrid').innerHTML = katTampil().map((k, i) => {
      const daftar = katalogTampil().filter((x) => x.kat === k.id);
      const min = daftar.length ? Math.min(...daftar.map((x) => +x.harga || 0)) : 0;
      return `<button class="svc in" data-kat="${esc(k.id)}" style="--c:${esc(k.warna)};--i:${i % 4}">
        <span class="ic">${ikon(k.ikon || 'layers')}</span><h3>${esc(k.nama)}</h3><p>${esc(k.ringkas)}</p>
        <span class="n">${daftar.length} jenis peta${min ? ' · mulai ' + rupiah(min) : ''} ${ikon('arrow')}</span></button>`;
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
  function tersaring() {
    const q = kueri.trim().toLowerCase();
    return katalogTampil().filter((x) => (filterKat === 'semua' || x.kat === filterKat) &&
      (!q || [x.nama, x.fungsi, x.isi, x.data, kat(x.kat).nama].join(' ').toLowerCase().includes(q)));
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
  const tombolPilih = (pilih) => `${ikon(pilih ? 'check' : 'plus')}<span>${pilih ? 'Dipilih' : 'Pilih peta ini'}</span>`;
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
        <p class="price">Mulai <b>${rupiah(x.harga)}</b></p>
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
      : `<p class="empty">Tidak ada peta yang cocok${kueri ? ` dengan “${esc(kueri)}”` : ''}. Tulis kebutuhan Anda di catatan pesanan, kami bantu carikan.</p>`;
    hitungKatalog();
    const more = $('#catMore');
    more.hidden = daftar.length <= batas;
    more.textContent = `Tampilkan lebih banyak (${daftar.length - tampil.length} lagi)`;
  }
  function hitungKatalog() {
    $('#katCount').textContent = `${tersaring().length} jenis peta${filterKat !== 'semua' ? ' · ' + kat(filterKat).nama : ''} · ${daftarPesan().length} dipilih`;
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
    if (q > 0) P.item[id] = Math.min(99, q); else delete P.item[id];
    simpanP();
    const jadi = !!P.item[id];
    const card = katGrid.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (card) {
      card.classList.toggle('dipilih', jadi);
      const b = card.querySelector('[data-pick]');
      b.setAttribute('aria-pressed', jadi);
      b.innerHTML = tombolPilih(jadi);
    }
    if (!diam && jadi !== ada && item(id)) toast(jadi ? `${item(id).nama} ditambahkan` : `${item(id).nama} dihapus`);
    hitungKatalog();
    renderPesanan();
  }
  const togglePilih = (id, paksa) => setQty(id, (paksa === undefined ? !P.item[id] : paksa) ? (P.item[id] || 1) : 0);

  /* ------------------------------------------------------------------ layout (galeri) */
  const labelHargaLayout = (h) => (+h ? `+${rupiah(h)}/peta` : 'Termasuk harga peta');
  function renderLayout() {
    const daftar = layoutTampil();
    $('#layGrid').innerHTML = daftar.map((l, i) => {
      const cek = P.layout === l.id;
      return `<div class="lay in" role="radio" tabindex="${cek || (!P.layout && i === 0) ? 0 : -1}" aria-checked="${cek}" data-lay="${esc(l.id)}" style="--i:${i % 4}">
        <div class="im">${l.img ? `<img src="${gbr(l.img, true)}" alt="Contoh layout ${esc(l.nama)}" loading="lazy" width="720" height="500">` : ''}
          ${l.img ? `<button type="button" class="lihat icon-btn" data-lihat="${esc(l.id)}" aria-label="Perbesar layout ${esc(l.nama)}">${ikon('expand')}</button>` : ''}
          <span class="ck">${ikon('check')}</span></div>
        <div class="tx"><b>${esc(l.nama)}</b><span class="d">${esc(l.desk)}</span>
          <div class="tags"><i>${esc(l.orientasi)}</i>${(l.tag || []).map((t) => `<i>${esc(t)}</i>`).join('')}</div>
          <span class="lay-harga">${labelHargaLayout(l.harga)}</span></div></div>`;
    }).join('');
  }
  function pilihLayout(id, diam) {
    P.layout = id;
    simpanP();
    $$('#layGrid .lay').forEach((el) => {
      const c = el.dataset.lay === id;
      el.setAttribute('aria-checked', c);
      el.tabIndex = c ? 0 : -1;
    });
    const l = layoutAktif();
    if (!diam && l) toast(`Layout “${l.nama}” dipilih`);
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

  /* perancang layout */
  const B = Object.assign({ orientasi: 'lanskap', panel: 'kanan', foto: 'tanpa', gaya: 'klasik', judulAtas: false, inset: true, qr: false, logo: true }, P.rancang || {});
  const paper = $('#paper');
  const NAMA_B = {
    orientasi: { lanskap: 'Lanskap', potret: 'Potret' },
    panel: { kanan: 'panel kanan', kiri: 'panel kiri', bawah: 'panel bawah' },
    foto: { tanpa: 'tanpa foto', 'atas-bawah': 'foto atas-bawah', 'kiri-kanan': 'foto kiri-kanan', keliling: 'foto keliling' },
    gaya: { klasik: 'gaya klasik putih', gelap: 'gaya modern gelap', infografis: 'gaya infografis' },
  };
  function teksRancang(b) {
    return [NAMA_B.orientasi[b.orientasi], NAMA_B.panel[b.panel], NAMA_B.foto[b.foto], NAMA_B.gaya[b.gaya],
      b.judulAtas && 'pita judul atas', b.inset && 'inset lokasi', b.qr && 'kode QR', b.logo && 'logo instansi'].filter(Boolean).join(', ');
  }
  function terapkanBuilder() {
    ['orientasi', 'panel', 'foto', 'gaya'].forEach((k) => {
      paper.dataset[k] = B[k];
      $$(`.seg[data-b="${k}"] button`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === B[k]));
    });
    ['judulAtas', 'inset', 'qr', 'logo'].forEach((k) => {
      paper.classList.toggle(k, !!B[k]);
      const cb = $(`input[data-b="${k}"]`);
      if (cb) cb.checked = !!B[k];
    });
    $('#paperCap').textContent = teksRancang(B) + (+K.hargaRancang ? ` · +${rupiah(K.hargaRancang)}/peta` : '');
  }
  $$('.builder .seg').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    B[seg.dataset.b] = b.dataset.v;
    terapkanBuilder();
  }));
  $$('.builder input[data-b]').forEach((cb) => cb.addEventListener('change', () => { B[cb.dataset.b] = cb.checked; terapkanBuilder(); }));
  $('#pakaiRancangan').addEventListener('click', () => {
    P.layout = 'kustom';
    P.rancang = { ...B };
    simpanP();
    $$('#layGrid .lay').forEach((el) => el.setAttribute('aria-checked', 'false'));
    toast('Rancangan layout dipakai untuk pesanan');
    renderPesanan();
  });

  /* ------------------------------------------------------------------ peta interaktif */
  const WARNA_TUTUPAN = { 'Perkebunan': '#93C78D', 'Pertanian Lahan Kering': '#F3DE95', 'Belukar': '#C7DDA3', 'Pemukiman': '#EBA88C' };
  const TEMA = {
    longsor: { judul: 'Tingkat kerawanan longsor', kelas: [['Rendah', '#BFE3C2'], ['Sedang', '#F7D88C'], ['Tinggi', '#E4826B']] },
    banjir: { judul: 'Tingkat kerawanan banjir', kelas: [['Rendah', '#E3F0F7'], ['Sedang', '#93C5E6'], ['Tinggi', '#3F7FBF']] },
    lereng: { judul: 'Kemiringan lereng', kelas: [['0–8 % Datar', '#A9D8A0'], ['8–15 % Landai', '#DDEEA6'], ['15–25 % Agak curam', '#F8E3A0'], ['25–40 % Curam', '#F4B887'], ['> 40 % Sangat curam', '#E2786A']] },
  };
  function luasHa(geom) {
    const cincin = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    let tot = 0;
    cincin.forEach((poly) => poly.forEach((ring, ri) => {
      let a = 0;
      const lat0 = ring[0][1] * Math.PI / 180, kx = 111320 * Math.cos(lat0), ky = 110540;
      for (let i = 0; i < ring.length - 1; i++) a += ring[i][0] * kx * ring[i + 1][1] * ky - ring[i + 1][0] * kx * ring[i][1] * ky;
      tot += (ri === 0 ? 1 : -1) * Math.abs(a / 2);
    }));
    return tot / 10000;
  }
  const fmtHa = (v) => v.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' ha';

  function legenda(tema) {
    const el = $('#wmLegend');
    let rows = [];
    let judul = '';
    if (TEMA[tema]) {
      const st = (GEO.overlay && GEO.overlay.statistik[tema]) || {};
      const tot = Object.values(st).reduce((a, b) => a + b, 0) || 1;
      judul = TEMA[tema].judul;
      rows = TEMA[tema].kelas.map(([n, c], i) => ({ n, c, v: st[i + 1] || 0, p: (st[i + 1] || 0) / tot }));
    } else if (tema === 'tutupan') {
      judul = 'Tutupan lahan';
      const agg = {};
      (GEO.tutupan_lahan_desa.features || []).forEach((f) => { agg[f.properties.kelas] = (agg[f.properties.kelas] || 0) + luasHa(f.geometry); });
      const tot = Object.values(agg).reduce((a, b) => a + b, 0) || 1;
      rows = Object.entries(agg).sort((a, b) => b[1] - a[1]).map(([n, v]) => ({ n, c: WARNA_TUTUPAN[n] || '#ccc', v, p: v / tot }));
    } else {
      judul = 'Fasilitas umum';
      const agg = {};
      (GEO.titik_lokasi.features || []).forEach((f) => { agg[f.properties.kategori] = (agg[f.properties.kategori] || 0) + 1; });
      rows = Object.entries(agg).sort((a, b) => b[1] - a[1]).map(([n, v]) => ({ n, c: WARNA_FAS[n] || '#2E8C82', v, titik: true }));
    }
    el.innerHTML = `<h4>${esc(judul)}</h4>` + rows.map((r, i) =>
      `<div class="row" style="--c:${r.c};--d:${i}"><span class="sw${r.titik ? ' dot' : ''}"></span>${esc(r.n)}<span class="v">${r.titik ? r.v + ' titik' : fmtHa(r.v)}</span></div>` +
      (r.titik ? '' : `<div class="bar" style="--c:${r.c};--d:${i};width:calc(${(r.p * 100).toFixed(1)}% - 32px)"></div>`)).join('');
  }

  function petaWeb() {
    const el = $('#wmMap');
    if (!window.L || !GEO.desa_pamboborang) {
      el.innerHTML = '<div class="wm-fallback"><p>Peta interaktif memerlukan koneksi internet untuk memuat peta dasar.<br>Silakan buka ulang halaman saat terhubung.</p></div>';
      legenda('longsor');
      return;
    }
    const L = window.L;
    const map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true });
    el.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });
    const base = {
      kalem: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, maxZoom: 19, attribution: 'Peta dasar &copy; Esri' }),
      citra: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Citra &copy; Esri, Maxar' }),
    };
    let baseAktif = base.kalem.addTo(map);
    map.createPane('tema').style.zIndex = 350;
    const sekitar = L.geoJSON(GEO.desa_sekitar, { style: { color: '#8C8579', weight: 1, dashArray: '4 4', fill: false }, interactive: false }).addTo(map);
    let tanpaBasemap = false;
    const basemapGagal = () => {
      if (tanpaBasemap) return;
      tanpaBasemap = true;
      el.style.background = '#DCEBEF';
      sekitar.setStyle({ fill: true, fillColor: '#F4F2ED', fillOpacity: 1 });
      $('.wm-base').hidden = true;
    };
    Object.values(base).forEach((b) => b.on('tileerror', basemapGagal));
    const overlay = {};
    Object.keys(TEMA).forEach((k) => {
      if (GEO.overlay && GEO.overlay.bounds[k]) overlay[k] = L.imageOverlay(`assets/geo/${k}.png`, GEO.overlay.bounds[k], { opacity: 0, interactive: false, className: 'ov-tema', pane: 'tema' }).addTo(map);
    });
    const tutupan = L.geoJSON(GEO.tutupan_lahan_desa, {
      pane: 'tema',
      style: (f) => ({ fillColor: WARNA_TUTUPAN[f.properties.kelas] || '#ccc', fillOpacity: 0.78, color: '#fff', weight: 1 }),
      onEachFeature: (f, l) => l.bindPopup(`<b>${esc(f.properties.kelas)}</b>${fmtHa(luasHa(f.geometry))}`),
    });
    L.geoJSON(GEO.sungai, { style: { color: '#5B9BC8', weight: 1.8, opacity: 0.9 }, interactive: false }).addTo(map);
    L.geoJSON(GEO.jalan, {
      interactive: false,
      style: (f) => {
        const k = f.properties.kelas;
        return { color: k === 'Jalan Raya' ? '#C9733F' : '#7D7770', weight: k === 'Jalan Raya' ? 3 : 1.1, opacity: 0.85, dashArray: k === 'Jalan Setapak' ? '3 4' : null };
      },
    }).addTo(map);
    const desa = L.geoJSON(GEO.desa_pamboborang, { style: { color: '#1F2328', weight: 2.6, dashArray: '9 5 2 5', fill: false }, interactive: false }).addTo(map);
    const fas = L.geoJSON(GEO.titik_lokasi, {
      pointToLayer: (f, ll) => L.marker(ll, {
        icon: L.divIcon({ className: '', iconSize: [14, 14], html: `<div class="pulse-pin" style="--c:${WARNA_FAS[f.properties.kategori] || '#2E8C82'};width:14px;height:14px"><span></span></div>` }),
        title: f.properties.nama, keyboard: true,
      }).bindPopup(`<b>${esc(f.properties.nama)}</b>${esc(f.properties.kategori)}`),
    }).addTo(map);
    const batasDesa = desa.getBounds();
    map.fitBounds(batasDesa.pad(0.6));
    L.control.scale({ imperial: false }).addTo(map);

    function setTema(t) {
      $$('.wm-tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tema === t));
      Object.entries(overlay).forEach(([k, o]) => o.setOpacity(k === t ? 0.88 : 0));
      if (t === 'tutupan') tutupan.addTo(map); else tutupan.remove();
      fas.eachLayer((m) => { const e = m.getElement(); if (e) e.style.opacity = t === 'fasilitas' || t === 'tutupan' ? 1 : 0.55; });
      legenda(t);
    }
    $('.wm-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tema]'); if (b) setTema(b.dataset.tema); });
    $('.wm-tabs').addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const bs = $$('.wm-tabs button'), i = bs.indexOf(document.activeElement);
      const n = bs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
      n.focus();
      setTema(n.dataset.tema);
    });
    $('#wmBase').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#wmBase button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      map.removeLayer(baseAktif);
      baseAktif = base[b.dataset.v].addTo(map);
      baseAktif.bringToBack();
    });
    setTema('longsor');
    setTimeout(() => {
      map.invalidateSize();
      if (tenang()) map.fitBounds(batasDesa.pad(0.08));
      else map.flyToBounds(batasDesa.pad(0.08), { duration: 2.2 * pengali() + 0.3 });
    }, 250);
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
    const nKol = Math.max(1, Math.min(4, Math.floor((wadah.clientWidth + 16) / 256)));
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
    if (it.layout) pilihLayout(it.layout);
    tutupLB();
    keLangkah(it.item ? 1 : 2, true);
    $('#pesan').scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth' });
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

  /* ------------------------------------------------------------------ pemesanan 5 langkah */
  const NAMA_LANGKAH = ['Peta', 'Layout', 'Waktu', 'Detail', 'Kirim'];
  const hariIni = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const keTanggal = (v) => { const [y, m, d] = String(v).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
  const tglIndo = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  const tglPendek = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  const sisaHari = () => { const d = keTanggal(P.tanggal); return d ? Math.round((d - hariIni()) / 864e5) : null; };

  function valid(n) {
    if (n === 1) return daftarPesan().length > 0;
    if (n === 2) return !!layoutAktif();
    if (n === 3) return !!P.tanggal && sisaHari() >= 0 && !!waktuAktif();
    if (n === 4) return !!P.wilayah.trim() && !!P.nama.trim();
    return true;
  }
  const semuaValidSampai = (n) => { for (let i = 1; i < n; i++) if (!valid(i)) return i; return 0; };

  function keLangkah(n, paksa) {
    const salah = semuaValidSampai(n);
    if (salah && !paksa) { tandaiSalah(salah); n = salah; }
    P.langkah = Math.max(1, Math.min(5, n));
    simpanP();
    $$('.wiz-step').forEach((s) => {
      const aktif = +s.dataset.step === P.langkah;
      if (aktif && s.hidden) { s.hidden = false; s.classList.remove('masuk'); void s.offsetWidth; s.classList.add('masuk'); }
      else if (!aktif) s.hidden = true;
    });
    $$('#stepper button').forEach((b) => {
      const k = +b.dataset.ke;
      b.closest('li').classList.toggle('aktif', k === P.langkah);
      b.closest('li').classList.toggle('selesai', k < P.langkah && valid(k));
      if (k === P.langkah) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('#wizBack').hidden = P.langkah === 1;
    $('#wizNext').hidden = P.langkah === 5;
    $('#wizNext').innerHTML = `Lanjut: ${NAMA_LANGKAH[P.langkah] || ''}${ikon('right')}`;
    if (P.langkah === 5) renderRincian();
  }
  function tandaiSalah(n) {
    const err = $('#err' + n);
    if (err) err.hidden = false;
    if (n === 4) {
      [['#fWilayah', P.wilayah], ['#fNama', P.nama]].forEach(([id, v]) => {
        const f = $(id).closest('.fld'), kosong = !String(v).trim();
        f.classList.toggle('salah', kosong);
        f.querySelector('.err').hidden = !kosong;
        $(id).setAttribute('aria-invalid', kosong);
      });
      const pertama = !P.wilayah.trim() ? $('#fWilayah') : $('#fNama');
      setTimeout(() => pertama.focus(), 50);
    }
    toast(n === 1 ? 'Pilih minimal satu jenis peta' : n === 2 ? 'Pilih layout dulu' : n === 3 ? 'Isi tanggal dan paket waktu' : 'Lengkapi nama dan wilayah');
  }
  $('#wizNext').addEventListener('click', () => {
    if (!valid(P.langkah)) { tandaiSalah(P.langkah); return; }
    keLangkah(P.langkah + 1);
    $('#stepper').scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth', block: 'start' });
  });
  $('#wizBack').addEventListener('click', () => keLangkah(P.langkah - 1, true));
  $('#stepper').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) keLangkah(+b.dataset.ke); });

  /* langkah 1: keranjang & pemilih */
  function renderCart() {
    const rows = daftarPesan();
    $('#cart').innerHTML = rows.length ? rows.map(({ x, q }) => {
      const k = kat(x.kat);
      return `<div class="cart-row" style="--c:${esc(k.warna)}"><i class="dot"></i>
        <div class="cr-n"><b>${esc(x.nama)}</b><small>${esc(k.nama)} · ${rupiah(x.harga)}/peta</small></div>
        <div class="qty" role="group" aria-label="Jumlah ${esc(x.nama)}">
          <button type="button" data-qty="-1" data-id="${esc(x.id)}" aria-label="Kurangi">−</button><span>${q}</span>
          <button type="button" data-qty="1" data-id="${esc(x.id)}" aria-label="Tambah">+</button></div>
        <b class="cr-h">${rupiah((+x.harga || 0) * q)}</b>
        <button type="button" class="icon-btn sm" data-hapus="${esc(x.id)}" aria-label="Hapus ${esc(x.nama)}">${ikon('x')}</button></div>`;
    }).join('') : '<p class="cart-kosong">Belum ada peta. Cari di bawah, atau pilih dari <a href="#katalog" class="link">Menu Peta</a>.</p>';
    if (rows.length) $('#err1').hidden = true;
  }
  $('#cart').addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (q) { setQty(q.dataset.id, (P.item[q.dataset.id] || 0) + +q.dataset.qty, true); return; }
    const h = e.target.closest('[data-hapus]');
    if (h) setQty(h.dataset.hapus, 0);
  });
  function renderPickKat() {
    const sel = $('#pickKat'), v = sel.value || 'semua';
    sel.innerHTML = '<option value="semua">Semua kelompok</option>' + katTampil().map((k) => `<option value="${esc(k.id)}">${esc(k.nama)}</option>`).join('');
    sel.value = [...sel.options].some((o) => o.value === v) ? v : 'semua';
  }
  function renderPicker() {
    const q = $('#pickCari').value.trim().toLowerCase(), k = $('#pickKat').value || 'semua';
    const daftar = katalogTampil().filter((x) => (k === 'semua' || x.kat === k) && (!q || (x.nama + ' ' + x.fungsi).toLowerCase().includes(q)));
    $('#pickList').innerHTML = daftar.length ? daftar.map((x) => {
      const ada = !!P.item[x.id];
      return `<div class="pick-row${ada ? ' ada' : ''}" style="--c:${esc(kat(x.kat).warna)}"><i class="dot"></i>
        <span class="pr-n">${esc(x.nama)}<small>${esc(kat(x.kat).nama)}</small></span><b>${rupiah(x.harga)}</b>
        <button type="button" class="btn sm ${ada ? 'btn-primary' : 'btn-ghost'}" data-tambah="${esc(x.id)}" aria-pressed="${ada}">${ikon(ada ? 'check' : 'plus')}${ada ? 'Ditambahkan' : 'Tambah'}</button></div>`;
    }).join('') : '<p class="muted small">Tidak ditemukan. Tulis kebutuhan Anda di catatan pada langkah 4.</p>';
  }
  $('#pickCari').addEventListener('input', renderPicker);
  $('#pickKat').addEventListener('change', renderPicker);
  $('#pickList').addEventListener('click', (e) => { const b = e.target.closest('[data-tambah]'); if (b) togglePilih(b.dataset.tambah); });

  /* langkah 2: layout */
  function renderLayPick() {
    const opsi = [LAYOUT_SERAH, ...layoutTampil(), { id: 'kustom', nama: 'Rancang sendiri', desk: P.rancang ? teksRancang(P.rancang) : 'Atur susunan peta di perancang layout.', harga: +K.hargaRancang || 0 }];
    $('#layPick').innerHTML = opsi.map((l) => {
      const cek = P.layout === l.id;
      const gambar = l.img ? `<img src="${gbr(l.img, true)}" alt="" loading="lazy">` : `<span class="opt-ic">${ikon(l.id === 'kustom' ? 'pencil' : 'sparkle')}</span>`;
      return `<button type="button" class="opt" role="radio" aria-checked="${cek}" data-pilih-lay="${esc(l.id)}">
        <span class="opt-im">${gambar}</span><span class="opt-tx"><b>${esc(l.nama)}</b><small>${esc(l.desk || '')}</small>
        <em>${labelHargaLayout(l.harga)}</em>${l.id === 'kustom' ? '<span class="link" data-buka-perancang>Buka perancang ↗</span>' : ''}</span>
        <span class="ck">${ikon('check')}</span></button>`;
    }).join('');
  }
  $('#layPick').addEventListener('click', (e) => {
    if (e.target.closest('[data-buka-perancang]')) {
      e.stopPropagation();
      $('.builder').scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    const b = e.target.closest('[data-pilih-lay]');
    if (!b) return;
    if (b.dataset.pilihLay === 'kustom' && !P.rancang) P.rancang = { ...B };
    pilihLayout(b.dataset.pilihLay, true);
    $('#err2').hidden = true;
  });

  /* langkah 3: waktu */
  function renderWaktu() {
    const inp = $('#fTanggal');
    inp.min = isoLokal(hariIni());
    if (inp.value !== P.tanggal) inp.value = P.tanggal || '';
    const sisa = sisaHari(), w = waktuAktif();
    $('#tierPick').innerHTML = K.waktu.map((t) => {
      const cek = P.waktu === t.id, kurang = sisa != null && +t.hari > sisa;
      return `<button type="button" class="opt tier-opt${kurang ? ' kurang' : ''}" role="radio" aria-checked="${cek}" data-waktu="${esc(t.id)}">
        <span class="opt-tx"><b>${esc(t.nama)}</b><small>${esc(t.ket)}</small><em>${+t.persen ? '+' + t.persen + '% dari harga' : 'Harga normal'}</em></span>
        <span class="ck">${ikon('check')}</span></button>`;
    }).join('');
    const info = $('#tglInfo');
    info.className = 'hint';
    if (!P.tanggal) info.textContent = 'Belum ada tanggal.';
    else if (sisa < 0) { info.textContent = 'Tanggal sudah lewat, pilih tanggal lain.'; info.classList.add('warn'); }
    else {
      let t = `Dibutuhkan ${tglIndo(P.tanggal)} · ${sisa === 0 ? 'hari ini' : sisa + ' hari lagi'}.`;
      if (w && +w.hari > sisa) { t += ` Paket ${w.nama} biasanya butuh ${w.ket}; mohon konfirmasi ketersediaan via WhatsApp.`; info.classList.add('warn'); }
      else if (w) t += ` Paket ${w.nama} (${w.ket}) sesuai.`;
      info.textContent = t;
    }
  }
  function paketOtomatis() {
    const sisa = sisaHari();
    if (sisa == null || sisa < 0 || !K.waktu.length) return;
    const urut = [...K.waktu].sort((a, b) => (+b.hari) - (+a.hari));
    const cocok = urut.find((t) => +t.hari <= sisa) || urut[urut.length - 1];
    P.waktu = cocok.id;
  }
  $('#fTanggal').addEventListener('change', (e) => {
    P.tanggal = e.target.value;
    paketOtomatis();
    simpanP();
    $('#err3').hidden = valid(3);
    renderPesanan();
  });
  $('#tierPick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-waktu]');
    if (!b) return;
    P.waktu = b.dataset.waktu;
    simpanP();
    $('#err3').hidden = valid(3) || !P.tanggal;
    renderPesanan();
  });

  /* langkah 4: detail */
  const labelTambah = (n, per) => (+n ? `+${rupiah(n)}${per === 'peta' ? '/peta' : ''}` : 'tanpa biaya');
  function renderDetail() {
    const u = ukuranAktif();
    $('#ukuranPick').innerHTML = K.ukuran.map((x) => `<label><input type="radio" name="ukuran" value="${esc(x.id)}"${u && u.id === x.id ? ' checked' : ''}> ${esc(x.nama)} <small>${labelTambah(x.tambah, 'peta')}</small></label>`).join('') || '<span class="muted small">Belum ada pilihan ukuran.</span>';
    const f = formatAktif().map((x) => x.id);
    $('#formatPick').innerHTML = K.format.map((x) => `<label><input type="checkbox" name="format" value="${esc(x.id)}"${f.includes(x.id) ? ' checked' : ''}> ${esc(x.nama)} <small>${labelTambah(x.harga, x.per)}</small></label>`).join('') || '<span class="muted small">Belum ada pilihan format.</span>';
    [['#fWilayah', 'wilayah'], ['#fNama', 'nama'], ['#fInstansi', 'instansi'], ['#fCatatan', 'catatan']].forEach(([id, k]) => { if ($(id).value !== P[k]) $(id).value = P[k] || ''; });
  }
  $('#ukuranPick').addEventListener('change', (e) => { P.ukuran = e.target.value; simpanP(); renderRingkas(); });
  $('#formatPick').addEventListener('change', () => { P.format = $$('#formatPick input:checked').map((c) => c.value); simpanP(); renderRingkas(); });
  [['#fWilayah', 'wilayah'], ['#fNama', 'nama'], ['#fInstansi', 'instansi'], ['#fCatatan', 'catatan']].forEach(([id, k]) => {
    $(id).addEventListener('input', (e) => {
      P[k] = e.target.value;
      simpanP();
      const f = e.target.closest('.fld'), er = f && f.querySelector('.err');
      if (er && e.target.value.trim()) { f.classList.remove('salah'); er.hidden = true; e.target.removeAttribute('aria-invalid'); }
      renderRingkas();
    });
  });
  $('#orderForm').addEventListener('submit', (e) => { e.preventDefault(); if (P.langkah < 5) $('#wizNext').click(); });

  /* ringkasan & pesan WA */
  const waLink = (pesan) => `https://wa.me/${String(K.wa).replace(/\D/g, '')}?text=${encodeURIComponent(pesan)}`;
  function susunPesan() {
    const h = hitung(), l = layoutAktif(), w = waktuAktif(), u = ukuranAktif();
    const baris = ['Halo Ruang Peta, saya ingin memesan peta.', ''];
    baris.push(`Nama: ${P.nama.trim() || '-'}`);
    if (P.instansi.trim()) baris.push(`Instansi/keperluan: ${P.instansi.trim()}`);
    baris.push(`Wilayah: ${P.wilayah.trim() || '-'}`, '', 'Jenis peta:');
    const rows = daftarPesan();
    baris.push(...(rows.length ? rows.map(({ x, q }, i) => `${i + 1}. ${x.nama}${q > 1 ? ' × ' + q : ''} (${rupiah((+x.harga || 0) * q)})`) : ['(belum dipilih)']));
    baris.push('', `Layout: ${l ? l.nama + (l.id === 'kustom' ? ' (' + teksRancang(P.rancang || B) + ')' : '') : '-'}`);
    baris.push(`Dibutuhkan: ${P.tanggal ? tglIndo(P.tanggal) : '-'}${w ? ` (paket ${w.nama}, ${w.ket})` : ''}`);
    baris.push(`Ukuran: ${u ? u.nama : '-'}`);
    const f = formatAktif();
    baris.push(`Format hasil: ${f.length ? f.map((x) => x.nama).join(', ') : '-'}`);
    baris.push('', `Estimasi total: ${rupiah(h.total)}`, '(estimasi dari website, mohon konfirmasi harga final)');
    if (P.catatan.trim()) baris.push('', `Catatan: ${P.catatan.trim()}`);
    baris.push('', 'Terima kasih.');
    return baris.join('\n');
  }
  function renderRingkas() {
    const h = hitung(), l = layoutAktif(), w = waktuAktif(), rows = daftarPesan(), n = h.n;
    const baris = (nama, nilai, ket) => `<div class="sum-row"><span>${esc(nama)}${ket ? `<small>${esc(ket)}</small>` : ''}</span><b>${esc(nilai)}</b></div>`;
    const kosong = (t) => `<div class="sum-row kosong"><span>${esc(t)}</span></div>`;
    const bagian = (judul, ke, isi) => `<div class="sum-sec"><div class="sum-kep"><span>${judul}</span><button type="button" class="link" data-ke="${ke}" aria-label="Ubah ${judul.replace(/ \(.*$/, '').toLowerCase()}">Ubah</button></div>${isi}</div>`;
    const harga = (v) => (+v ? rupiah(v) : 'Termasuk');
    const kali = (v) => (n > 1 && +v ? `${rupiah(v)} × ${n} peta` : '');
    const html = [];
    html.push(bagian(`Peta${rows.length ? ` (${n})` : ''}`, 1, rows.length
      ? rows.map(({ x, q }) => baris(x.nama + (q > 1 ? ' × ' + q : ''), rupiah((+x.harga || 0) * q), q > 1 ? `${rupiah(x.harga)} per peta` : '')).join('')
      : kosong('Belum dipilih')));
    html.push(bagian('Layout', 2, l ? baris(l.nama, harga((+l.harga || 0) * Math.max(n, 1)), kali(l.harga)) : kosong('Belum dipilih')));
    html.push(bagian('Waktu', 3, P.tanggal
      ? baris(tglPendek(P.tanggal), w ? (+w.persen ? `+${w.persen}%` : 'Tanpa tambahan') : '-', w ? `Paket ${w.nama} · ${w.ket}` : 'Pilih paket waktu')
      : kosong('Tanggal belum diisi')));
    const u = ukuranAktif(), f = formatAktif();
    const isiDetail = [];
    if (u) isiDetail.push(baris(`Ukuran ${u.nama}`, harga((+u.tambah || 0) * Math.max(n, 1)), kali(u.tambah)));
    const gratis = f.filter((x) => !+x.harga);
    if (gratis.length) isiDetail.push(baris(gratis.map((x) => x.nama).join(', '), 'Termasuk'));
    f.filter((x) => +x.harga).forEach((x) => isiDetail.push(baris(x.nama, rupiah(+x.harga * (x.per === 'peta' ? Math.max(n, 1) : 1)), x.per === 'peta' && n > 1 ? `${rupiah(x.harga)} × ${n} peta` : '')));
    html.push(bagian('Ukuran & format', 4, isiDetail.join('') || kosong('Belum dipilih')));
    $('#sumIsi').innerHTML = html.join('');
    $('#sumN').textContent = n ? `${n} peta${w && +w.persen ? ` · termasuk paket ${w.nama} +${w.persen}%` : ''}` : 'belum ada peta';
    $('#sumTotal').textContent = rupiah(h.total);
    $('#sumCatatan').textContent = K.catatanHarga || '';
    $('#obCount').textContent = h.n;
    $('#obTotal').textContent = rupiah(h.total);
    const pesan = susunPesan();
    $('#waPreview').textContent = pesan;
    $('#kirimWA').href = waLink(pesan);
    $$('#stepper li').forEach((li, i) => li.classList.toggle('selesai', i + 1 < P.langkah && valid(i + 1)));
    barPesanan();
    if (P.langkah === 5) renderRincian();
  }
  function renderRincian() {
    const h = hitung();
    $('#rincian').innerHTML = `<div class="rc-rows">${h.baris.map((b) => `<div class="rc"><span>${esc(b.label)}</span><b>${rupiah(b.nilai)}</b></div>`).join('')}
      <div class="rc total"><span>Estimasi total</span><b>${rupiah(h.total)}</b></div></div>
      <div class="rc-ubah">${NAMA_LANGKAH.slice(0, 4).map((n, i) => `<button type="button" class="link" data-ke="${i + 1}">Ubah ${n.toLowerCase()}</button>`).join('')}</div>`;
  }
  $('#rincian').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) keLangkah(+b.dataset.ke, true); });
  $('#sumIsi').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) { keLangkah(+b.dataset.ke, true); $('#stepper').scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth', block: 'start' }); } });
  function renderPesanan() {
    renderCart();
    renderPicker();
    renderLayPick();
    renderWaktu();
    renderDetail();
    renderRingkas();
  }
  const kirim = $('#kirimWA');
  kirim.addEventListener('click', (e) => {
    kirim.href = waLink(susunPesan());
    const salah = semuaValidSampai(5);
    if (salah) { e.preventDefault(); keLangkah(salah); return; }
    toast('Membuka WhatsApp…');
  });
  $('#salinPesan').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(susunPesan()); toast('Pesan disalin'); }
    catch (e) { toast('Gagal menyalin, silakan salin manual dari pratinjau'); }
  });
  /* tombol WA cepat: langsung buka chat dengan salam + pilihan bila ada */
  $$('[data-wa-cepat]').forEach((a) => {
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
    a.addEventListener('click', () => {
      const pilih = daftarPesan().map(({ x }) => '- ' + x.nama);
      const pesan = ['Halo Ruang Peta, saya ingin konsultasi pembuatan peta.'].concat(pilih.length ? ['', 'Peta yang saya minati:', ...pilih] : []).join('\n');
      a.href = waLink(pesan);
    });
  });
  const pesanSec = $('#pesan');
  function barPesanan() {
    const r = pesanSec.getBoundingClientRect();
    $('#orderBar').hidden = !daftarPesan().length || (r.top < innerHeight && r.bottom > 0);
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
    { id: 'pesisir', nama: 'Pesisir', p: '#2E8C82', a: '#E8772E' },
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
  function terapkanTampilan() {
    const S = K.tampilan;
    root.style.setProperty('--primary', S.primary);
    root.style.setProperty('--accent', S.accent);
    root.style.setProperty('--on-primary', luminans(S.primary) > 0.42 ? '#1E2326' : '#FFFFFF');
    root.style.setProperty('--text-scale', S.scale);
    root.dataset.mode = S.mode === 'auto' ? (mqGelap.matches ? 'dark' : 'light') : S.mode;
    root.dataset.font = S.font;
    root.dataset.radius = S.radius;
    root.dataset.motion = S.motion;
    root.dataset.pattern = S.pattern ? 'on' : 'off';
    $('meta[name="theme-color"]').content = S.primary;
  }
  mqGelap.addEventListener('change', () => { if (K.tampilan.mode === 'auto') terapkanTampilan(); });

  /* ------------------------------------------------------------------ render semua & API untuk mode pemilik */
  function renderSemua() {
    terapkanTampilan();
    renderTeks();
    renderKontak();
    renderAngka();
    renderTicker();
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
    gabung, bawaan, renderSemua, terapkanTampilan, toast, cyrb53, rupiah, esc, ikon, gbr, salin, PRESET, BAWAAN_TAMPILAN,
    terbit: window.RP_KONFIG || null, asliTeks: asli, store,
  };

  renderSemua();
  document.dispatchEvent(new CustomEvent('rp:siap'));
})();
