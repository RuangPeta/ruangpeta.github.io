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
  const P = Object.assign({ item: {}, layout: null, modeLay: null, rancang: null, waktu: null, tanggal: '', fleksibel: false, bantu: false,
    ukuran: null, format: null, nama: '', instansi: '', wilayah: '', catatan: '', langkah: 1 }, store.get('rp-pesanan', {}));
  if (!store.get('rp-pesanan', null)) {
    store.get('rp-pilihan', []).forEach((id) => { P.item[id] = 1; });
    P.layout = store.get('rp-layout', null);
    P.rancang = store.get('rp-rancang', null);
  }
  if (!P.modeLay && P.layout) P.modeLay = (P.layout === 'serahkan' || P.layout === 'kustom') ? P.layout : 'contoh';
  if (P.langkah > 4) P.langkah = 4;
  const simpanP = () => store.set('rp-pesanan', P);
  const daftarPesan = () => Object.entries(P.item).map(([id, q]) => ({ x: item(id), q })).filter((r) => r.x && r.x.tampil !== false && r.q > 0);
  const jumlahPeta = () => daftarPesan().reduce((a, r) => a + r.q, 0);
  const ukuranAktif = () => K.ukuran.find((u) => u.id === P.ukuran) || K.ukuran[1] || K.ukuran[0] || null;
  const formatAktif = () => (Array.isArray(P.format) ? K.format.filter((f) => P.format.includes(f.id)) : K.format.filter((f) => !+f.harga));
  const waktuAktif = () => K.waktu.find((w) => w.id === P.waktu) || null;
  const LAYOUT_SERAH = { id: 'serahkan', nama: 'Serahkan ke Ruang Peta', desk: 'Kami pilihkan layout yang paling cocok untuk peta Anda.', harga: 0 };
  function layoutAktif() {
    if (P.modeLay === 'serahkan') return LAYOUT_SERAH;
    if (P.modeLay === 'kustom') return { id: 'kustom', nama: 'Rancangan sendiri', desk: teksRancang(P.rancang || B), harga: +K.hargaRancang || 0 };
    if (P.modeLay !== 'contoh') return null;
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
  const angkaHero = () => [katalogTampil().length, layoutTampil().length, portoTampil().length];
  function renderAngka() {
    const n = angkaHero();
    $$('[data-count]').forEach((el, i) => { el.textContent = n[i]; });
  }
  renderAngka();

  /* ------------------------------------------------------------------ peta hidup (hero): Provinsi Sulawesi Barat */
  const WARNA_FAS = {
    'Kantor Desa': '#1F2328', 'Perkantoran': '#6B6F76', 'Pendidikan': '#3A7DC1', 'Kesehatan': '#D64541',
    'Masjid': '#2E9A6B', 'Musholla': '#7CC49E', 'Makam': '#8A6E55', 'Lapangan': '#E8772E',
  };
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
    s += `<defs><clipPath id="kSulbar">${H.kabupaten.map((k) => `<path d="${k.d}"/>`).join('')}</clipPath></defs>`;
    s += H.kabupaten.map((k, i) => `<path class="k-kab" d="${k.d}" data-n="Kabupaten ${esc(k.nama)}" style="animation-delay:${(0.2 + i * 0.18).toFixed(2)}s"/>`).join('');
    s += '<g clip-path="url(#kSulbar)" class="k-dalam">';
    [...H.kontur].sort((a, b) => a.e - b.e).forEach((k, i) => {
      s += `<path class="k-line${k.m ? ' major' : ''}" d="${k.d}" pathLength="1" style="animation-delay:${(0.6 + i * 0.012).toFixed(3)}s"/>`;
    });
    H.sungai.forEach((d, i) => { s += `<path class="k-river" d="${d}" style="animation-delay:${(1.4 + i * 0.05).toFixed(2)}s"/>`; });
    H.sungai.forEach((d) => { s += `<path class="k-flow" d="${d}"/>`; });
    s += '</g>';
    s += H.kabupaten.map((k) => `<path class="k-kabgaris" d="${k.d}"/>`).join('');
    H.kabupaten.forEach((k, i) => {
      s += `<text class="k-kablabel" x="${k.lx}" y="${k.ly}" text-anchor="middle" style="animation-delay:${(1.8 + i * 0.12).toFixed(2)}s">${esc(String(k.nama).toUpperCase())}</text>`;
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
    stage.addEventListener('pointermove', (e) => {
      const p = keSvg(e.clientX, e.clientY);
      const lon = lon0 + (p.x / H.vw) * (lon1 - lon0), lat = lat0 + (p.y / H.vh) * (lat1 - lat0);
      coord.textContent = `${dms(lat, 'LU', 'LS')} · ${dms(lon, 'BT', 'BB')}`;
      const t = e.target.closest && e.target.closest('[data-n]');
      if (t) {
        const sr = stage.getBoundingClientRect();
        tip.textContent = t.dataset.k ? `${t.dataset.n} · ${t.dataset.k}` : t.dataset.n;
        tip.style.left = `${e.clientX - sr.left}px`;
        tip.style.top = `${e.clientY - sr.top - 6}px`;
        tip.hidden = false;
      } else tip.hidden = true;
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
    if (!diam && jadi !== ada && item(id)) toast(jadi ? `${item(id).nama} masuk pesanan` : `${item(id).nama} dihapus dari pesanan`);
    hitungKatalog();
    renderPesanan();
  }
  const togglePilih = (id, paksa) => setQty(id, (paksa === undefined ? !P.item[id] : paksa) ? (P.item[id] || 1) : 0);

  /* ------------------------------------------------------------------ layout (galeri) */
  const labelHargaLayout = (h) => (+h ? `+${rupiah(h)}/peta` : 'Termasuk harga peta');
  function renderLayout() {
    const daftar = layoutTampil();
    $('#layGrid').innerHTML = daftar.map((l, i) => {
      const cek = P.modeLay === 'contoh' && P.layout === l.id;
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
    P.modeLay = 'contoh';
    P.layout = id;
    simpanP();
    $$('#layGrid .lay').forEach((el) => {
      const c = el.dataset.lay === id;
      el.setAttribute('aria-checked', c);
      el.tabIndex = c ? 0 : -1;
    });
    const l = layoutAktif();
    if (!diam && l) toast(`Layout “${l.nama}” dipakai untuk pesanan Anda`);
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
  if ($('#miniPaper')) $('#miniPaper').innerHTML = paper.outerHTML.replace(' id="paper"', '');
  function terapkanBuilder() {
    const kertas = $$('.paper');
    ['orientasi', 'panel', 'foto', 'gaya'].forEach((k) => {
      kertas.forEach((pp) => { pp.dataset[k] = B[k]; });
      $$(`.seg[data-b="${k}"] button`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === B[k]));
    });
    ['judulAtas', 'inset', 'qr', 'logo'].forEach((k) => {
      kertas.forEach((pp) => pp.classList.toggle(k, !!B[k]));
      $$(`input[data-b="${k}"]`).forEach((cb) => { cb.checked = !!B[k]; });
    });
    $('#paperCap').textContent = teksRancang(B) + (+K.hargaRancang ? ` · +${rupiah(K.hargaRancang)}/peta` : '');
  }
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
    toast('Rancangan layout dipakai untuk pesanan Anda');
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
  const NAMA_LANGKAH = ['Pilih peta', 'Pilih layout', 'Kapan dibutuhkan?', 'Data & kirim'];
  const LABEL_LANJUT = ['', 'Lanjut: pilih layout', 'Lanjut: tentukan waktu', 'Lanjut: data & kirim'];
  const co = $('#checkout');
  let coKembali = null;
  const hariIni = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const keTanggal = (v) => { const [y, m, d] = String(v).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
  const tglIndo = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  const tglPendek = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  const sisaHari = () => { const d = keTanggal(P.tanggal); return d ? Math.round((d - hariIni()) / 864e5) : null; };
  const tambahHari = (n) => { const d = hariIni(); d.setDate(d.getDate() + n); return isoLokal(d); };

  function valid(n) {
    if (n === 1) return daftarPesan().length > 0 || !!P.bantu;
    if (n === 2) return !!layoutAktif();
    if (n === 3) return !!waktuAktif() && (P.fleksibel || (!!P.tanggal && sisaHari() >= 0));
    if (n === 4) return !!P.wilayah.trim() && !!P.nama.trim();
    return true;
  }
  const salahPertama = (sampai) => { for (let i = 1; i < sampai; i++) if (!valid(i)) return i; return 0; };

  function bukaPesan(ke) {
    if (typeof ke === 'number') P.langkah = ke;
    if (!P.langkah || P.langkah > 4) P.langkah = daftarPesan().length || P.bantu ? Math.min(P.langkah || 1, 4) : 1;
    coKembali = document.activeElement;
    co.hidden = false;
    document.body.classList.add('co-buka');
    $('#orderBar').hidden = true;
    renderPesanan();
    keLangkah(P.langkah, true);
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

  function keLangkah(n, paksa) {
    let salah = 0;
    if (!paksa && n <= 4) { salah = salahPertama(n); if (salah) n = salah; }
    P.langkah = Math.max(1, Math.min(5, n));
    if (P.langkah === 2 && !P.modeLay) { P.modeLay = 'serahkan'; renderLayMode(); renderRingkas(); }
    simpanP();
    $$('.co-pane').forEach((s) => {
      const aktif = +s.dataset.step === P.langkah;
      if (aktif && s.hidden) { s.hidden = false; s.classList.remove('masuk'); void s.offsetWidth; s.classList.add('masuk'); }
      else if (!aktif) s.hidden = true;
    });
    $$('.co-err').forEach((e) => { e.hidden = true; });
    $('#coStep').textContent = P.langkah <= 4 ? `Langkah ${P.langkah} dari 4` : 'Selesai';
    $('#coJudul').textContent = P.langkah <= 4 ? NAMA_LANGKAH[P.langkah - 1] : 'Pesanan siap dikirim';
    $$('#coDots li').forEach((li, i) => {
      const k = i + 1;
      li.classList.toggle('aktif', k === P.langkah);
      li.classList.toggle('selesai', (k < P.langkah || P.langkah === 5) && valid(k));
      const b = li.querySelector('button');
      if (k === P.langkah) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('#wizBack').hidden = P.langkah === 1 || P.langkah === 5;
    $('#wizNext').hidden = P.langkah >= 4;
    $('#wizNext').innerHTML = `${LABEL_LANJUT[P.langkah] || 'Lanjut'}${ikon('right')}`;
    $('#kirimWA').hidden = P.langkah !== 4;
    $('.co-foot').hidden = P.langkah === 5;
    $('.co-box').classList.toggle('tamat', P.langkah === 5);
    $('#orderForm').scrollTop = 0;
    if (P.langkah === 4) renderRincian();
    if (salah) tandaiSalah(salah);
  }
  function tandaiSalah(n) {
    const err = $('#err' + n);
    if (err) {
      err.hidden = false;
      err.classList.remove('goyang');
      void err.offsetWidth;
      err.classList.add('goyang');
      err.scrollIntoView({ block: 'nearest', behavior: tenang() ? 'auto' : 'smooth' });
    }
    if (n === 4) {
      [['#fNama', P.nama], ['#fWilayah', P.wilayah]].forEach(([id, v]) => {
        const f = $(id).closest('.fld'), kosong = !String(v).trim();
        f.classList.toggle('salah', kosong);
        f.querySelector('.err').hidden = !kosong;
        $(id).setAttribute('aria-invalid', kosong);
      });
      setTimeout(() => (!P.nama.trim() ? $('#fNama') : $('#fWilayah')).focus(), 80);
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
    const rows = daftarPesan();
    $('#cart').innerHTML = rows.length ? rows.map(({ x, q }) => {
      const k = kat(x.kat);
      return `<div class="cart-row" style="--c:${esc(k.warna)}"><i class="dot"></i>
        <div class="cr-n"><b>${esc(x.nama)}</b><small>${esc(k.nama)} · ${rupiah(x.harga)}/peta</small></div>
        <div class="qty" role="group" aria-label="Jumlah ${esc(x.nama)}">
          <button type="button" data-qty="-1" data-id="${esc(x.id)}" aria-label="Kurangi jumlah">−</button><span aria-live="polite">${q}</span>
          <button type="button" data-qty="1" data-id="${esc(x.id)}" aria-label="Tambah jumlah">+</button></div>
        <b class="cr-h">${rupiah((+x.harga || 0) * q)}</b>
        <button type="button" class="icon-btn sm" data-hapus="${esc(x.id)}" aria-label="Hapus ${esc(x.nama)}">${ikon('trash')}</button></div>`;
    }).join('') + '<p class="cart-tips">Butuh peta yang sama untuk beberapa wilayah? Ubah jumlahnya dengan tombol − / +.</p>'
      : `<p class="cart-kosong">${P.bantu ? 'Anda minta dibantu memilih jenis peta. Boleh tetap menambah peta dari daftar di bawah.' : 'Belum ada peta. Pilih dari daftar <b>Tambah jenis peta</b> di bawah.'}</p>`;
    $('#fBantu').checked = !!P.bantu;
    if (valid(1)) $('#err1').hidden = true;
  }
  $('#cart').addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (q) { setQty(q.dataset.id, (P.item[q.dataset.id] || 0) + +q.dataset.qty, true); return; }
    const h = e.target.closest('[data-hapus]');
    if (h) setQty(h.dataset.hapus, 0);
  });
  $('#fBantu').addEventListener('change', (e) => { P.bantu = e.target.checked; simpanP(); renderPesanan(); });
  function renderPickKat() {
    if (pickKat !== 'semua' && !katTampil().some((k) => k.id === pickKat)) pickKat = 'semua';
    $('#pickKat').innerHTML = `<button type="button" role="tab" data-pk="semua" aria-selected="${pickKat === 'semua'}">Semua</button>` +
      katTampil().map((k) => `<button type="button" role="tab" data-pk="${esc(k.id)}" style="--c:${esc(k.warna)}" aria-selected="${pickKat === k.id}"><i></i>${esc(k.nama)}</button>`).join('');
  }
  function renderPicker() {
    const q = $('#pickCari').value.trim().toLowerCase();
    const daftar = katalogTampil().filter((x) => (pickKat === 'semua' || x.kat === pickKat) &&
      (!q || (x.nama + ' ' + x.fungsi + ' ' + kat(x.kat).nama).toLowerCase().includes(q)));
    $('#pickList').innerHTML = daftar.length ? daftar.map((x) => {
      const ada = !!P.item[x.id];
      return `<div class="pick-row${ada ? ' ada' : ''}" style="--c:${esc(kat(x.kat).warna)}"><i class="dot"></i>
        <span class="pr-n">${esc(x.nama)}<small>${esc(kat(x.kat).nama)}</small></span><b>${rupiah(x.harga)}</b>
        <button type="button" class="btn sm ${ada ? 'btn-primary' : 'btn-ghost'}" data-tambah="${esc(x.id)}" aria-pressed="${ada}">${ikon(ada ? 'check' : 'plus')}${ada ? 'Ditambahkan' : 'Tambah'}</button></div>`;
    }).join('') : '<p class="muted small pick-kosong">Tidak ditemukan. Centang “Belum yakin” di bawah, lalu tulis kebutuhan Anda di catatan pada langkah 4.</p>';
  }
  $('#pickCari').addEventListener('input', renderPicker);
  $('#pickKat').addEventListener('click', (e) => { const b = e.target.closest('[data-pk]'); if (b) { pickKat = b.dataset.pk; renderPickKat(); renderPicker(); } });
  $('#pickList').addEventListener('click', (e) => { const b = e.target.closest('[data-tambah]'); if (b) togglePilih(b.dataset.tambah); });

  /* langkah 2: layout */
  function renderLayMode() {
    const daftar = layoutTampil();
    const MODE = [
      { id: 'serahkan', ikon: 'user', nama: 'Serahkan ke Ruang Peta', desk: 'Kami pilihkan layout yang paling cocok untuk jenis peta Anda.', harga: 'Tanpa biaya tambahan', tag: 'Paling mudah' },
      { id: 'contoh', ikon: 'grid', nama: 'Pilih dari contoh', desk: `${daftar.length} layout siap pakai. Lihat gambarnya dulu, lalu pilih.`, harga: 'Biaya sesuai layout' },
      { id: 'kustom', ikon: 'pencil', nama: 'Rancang sendiri', desk: 'Atur posisi panel, foto lokasi, QR, dan gaya warna.', harga: labelHargaLayout(K.hargaRancang) },
    ];
    $('#layMode').innerHTML = MODE.map((m) => `<button type="button" class="opt besar" role="radio" aria-checked="${P.modeLay === m.id}" data-mode-lay="${m.id}">
      <span class="opt-ic">${ikon(m.ikon)}</span><span class="opt-tx"><b>${m.nama}</b>${m.tag ? `<span class="opt-tag">${m.tag}</span>` : ''}<small>${esc(m.desk)}</small><em>${esc(m.harga)}</em></span>
      <span class="ck">${ikon('check')}</span></button>`).join('');
    $('#layContoh').hidden = P.modeLay !== 'contoh';
    $('#layKustom').hidden = P.modeLay !== 'kustom';
    if (valid(2)) $('#err2').hidden = true;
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
    renderRingkas();
    const tujuan = P.modeLay === 'contoh' ? $('#layContoh') : P.modeLay === 'kustom' ? $('#layKustom') : null;
    if (tujuan) setTimeout(() => tujuan.scrollIntoView({ block: 'nearest', behavior: tenang() ? 'auto' : 'smooth' }), 60);
  });
  function renderLayPick() {
    $('#layPick').innerHTML = layoutTampil().map((l) => {
      const cek = P.modeLay === 'contoh' && P.layout === l.id;
      return `<div class="opt lay-opt" role="radio" tabindex="0" aria-checked="${cek}" data-pilih-lay="${esc(l.id)}">
        <span class="opt-im">${l.img ? `<img src="${gbr(l.img, true)}" alt="" loading="lazy" width="720" height="500">` : ikon('grid')}</span>
        <span class="opt-tx"><b>${esc(l.nama)}</b><em>${labelHargaLayout(l.harga)}</em></span>
        ${l.img ? `<button type="button" class="opt-zoom" data-lihat-lay="${esc(l.id)}" aria-label="Perbesar ${esc(l.nama)}">${ikon('expand')}</button>` : ''}
        <span class="ck">${ikon('check')}</span></div>`;
    }).join('');
  }
  $('#layPick').addEventListener('click', (e) => {
    const z = e.target.closest('[data-lihat-lay]');
    if (z) {
      e.stopPropagation();
      const daftar = layoutTampil().filter((l) => l.img);
      bukaLightbox(daftar.map((l) => ({ img: l.img, judul: 'Layout · ' + l.nama, layout: l.id })), daftar.findIndex((l) => l.id === z.dataset.lihatLay));
      return;
    }
    const b = e.target.closest('[data-pilih-lay]');
    if (b) { pilihLayout(b.dataset.pilihLay, true); $('#err2').hidden = true; }
  });
  $('#layPick').addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-pilih-lay]');
    if (b && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-lihat-lay]')) { e.preventDefault(); pilihLayout(b.dataset.pilihLay, true); }
  });

  /* langkah 3: waktu */
  const CEPAT = [{ id: '3', t: '3 hari lagi', n: 3 }, { id: '7', t: '1 minggu lagi', n: 7 }, { id: '14', t: '2 minggu lagi', n: 14 }, { id: 'bebas', t: 'Tidak buru-buru' }];
  const paketTermurah = () => [...K.waktu].sort((a, b) => (+a.persen - +b.persen) || (+b.hari - +a.hari))[0] || null;
  const paketTercepat = () => [...K.waktu].sort((a, b) => +a.hari - +b.hari)[0] || null;
  function paketOtomatis() {
    if (P.fleksibel) { const t = paketTermurah(); P.waktu = t ? t.id : null; return; }
    const sisa = sisaHari();
    if (sisa == null || sisa < 0 || !K.waktu.length) return;
    const cocok = [...K.waktu].filter((t) => +t.hari <= sisa).sort((a, b) => (+a.persen - +b.persen) || (+b.hari - +a.hari))[0];
    P.waktu = (cocok || paketTercepat()).id;
  }
  function renderWaktu() {
    const inp = $('#fTanggal');
    inp.min = isoLokal(hariIni());
    if (inp.value !== (P.fleksibel ? '' : P.tanggal)) inp.value = P.fleksibel ? '' : (P.tanggal || '');
    $('#tglCepat').innerHTML = CEPAT.map((c) => {
      const on = c.id === 'bebas' ? !!P.fleksibel : (!P.fleksibel && P.tanggal === tambahHari(c.n));
      return `<button type="button" role="radio" aria-checked="${on}" data-cepat="${c.id}">${ikon('calendar')}${c.t}</button>`;
    }).join('');
    const sisa = P.fleksibel ? null : sisaHari(), w = waktuAktif(), cepat = paketTercepat();
    $('#tierPick').innerHTML = K.waktu.map((t) => {
      const cek = P.waktu === t.id, kurang = sisa != null && +t.hari > sisa && t !== cepat;
      return `<button type="button" class="opt tier-opt${kurang ? ' kurang' : ''}" role="radio" aria-checked="${cek}" data-waktu="${esc(t.id)}"${kurang ? ' aria-disabled="true"' : ''}>
        <span class="opt-tx"><b>${esc(t.nama)}</b><small>${esc(t.ket)}</small><em>${kurang ? 'Tidak cukup waktu' : (+t.persen ? '+' + t.persen + '% dari harga' : 'Tanpa biaya tambahan')}</em></span>
        <span class="ck">${ikon('check')}</span></button>`;
    }).join('');
    const info = $('#tglInfo');
    info.className = 'hint';
    if (P.fleksibel) info.innerHTML = w ? `Tidak buru-buru: dikerjakan dengan paket <b>${esc(w.nama)}</b> (${esc(w.ket)}), ${+w.persen ? '+' + w.persen + '%' : 'tanpa biaya tambahan'}.` : 'Tidak buru-buru.';
    else if (!P.tanggal) { info.textContent = 'Pilih salah satu pilihan di atas, atau isi tanggal.'; info.classList.add('kosong'); }
    else if (sisa < 0) { info.textContent = 'Tanggal itu sudah lewat. Pilih tanggal lain.'; info.classList.add('warn'); }
    else {
      let t = `Dibutuhkan <b>${esc(tglIndo(P.tanggal))}</b> (${sisa === 0 ? 'hari ini' : sisa + ' hari lagi'}).`;
      if (w && +w.hari > sisa) { t += ` Waktunya mepet: kami pakai paket tercepat <b>${esc(w.nama)}</b>, ketersediaan dikonfirmasi lewat WhatsApp.`; info.classList.add('warn'); }
      else if (w) t += ` Paket <b>${esc(w.nama)}</b> (${esc(w.ket)}) cukup, ${+w.persen ? 'tambahan ' + w.persen + '%' : 'tanpa biaya tambahan'}.`;
      info.innerHTML = t;
    }
    if (valid(3)) $('#err3').hidden = true;
  }
  $('#tglCepat').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cepat]');
    if (!b) return;
    const c = CEPAT.find((x) => x.id === b.dataset.cepat);
    if (c.id === 'bebas') { P.fleksibel = true; P.tanggal = ''; }
    else { P.fleksibel = false; P.tanggal = tambahHari(c.n); }
    paketOtomatis();
    simpanP();
    renderPesanan();
  });
  $('#fTanggal').addEventListener('change', (e) => {
    P.fleksibel = false;
    P.tanggal = e.target.value;
    paketOtomatis();
    simpanP();
    renderPesanan();
  });
  $('#tierPick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-waktu]');
    if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { toast('Paket ini tidak cukup waktu untuk tanggal yang dipilih'); return; }
    P.waktu = b.dataset.waktu;
    simpanP();
    renderPesanan();
  });

  /* langkah 4: data & kirim */
  const labelTambah = (n, per) => (+n ? `+${rupiah(n)}${per === 'peta' ? '/peta' : ''}` : 'tanpa biaya');
  function renderDetail() {
    const u = ukuranAktif();
    $('#ukuranPick').innerHTML = K.ukuran.map((x) => `<label><input type="radio" name="ukuran" value="${esc(x.id)}"${u && u.id === x.id ? ' checked' : ''}> ${esc(x.nama)} <small>${labelTambah(x.tambah, 'peta')}</small></label>`).join('') || '<span class="muted small">Belum ada pilihan ukuran.</span>';
    const f = formatAktif().map((x) => x.id);
    $('#formatPick').innerHTML = K.format.map((x) => `<label><input type="checkbox" name="format" value="${esc(x.id)}"${f.includes(x.id) ? ' checked' : ''}> ${esc(x.nama)} <small>${labelTambah(x.harga, x.per)}</small></label>`).join('') || '<span class="muted small">Belum ada pilihan format.</span>';
    [['#fWilayah', 'wilayah'], ['#fNama', 'nama'], ['#fInstansi', 'instansi'], ['#fCatatan', 'catatan']].forEach(([id, k]) => { if ($(id).value !== P[k]) $(id).value = P[k] || ''; });
  }
  $('#ukuranPick').addEventListener('change', (e) => { P.ukuran = e.target.value; simpanP(); renderRingkas(); renderRincian(); });
  $('#formatPick').addEventListener('change', () => { P.format = $$('#formatPick input:checked').map((c) => c.value); simpanP(); renderRingkas(); renderRincian(); });
  [['#fWilayah', 'wilayah'], ['#fNama', 'nama'], ['#fInstansi', 'instansi'], ['#fCatatan', 'catatan']].forEach(([id, k]) => {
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
    if (l.id === 'kustom') return `Rancangan sendiri (${teksRancang(P.rancang || B)})`;
    if (l.id === 'serahkan') return 'Diserahkan ke Ruang Peta';
    return l.nama;
  }
  function susunPesan() {
    const h = hitung(), w = waktuAktif(), u = ukuranAktif(), rows = daftarPesan();
    const baris = ['Halo Ruang Peta, saya ingin memesan peta.', ''];
    baris.push(`Nama: ${P.nama.trim() || '-'}`);
    if (P.instansi.trim()) baris.push(`Instansi/keperluan: ${P.instansi.trim()}`);
    baris.push(`Wilayah: ${P.wilayah.trim() || '-'}`, '', 'Jenis peta:');
    if (rows.length) baris.push(...rows.map(({ x, q }, i) => `${i + 1}. ${x.nama}${q > 1 ? ' × ' + q : ''} (${rupiah((+x.harga || 0) * q)})`));
    if (P.bantu) baris.push(rows.length ? '(saya juga minta saran jenis peta lain yang cocok)' : 'Saya belum yakin, mohon dibantu memilihkan jenis peta.');
    if (!rows.length && !P.bantu) baris.push('(belum dipilih)');
    baris.push('', `Layout: ${teksLayoutPesan()}`);
    baris.push(`Dibutuhkan: ${P.fleksibel ? 'tidak buru-buru' : (P.tanggal ? tglIndo(P.tanggal) : '-')}${w ? ` (paket ${w.nama}, ${w.ket})` : ''}`);
    baris.push(`Ukuran: ${u ? u.nama : '-'}`);
    const f = formatAktif();
    baris.push(`Format hasil: ${f.length ? f.map((x) => x.nama).join(', ') : '-'}`);
    baris.push('', h.total ? `Estimasi total: ${rupiah(h.total)}` : 'Estimasi total: menunggu konsultasi', '(estimasi dari website, mohon konfirmasi harga final)');
    if (P.catatan.trim()) baris.push('', `Catatan: ${P.catatan.trim()}`);
    baris.push('', 'Terima kasih.');
    return baris.join('\n');
  }
  function renderRingkas() {
    const h = hitung(), l = layoutAktif(), w = waktuAktif(), rows = daftarPesan(), n = h.n;
    const baris = (nama, nilai, ket) => `<div class="sum-row"><span>${esc(nama)}${ket ? `<small>${esc(ket)}</small>` : ''}</span><b>${esc(nilai)}</b></div>`;
    const kosong = (t) => `<div class="sum-row kosong"><span>${esc(t)}</span></div>`;
    const bagian = (judul, ke, isi) => `<div class="sum-sec"><div class="sum-kep"><span>${judul}</span><button type="button" class="link" data-ke="${ke}" aria-label="Ubah ${NAMA_LANGKAH[ke - 1].toLowerCase()}">Ubah</button></div>${isi}</div>`;
    const harga = (v) => (+v ? rupiah(v) : 'Termasuk');
    const kali = (v) => (n > 1 && +v ? `${rupiah(v)} × ${n} peta` : '');
    const html = [];
    let isiPeta = rows.map(({ x, q }) => baris(x.nama + (q > 1 ? ' × ' + q : ''), rupiah((+x.harga || 0) * q), q > 1 ? `${rupiah(x.harga)} per peta` : '')).join('');
    if (P.bantu) isiPeta += baris('Minta dibantu memilih', 'Konsultasi');
    html.push(bagian(`Peta${rows.length ? ` (${n})` : ''}`, 1, isiPeta || kosong('Belum dipilih')));
    html.push(bagian('Layout', 2, l ? baris(l.nama, harga((+l.harga || 0) * Math.max(n, 1)), kali(l.harga)) : kosong('Belum dipilih')));
    html.push(bagian('Waktu', 3, (P.fleksibel || P.tanggal)
      ? baris(P.fleksibel ? 'Tidak buru-buru' : tglPendek(P.tanggal), w ? (+w.persen ? `+${w.persen}%` : 'Tanpa tambahan') : '-', w ? `Paket ${w.nama} · ${w.ket}` : 'Pilih paket waktu')
      : kosong('Belum ditentukan')));
    const u = ukuranAktif(), f = formatAktif(), isiDetail = [];
    if (u) isiDetail.push(baris(`Ukuran ${u.nama}`, harga((+u.tambah || 0) * Math.max(n, 1)), kali(u.tambah)));
    const gratis = f.filter((x) => !+x.harga);
    if (gratis.length) isiDetail.push(baris(gratis.map((x) => x.nama).join(', '), 'Termasuk'));
    f.filter((x) => +x.harga).forEach((x) => isiDetail.push(baris(x.nama, rupiah(+x.harga * (x.per === 'peta' ? Math.max(n, 1) : 1)), x.per === 'peta' && n > 1 ? `${rupiah(x.harga)} × ${n} peta` : '')));
    html.push(bagian('Ukuran & format', 4, isiDetail.join('') || kosong('Belum dipilih')));
    $('#sumIsi').innerHTML = html.join('');
    const totalTeks = h.total ? rupiah(h.total) : (P.bantu ? 'Konsultasi' : 'Rp 0');
    $('#sumN').textContent = n ? `${n} peta${w && +w.persen ? ` · termasuk paket ${w.nama} +${w.persen}%` : ''}` : (P.bantu ? 'harga setelah konsultasi' : 'belum ada peta');
    $('#sumTotal').textContent = totalTeks;
    $('#coTotal').textContent = totalTeks;
    $('#sumCatatan').textContent = K.catatanHarga || '';
    $('#obCount').textContent = n;
    $('#obTotal').textContent = rupiah(h.total);
    const pesan = susunPesan();
    $('#waPreview').textContent = pesan;
    $('#kirimWA').href = waLink(pesan);
    $('#bukaLagiWA').href = waLink(pesan);
    $$('#coDots li').forEach((li, i) => li.classList.toggle('selesai', (i + 1 < P.langkah || P.langkah === 5) && valid(i + 1)));
    renderStatus();
    barPesanan();
  }
  function renderRincian() {
    const h = hitung();
    $('#rincian').innerHTML = `<div class="rc-rows">${h.baris.length ? h.baris.map((b) => `<div class="rc"><span>${esc(b.label)}</span><b>${rupiah(b.nilai)}</b></div>`).join('') : '<div class="rc"><span>Harga dihitung setelah konsultasi</span><b>-</b></div>'}
      <div class="rc total"><span>Estimasi total</span><b>${h.total ? rupiah(h.total) : 'Konsultasi'}</b></div></div>
      <p class="muted small">${esc(K.catatanHarga || '')}</p>`;
  }
  $('#sumIsi').addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) { rincianMobil(false); keLangkah(+b.dataset.ke, true); } });
  function rincianMobil(buka) {
    $('#coSum').classList.toggle('buka', buka);
    $('#coTotalBtn').setAttribute('aria-expanded', buka);
  }
  $('#coTotalBtn').addEventListener('click', () => rincianMobil(!$('#coSum').classList.contains('buka')));
  function renderPesanan() {
    renderCart();
    renderPickKat();
    renderPicker();
    renderLayMode();
    renderLayPick();
    renderWaktu();
    renderDetail();
    renderRingkas();
    if (P.langkah === 4) renderRincian();
  }
  function renderStatus() {
    const h = hitung(), ada = h.n > 0 || P.bantu;
    $('#pesanStatus').innerHTML = h.n ? `Pesanan Anda: <b>${h.n} peta</b> · estimasi <b>${rupiah(h.total)}</b>. Lanjutkan kapan saja, isian tersimpan.`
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
    Object.assign(P, { item: {}, layout: null, modeLay: null, rancang: null, waktu: null, tanggal: '', fleksibel: false, bantu: false, wilayah: '', catatan: '', langkah: 1 });
    simpanP();
    renderKatalog();
    renderLayout();
    renderPesanan();
    keLangkah(1, true);
    toast('Pesanan baru dimulai');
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
    const sembunyi = !daftarPesan().length || !co.hidden || (r.top < innerHeight && r.bottom > 0);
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
    gabung, bawaan, renderSemua, terapkanTampilan, toast, cyrb53, rupiah, esc, ikon, gbr, salin, PRESET, BAWAAN_TAMPILAN,
    terbit: window.RP_KONFIG || null, asliTeks: asli, store,
  };

  renderSemua();
  document.dispatchEvent(new CustomEvent('rp:siap'));
})();
