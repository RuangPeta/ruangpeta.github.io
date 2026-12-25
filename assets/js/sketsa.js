/* Ruang Peta: menggambar atau memindai sketsa layout di langkah "Layout & waktu".
   Semua diproses di perangkat pemakai (baca-sketsa.js); gambar tidak diunggah ke mana pun. Hasil bacaan mengisi perancang layout. */
(() => {
  'use strict';
  const APP = window.RP_APP, BACA = window.RP_SKETSA, wadah = document.getElementById('sketsa');
  if (!APP || !BACA || !wadah) return;
  const { ikon, toast, store } = APP, KUNCI = 'rp-sketsa', LEBAR = 520;
  const NAMA = { peta: 'Peta', panel: 'Panel', foto: 'Foto', judul: 'Judul', isi: '', lain: '' };
  wadah.innerHTML = `<div class="seg sk-cara" role="group" aria-label="Cara membuat layout">
      <button type="button" data-cara="gambar">Gambar sendiri</button><button type="button" data-cara="scan">Scan sketsa</button><button type="button" data-cara="atur">Atur dengan tombol</button></div>
    <div class="sk-ruang" hidden>
      <p class="muted small" data-petunjuk></p>
      <div class="sk-alat">
        <div class="seg" data-untuk="gambar" role="group" aria-label="Arah kertas"><button type="button" data-arah="lanskap">Lanskap</button><button type="button" data-arah="potret">Potret</button></div>
        <label class="btn btn-primary sm" data-untuk="scan">${ikon('satellite')}<span>Ambil atau pilih foto</span><input type="file" accept="image/*" class="sk-file"></label>
        <button type="button" class="btn btn-ghost sm" data-untuk="gambar" data-aksi="urung">${ikon('refresh')}Urungkan</button>
        <button type="button" class="btn btn-ghost sm" data-aksi="hapus">${ikon('trash')}Hapus</button>
      </div>
      <div class="sk-bidang"><canvas aria-label="Bidang gambar layout"></canvas><div class="sk-tanda" aria-hidden="true"></div><p class="sk-kosong"></p></div>
      <p class="hint" data-hasil aria-live="polite" hidden></p>
      <button type="button" class="btn btn-ghost sm" data-aksi="simpan" hidden>${ikon('file')}Simpan gambar sketsa</button>
    </div>`;
  const q = (s) => wadah.querySelector(s), ruang = q('.sk-ruang'), bidang = q('.sk-bidang'), kanvas = q('canvas'), g = kanvas.getContext('2d'), hasil = q('[data-hasil]');
  const PETUNJUK = {
    gambar: 'Gambar kotak dengan pulpen, jari, atau mouse: satu kotak besar untuk peta, lalu kotak untuk panel, foto, dan judul. Letaknya dibaca otomatis.',
    scan: 'Gambar layout di kertas polos dengan pulpen gelap, lalu foto dari atas dengan cahaya cukup. Fotonya dibaca di perangkat Anda dan tidak diunggah.',
  };
  const KOSONG = { gambar: 'Mulai menggambar di sini', scan: 'Belum ada foto sketsa' };
  let cara = APP.caraSketsa || 'atur', arah = 'lanskap', goresan = [], foto = null, kini = null, adaPena = false, tunda = 0, tanda = [];

  /* goresan tersimpan sebagai bilangan 0 sampai 1000 supaya gambar tidak hilang saat halaman dimuat ulang */
  const lama = store.get(KUNCI, null);
  if (lama && Array.isArray(lama.g)) {
    arah = lama.a === 'potret' ? 'potret' : 'lanskap';
    goresan = lama.g.filter(Array.isArray).slice(0, 200).map((s) => { const d = []; for (let i = 0; i + 1 < s.length; i += 2) if (Number.isFinite(s[i]) && Number.isFinite(s[i + 1])) d.push([s[i] / 1000, s[i + 1] / 1000, 0.5]); return d; }).filter((d) => d.length > 1);
  }
  const simpan = () => {
    const jumlah = goresan.reduce((a, s) => a + s.length, 0), langkah = Math.max(1, Math.ceil(jumlah / 6000));
    store.set(KUNCI, { a: arah, g: goresan.map((s) => s.filter((_, i) => i % langkah === 0 || i === s.length - 1).flatMap(([x, y]) => [Math.round(x * 1000), Math.round(y * 1000)])) });
  };
  const adaGambar = () => (cara === 'gambar' ? goresan.length > 0 : cara === 'scan' && !!foto);
  const rasio = () => (cara === 'scan' && foto ? foto.width / foto.height : arah === 'potret' ? 1 / 1.414 : 1.414);

  function lukis(k, w, h, tebal, tutup) {
    k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = '#14181A';
    goresan.concat(kini ? [kini] : []).forEach((s) => {
      for (let i = 1; i < s.length; i++) { k.lineWidth = tebal * (0.7 + 0.6 * s[i][2]); k.beginPath(); k.moveTo(s[i - 1][0] * w, s[i - 1][1] * h); k.lineTo(s[i][0] * w, s[i][1] * h); k.stroke(); }
      /* kotak yang ujungnya belum bertemu ditutup, hanya untuk pembacaan */
      if (tutup && s.length > 8) {
        const [a, b] = [s[0], s[s.length - 1]], celah = Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);
        let panjang = 0;
        for (let i = 1; i < s.length; i++) panjang += Math.hypot((s[i][0] - s[i - 1][0]) * w, (s[i][1] - s[i - 1][1]) * h);
        if (celah < panjang * 0.18) { k.lineWidth = tebal; k.beginPath(); k.moveTo(a[0] * w, a[1] * h); k.lineTo(b[0] * w, b[1] * h); k.stroke(); }
      }
    });
  }
  function gambarUlang() {
    bidang.style.aspectRatio = rasio();
    bidang.classList.toggle('tegak', rasio() < 1);
    const r = bidang.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width) return;
    kanvas.width = Math.round(r.width * d); kanvas.height = Math.round(r.height * d);
    g.fillStyle = '#fff'; g.fillRect(0, 0, kanvas.width, kanvas.height);
    if (cara === 'scan' && foto) g.drawImage(foto, 0, 0, kanvas.width, kanvas.height);
    if (cara === 'gambar') lukis(g, kanvas.width, kanvas.height, 2.6 * d);
    q('.sk-kosong').textContent = adaGambar() || kini ? '' : KOSONG[cara] || '';
    q('.sk-tanda').innerHTML = kini ? '' : tanda.map((t) => `<i class="t-${t.jenis}" style="left:${(t.x * 100).toFixed(2)}%;top:${(t.y * 100).toFixed(2)}%;width:${(t.w * 100).toFixed(2)}%;height:${(t.h * 100).toFixed(2)}%">${NAMA[t.jenis] ? `<b>${NAMA[t.jenis]}</b>` : ''}</i>`).join('');
  }
  function bacaSketsa() {
    tanda = [];
    let h = null;
    if (adaGambar()) {
      const c = document.createElement('canvas'), a = rasio();
      c.width = a >= 1 ? LEBAR : Math.round(LEBAR * a * 1.2); c.height = Math.round(c.width / a);
      const k = c.getContext('2d', { willReadFrequently: true });
      k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height);
      if (cara === 'scan') k.drawImage(foto, 0, 0, c.width, c.height); else lukis(k, c.width, c.height, 2.4, true);
      const px = k.getImageData(0, 0, c.width, c.height).data, abu = new Float32Array(c.width * c.height);
      for (let i = 0; i < abu.length; i++) abu[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
      h = cara === 'scan' ? BACA.baca(BACA.tintaDariFoto(abu, c.width, c.height), c.width, c.height, { r: 3 })
        : BACA.baca(Uint8Array.from(abu, (v) => (v < 160 ? 1 : 0)), c.width, c.height, { kertasPenuh: true, r: 4 });
    }
    hasil.hidden = !adaGambar();
    hasil.classList.toggle('warn', !h);
    q('[data-aksi="simpan"]').hidden = !adaGambar();
    if (h) {
      tanda = h.tanda;
      hasil.textContent = `Terbaca: ${h.teks}.${h.cfg.panel ? '' : ' Panel informasi belum tergambar, jadi pilih letaknya di bawah.'} Kalau ada yang kurang pas, betulkan dengan tombol di bawah.`;
      APP.pasangSketsa(h.cfg, { cara, teks: h.teks });
    } else {
      hasil.textContent = cara === 'scan' ? 'Susunannya belum terbaca. Pastikan garisnya gelap dan tiap kotak tertutup, lalu foto dari atas tanpa bayangan. Anda tetap bisa mengirim fotonya.' : 'Belum terbaca. Gambar satu kotak besar yang tertutup untuk peta.';
      if (adaGambar()) APP.pasangSketsa({}, { cara, teks: 'belum jelas susunannya' }); else APP.lepasSketsa();
    }
    gambarUlang();
  }
  function pakaiCara(c) {
    cara = c;
    wadah.querySelectorAll('[data-cara]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cara === c));
    wadah.querySelectorAll('[data-arah]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.arah === arah));
    ruang.hidden = c === 'atur';
    if (c === 'atur') { APP.lepasSketsa(); return; }
    wadah.querySelectorAll('[data-untuk]').forEach((e) => { e.hidden = e.dataset.untuk !== c; });
    q('[data-petunjuk]').textContent = PETUNJUK[c];
    bacaSketsa();
  }

  /* menggambar: pulpen diutamakan, sentuhan telapak tangan diabaikan begitu pulpen dipakai */
  const titik = (e) => { const r = kanvas.getBoundingClientRect(), j = (v) => Math.max(0, Math.min(1, v)); return [j((e.clientX - r.left) / r.width), j((e.clientY - r.top) / r.height), e.pressure || 0.5]; };
  kanvas.addEventListener('pointerdown', (e) => {
    if (cara !== 'gambar' || kini || e.button > 0) return;
    if (e.pointerType === 'pen') adaPena = true; else if (adaPena && e.pointerType === 'touch') return;
    e.preventDefault();
    clearTimeout(tunda);
    try { kanvas.setPointerCapture(e.pointerId); } catch (x) { /* penunjuk sudah dilepas */ }
    kini = [titik(e)]; kini.id = e.pointerId;
    gambarUlang();
  });
  kanvas.addEventListener('pointermove', (e) => {
    if (!kini || e.pointerId !== kini.id) return;
    const d = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (d.length ? d : [e]).forEach((x) => { const t = titik(x), a = kini[kini.length - 1]; if (Math.hypot(t[0] - a[0], t[1] - a[1]) > 0.003) kini.push(t); });
    gambarUlang();
  });
  const selesai = (e) => {
    if (!kini || e.pointerId !== kini.id) return;
    if (kini.length > 2 && goresan.length < 200) goresan.push(kini);
    kini = null;
    simpan();
    gambarUlang();
    tunda = setTimeout(bacaSketsa, 350);
  };
  kanvas.addEventListener('pointerup', selesai);
  kanvas.addEventListener('pointercancel', selesai);

  /* scan: foto diperkecil dulu supaya ringan, arah foto mengikuti kamera */
  q('.sk-file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type) || f.size > 25e6) { toast('Pilih foto JPG atau PNG, paling besar 25 MB'); return; }
    try {
      const b = await createImageBitmap(f), s = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s));
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      b.close();
      foto = c;
      bacaSketsa();
    } catch (x) { toast('Foto tidak bisa dibuka. Coba simpan sebagai JPG atau PNG.'); }
  });

  function berkas() {
    const c = document.createElement('canvas'), a = rasio();
    c.width = a >= 1 ? 1600 : Math.round(1600 * a); c.height = a >= 1 ? Math.round(1600 / a) : 1600;
    const k = c.getContext('2d');
    k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height);
    if (cara === 'scan') k.drawImage(foto, 0, 0, c.width, c.height); else lukis(k, c.width, c.height, 5);
    return new Promise((ok) => { c.toBlob((b) => ok(new File([b], 'sketsa-layout-ruang-peta.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9); });
  }
  async function unduh() {
    const f = await berkas(), a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Gambar sketsa disimpan');
  }
  const bersih = () => { goresan = []; foto = null; tanda = []; store.del(KUNCI); };

  wadah.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cara) pakaiCara(b.dataset.cara);
    else if (b.dataset.arah) { arah = b.dataset.arah; simpan(); pakaiCara('gambar'); }
    else if (b.dataset.aksi === 'urung') { goresan.pop(); simpan(); bacaSketsa(); }
    else if (b.dataset.aksi === 'hapus') { if (cara === 'gambar') { goresan = []; simpan(); } else foto = null; bacaSketsa(); }
    else if (b.dataset.aksi === 'simpan') unduh();
  });
  new ResizeObserver(() => { if (!kini) gambarUlang(); }).observe(ruang);

  /* setelah pesanan dikirim: ingatkan mengirim gambarnya, karena tautan WhatsApp hanya bisa memuat teks */
  const kirim = document.getElementById('skKirim');
  document.addEventListener('rp:langkah', (e) => {
    const perlu = e.detail === 5 && !!APP.caraSketsa && adaGambar();
    kirim.hidden = !perlu;
    if (!perlu) return;
    kirim.innerHTML = `<p><b>Kirim juga gambar sketsanya.</b> Simpan gambarnya, lalu lampirkan di chat WhatsApp yang sama.</p><button type="button" class="btn btn-ghost">${ikon('file')}Simpan gambar sketsa</button>`;
    kirim.querySelector('button').addEventListener('click', unduh);
  });
  document.addEventListener('rp:baru', () => { bersih(); pakaiCara('atur'); });
  pakaiCara(cara === 'scan' ? 'gambar' : cara);
})();
