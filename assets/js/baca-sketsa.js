/* Ruang Peta: membaca susunan layout dari sketsa (gambar tangan atau foto kertas), seluruhnya di perangkat pemakai.
   Cara kerja: garis ditebalkan sedikit supaya celah kecil tertutup, lalu tiap daerah yang terkurung garis menjadi satu kotak.
   Kotak terbesar dianggap peta; kotak lain dinilai dari letak dan bentuknya (panel, foto, judul). Tulisan di dalam kotak tidak dibaca. */
(function (akar) {
  'use strict';

  /* foto -> tinta: piksel yang jauh lebih gelap dari rata-rata sekitarnya, jadi bayangan dan cahaya tidak merata tidak mengganggu */
  function tintaDariFoto(abu, w, h) {
    const I = new Float64Array((w + 1) * (h + 1)), r = Math.max(8, Math.round(w / 16)), tinta = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += abu[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const rata = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      const v = abu[y * w + x];
      if (v < rata * 0.86 && rata - v > 14) tinta[y * w + x] = 1;
    }
    return tinta;
  }

  function tebalkan(a, w, h, r) {
    const b = new Uint8Array(w * h), c = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x]) for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) b[y * w + k] = 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) c[k * w + x] = 1;
    return c;
  }

  /* daerah yang terkurung garis, dengan kotak pembatas dan luasnya; daerah yang menyentuh tepi gambar berarti di luar sketsa */
  function daerah(a, w, h) {
    const lihat = new Uint8Array(w * h), antre = new Int32Array(w * h), hasil = [];
    for (let m = 0; m < w * h; m++) {
      if (a[m] || lihat[m]) continue;
      let i = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, tepi = false;
      antre[n++] = m; lihat[m] = 1;
      while (i < n) {
        const p = antre[i++], x = p % w, y = (p - x) / w;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) tepi = true;
        if (x > 0 && !a[p - 1] && !lihat[p - 1]) { lihat[p - 1] = 1; antre[n++] = p - 1; }
        if (x < w - 1 && !a[p + 1] && !lihat[p + 1]) { lihat[p + 1] = 1; antre[n++] = p + 1; }
        if (y > 0 && !a[p - w] && !lihat[p - w]) { lihat[p - w] = 1; antre[n++] = p - w; }
        if (y < h - 1 && !a[p + w] && !lihat[p + w]) { lihat[p + w] = 1; antre[n++] = p + w; }
      }
      if (!tepi) hasil.push({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, luas: n });
    }
    return hasil;
  }

  const tengah = (k) => [k.x + k.w / 2, k.y + k.h / 2];
  const dalam = (k, b) => { const [x, y] = tengah(k); return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; };

  /* k berada di dalam b dengan seluruh luasnya, bukan hanya titik tengahnya */
  const termuat = (k, b) => Math.max(0, Math.min(k.x + k.w, b.x + b.w) - Math.max(k.x, b.x)) * Math.max(0, Math.min(k.y + k.h, b.y + b.h) - Math.max(k.y, b.y)) >= k.w * k.h * 0.9;

  /* tinta: 1 = garis. kertasPenuh: bidang gambar = kertas (gambar tangan); untuk foto, kertas dicari dari bingkainya */
  function baca(tinta, w, h, { kertasPenuh = false, r = 3 } = {}) {
    if (kertasPenuh) {   // tepi bidang gambar ikut menjadi garis, jadi kertas cukup dibagi dengan garis lurus
      tinta = Uint8Array.from(tinta);
      for (let x = 0; x < w; x++) { tinta[w + x] = 1; tinta[(h - 2) * w + x] = 1; }
      for (let y = 0; y < h; y++) { tinta[y * w + 1] = 1; tinta[y * w + w - 2] = 1; }
    }
    const semua = daerah(tebalkan(tinta, w, h, r), w, h)
      .map((k) => ({ x: k.x - r, y: k.y - r, w: k.w + 2 * r, h: k.h + 2 * r, isi: k.luas / (k.w * k.h), tipis: Math.min(k.w, k.h) < Math.min(w, h) * 0.045 }))
      .filter((k) => !k.tipis && k.w > w * 0.025 && k.h > h * 0.025 && k.w * k.h > w * h * 0.0012)
      .sort((a, b) => b.w * b.h - a.w * a.h);
    if (!semua.length) return null;

    /* kertas: bingkai yang memuat semua kotak lain. Bisa bertumpuk (tepi kertas lalu bingkai gambar), jadi dicari yang paling dalam */
    let kertas = kertasPenuh ? { x: 0, y: 0, w, h } : null, kotak = semua.slice();
    while (kotak.length > 1) {
      const [b, ...lain] = kotak, luar = lain.filter((k) => !termuat(k, b)).length;
      const berikut = lain[0].w * lain[0].h / (b.w * b.h);
      const penuh = kertasPenuh ? b.w > w * 0.9 && b.h > h * 0.9 : b.w * b.h > w * h * 0.12;
      if (luar > lain.length * 0.05 && b.isi < 0.3) { kotak = lain; continue; }   // sisa ruang di antara kotak, bukan kertas maupun peta
      if (luar > lain.length * 0.05 || !penuh || berikut < 0.16) break;   // kotak berikutnya terlalu kecil: b adalah petanya
      kertas = b; kotak = lain;
    }
    if (!kertas) {
      const x0 = Math.min(...kotak.map((k) => k.x)), y0 = Math.min(...kotak.map((k) => k.y));
      kertas = { x: x0, y: y0, w: Math.max(...kotak.map((k) => k.x + k.w)) - x0, h: Math.max(...kotak.map((k) => k.y + k.h)) - y0 };
    }
    kotak = kotak.map((k) => ({ x: (k.x - kertas.x) / kertas.w, y: (k.y - kertas.y) / kertas.h, w: k.w / kertas.w, h: k.h / kertas.h, isi: k.isi }))
      .filter((k) => k.w > 0.03 && k.h > 0.03 && k.w * k.h > 0.0025 && k.isi > 0.45);
    if (!kotak.length || kotak[0].w * kotak[0].h < 0.12) return null;

    const peta = kotak[0], cfg = { orientasi: kertas.w >= kertas.h ? 'lanskap' : 'potret', judulAtas: false, foto: 'tanpa' };
    peta.jenis = 'peta';
    const [px, py] = tengah(peta);
    const sisi = (k) => { const [x, y] = tengah(k), dx = (x - px) / (peta.w / 2), dy = (y - py) / (peta.h / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'kanan' : 'kiri') : (dy > 0 ? 'bawah' : 'atas'); };
    const luar = kotak.slice(1).filter((k) => !dalam(k, peta));

    const judul = luar.find((k) => k.w >= 0.5 && k.h <= 0.22 && k.y + k.h / 2 < peta.y + 0.03);
    if (judul) { judul.jenis = 'judul'; cfg.judulAtas = true; }

    /* panel: kotak tinggi di samping atau lebar di bawah; bisa juga tumpukan kotak yang bersama-sama membentuk lajur */
    let panel = luar.filter((k) => !k.jenis && ((['kanan', 'kiri'].includes(sisi(k)) && k.h >= 0.42 && k.w >= 0.09) || (sisi(k) === 'bawah' && k.w >= 0.42 && k.h >= 0.09)))
      .sort((a, b) => b.w * b.h - a.w * a.h)[0];
    let bagian = [];
    if (panel) {
      panel.jenis = 'panel';
      cfg.panel = sisi(panel);
      /* kotak yang hampir selebar panel memecahnya menjadi beberapa potong: satukan semua potongan di lajur yang sama */
      const datar = cfg.panel === 'bawah', a = datar ? 'y' : 'x', b = datar ? 'h' : 'w', c = datar ? 'x' : 'y', d = datar ? 'w' : 'h';
      const lajur = luar.filter((k) => k === panel || (!k.jenis && sisi(k) === cfg.panel && k[a] > panel[a] - 0.04 && k[a] + k[b] < panel[a] + panel[b] + 0.04));
      const awal = Math.min(...lajur.map((k) => k[c])), akhir = Math.max(...lajur.map((k) => k[c] + k[d]));
      bagian = lajur.filter((k) => k !== panel);
      panel[c] = awal; panel[d] = akhir - awal;
      bagian = bagian.concat(kotak.filter((k) => !k.jenis && !bagian.includes(k) && dalam(k, panel)));
    }
    else {
      for (const s of ['kanan', 'kiri', 'bawah']) {
        const g = luar.filter((k) => !k.jenis && sisi(k) === s);
        if (g.length < 2) continue;
        const x0 = Math.min(...g.map((k) => k.x)), x1 = Math.max(...g.map((k) => k.x + k.w)), y0 = Math.min(...g.map((k) => k.y)), y1 = Math.max(...g.map((k) => k.y + k.h));
        const besar = g.reduce((a, k) => a + k.w * k.h, 0) / g.length >= 0.028;
        if (besar && (s === 'bawah' ? x1 - x0 >= 0.5 : y1 - y0 >= 0.5 && x1 - x0 >= 0.14)) { panel = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; cfg.panel = s; bagian = g; break; }
      }
    }
    bagian.forEach((k) => { k.jenis = 'isi'; });
    if (bagian.length) {
      const persegi = (k) => { const a = (k.w * kertas.w) / (k.h * kertas.h); return a > 0.66 && a < 1.5; };
      cfg.qr = bagian.some((k) => persegi(k) && k.w < panel.w * 0.55);
      cfg.inset = bagian.some((k) => k.w >= panel.w * 0.55 && !(k.y < panel.y + 0.02 && k.h < panel.h * 0.2));
    }

    /* foto: kotak kecil di tepi peta */
    const foto = kotak.filter((k) => !k.jenis && k.w * k.h <= 0.075 && k.w >= 0.045 && k.h >= 0.045 && k.isi > 0.7 && k.w * kertas.w < k.h * kertas.h * 3.2 && k.h * kertas.h < k.w * kertas.w * 3.2);
    if (foto.length >= 2) {
      foto.forEach((k) => { k.jenis = 'foto'; });
      let sampingSaja = 0, atasSaja = 0;
      foto.forEach((k) => {
        const [x, y] = tengah(k), dx = Math.min((x - peta.x) / peta.w, 1 - (x - peta.x) / peta.w), dy = Math.min((y - peta.y) / peta.h, 1 - (y - peta.y) / peta.h);
        if (dx < 0.24 && dy >= 0.24) sampingSaja++; else if (dy < 0.24 && dx >= 0.24) atasSaja++;
      });
      cfg.foto = sampingSaja && atasSaja ? 'keliling' : atasSaja ? 'atas-bawah' : 'kiri-kanan';
    }
    kotak.forEach((k) => { if (!k.jenis) k.jenis = 'lain'; });

    const nFoto = kotak.filter((k) => k.jenis === 'foto').length, SISI = { kanan: 'kanan', kiri: 'kiri', bawah: 'bawah' };
    const teks = [`kertas ${cfg.orientasi}`, '1 kotak peta', cfg.panel ? `panel di ${SISI[cfg.panel]}` : 'tanpa panel', nFoto ? `${nFoto} foto ${{ 'kiri-kanan': 'di kiri-kanan', 'atas-bawah': 'di atas-bawah', keliling: 'mengelilingi peta' }[cfg.foto]}` : 'tanpa foto', cfg.judulAtas ? 'judul di atas' : ''].filter(Boolean).join(', ');
    /* letak kotak dikembalikan ke ukuran gambar supaya bisa ditandai di atas sketsa */
    const tanda = kotak.concat(panel && !panel.jenis ? [{ ...panel, jenis: 'panel' }] : []).map((k) => ({ jenis: k.jenis, x: (kertas.x + k.x * kertas.w) / w, y: (kertas.y + k.y * kertas.h) / h, w: k.w * kertas.w / w, h: k.h * kertas.h / h }));
    return { cfg, teks, tanda };
  }

  const api = { baca, tintaDariFoto };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.RP_SKETSA = api;
})(typeof window !== 'undefined' ? window : globalThis);
