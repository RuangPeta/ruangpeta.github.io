/* Ruang Peta — Mode Pemilik
   Dibuka lewat alamat …/index.html#kelola atau Ctrl+Alt+K, lalu PIN.
   Semua perubahan tersimpan sebagai draf di browser pemilik; untuk semua pengunjung, simpan ke
   assets/js/konfigurasi.js lalu unggah ulang website. */
(() => {
  'use strict';
  const APP = window.RP_APP;
  if (!APP) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { esc, ikon, gbr, salin, toast, store } = APP;
  const K = () => APP.K;
  const SESI = 'rp-pemilik', DRAF = 'rp-draf';
  const IKON = ['layers', 'alert', 'mountain', 'ruler', 'grid', 'satellite', 'route', 'waves', 'monitor', 'brush', 'pencil', 'pin', 'compass', 'database', 'file', 'sparkle'];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const sesi = {
    get() { try { return sessionStorage.getItem(SESI) === '1'; } catch (e) { return false; } },
    set(v) { try { if (v) sessionStorage.setItem(SESI, '1'); else sessionStorage.removeItem(SESI); } catch (e) { /* abaikan */ } },
  };
  const jsonTerbit = () => JSON.stringify(APP.gabung(APP.terbit));
  const adaPerubahan = () => JSON.stringify(K()) !== jsonTerbit();
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  let aktif = false, tabAktif = 'peta', tRender = 0;

  /* ------------------------------------------------------------------ simpan draf & status */
  function ubah(jenis) {
    if (!store.set(DRAF, K())) toast('Draf terlalu besar untuk browser. Segera simpan ke file website.');
    clearTimeout(tRender);
    if (jenis === 'tampilan') APP.terapkanTampilan();
    else tRender = setTimeout(() => APP.renderSemua(), jenis === 'segera' ? 0 : 250);
    status();
  }
  function status() {
    const beda = adaPerubahan();
    $$('[data-kl-status]').forEach((s) => {
      s.textContent = beda ? 'Ada perubahan yang belum disimpan ke website' : 'Sama dengan versi website';
      s.classList.toggle('draf', beda);
    });
  }
  const bersihHash = () => { if (location.hash === '#kelola') history.replaceState(null, '', location.pathname + location.search); };

  /* ------------------------------------------------------------------ masuk / keluar */
  function mintaPin() {
    if ($('.kl-modal')) return;
    const m = el('div', 'kl-modal', `<form class="kl-pin" role="dialog" aria-modal="true" aria-labelledby="klPinJ">
      <h2 id="klPinJ">Masuk mode pemilik</h2>
      <p class="muted small">Untuk mengubah isi, harga, dan tampilan website.</p>
      <label class="fld"><span>PIN pemilik</span><input type="password" id="klPin" autocomplete="off" required></label>
      <p class="err" id="klPinErr" hidden>PIN salah.</p>
      <div class="kl-btns"><button type="button" class="btn btn-ghost" data-batal>Batal</button><button class="btn btn-primary">Masuk</button></div></form>`);
    document.body.appendChild(m);
    const kembali = document.activeElement;
    $('#klPin', m).focus();
    const tutup = () => { m.remove(); bersihHash(); if (kembali && kembali.focus) kembali.focus(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-batal]')) tutup(); });
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutup(); });
    $('form', m).addEventListener('submit', (e) => {
      e.preventDefault();
      const h = APP.cyrb53('rp:' + $('#klPin', m).value);
      const draf = store.get(DRAF, null);
      if (h === K().pinHash || (draf && h === draf.pinHash)) { m.remove(); sesi.set(true); aktifkan(); }
      else { $('#klPinErr', m).hidden = false; $('#klPin', m).select(); }
    });
  }
  function aktifkan() {
    if (aktif) { bukaPanel(); return; }
    aktif = true;
    const draf = store.get(DRAF, null);
    if (draf) {
      if (JSON.stringify(APP.gabung(draf)) === jsonTerbit()) store.del(DRAF);
      else APP.setK(draf);
    }
    document.body.classList.add('pemilik');
    buatBar();
    bukaPanel();
    bersihHash();
    status();
  }
  function keluar() {
    aktif = false;
    sesi.set(false);
    setEditTeks(false);
    ['#klBar', '#klPanel'].forEach((s) => { const e = $(s); if (e) e.remove(); });
    document.body.classList.remove('pemilik');
    APP.setK(APP.terbit);
    toast('Keluar dari mode pemilik. Draf tetap tersimpan di browser ini.');
  }
  function buatBar() {
    const b = el('div', 'kl-bar', `<b>${ikon('sliders')}Mode pemilik</b><span class="kl-status" data-kl-status></span>
      <button type="button" data-kl="buka">${ikon('sliders')}Editor</button>
      <label class="tg kl-tgbar"><input type="checkbox" id="klTeksBar"><span></span>Edit teks</label>
      <button type="button" data-kl="keluar">Keluar</button>`);
    b.id = 'klBar';
    document.body.appendChild(b);
    b.addEventListener('click', (e) => {
      const t = e.target.closest('[data-kl]');
      if (t) { if (t.dataset.kl === 'buka') bukaPanel(); else keluar(); }
    });
    $('#klTeksBar').addEventListener('change', (e) => setEditTeks(e.target.checked));
  }

  /* ------------------------------------------------------------------ panel editor */
  const TABS = [['peta', 'Peta'], ['harga', 'Harga'], ['pesanan', 'Opsi Pesanan'], ['layout', 'Layout'], ['porto', 'Portofolio'],
    ['teks', 'Teks & Kontak'], ['tampilan', 'Tampilan'], ['simpan', 'Simpan']];
  function bukaPanel() {
    let p = $('#klPanel');
    if (!p) {
      p = el('aside', 'kl-panel', `<div class="kl-head"><h2>Kelola website</h2>
          <button type="button" class="icon-btn" data-tutup aria-label="Tutup editor">${ikon('x')}</button></div>
        <nav class="kl-tabs" role="tablist" aria-label="Bagian editor">${TABS.map(([id, n]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="false">${n}</button>`).join('')}</nav>
        <div class="kl-body" id="klBody"></div>
        <div class="kl-foot"><span class="kl-status" data-kl-status></span>
          <button type="button" class="btn btn-primary sm" data-tab-ke="simpan">${ikon('file')}Simpan ke website</button></div>`);
      p.id = 'klPanel';
      p.setAttribute('aria-label', 'Editor website');
      document.body.appendChild(p);
      p.addEventListener('click', (e) => {
        if (e.target.closest('[data-tutup]')) { p.hidden = true; return; }
        const t = e.target.closest('[data-tab], [data-tab-ke]');
        if (t) { tabAktif = t.dataset.tab || t.dataset.tabKe; renderTab(); }
      });
      p.addEventListener('keydown', (e) => { if (e.key === 'Escape') p.hidden = true; });
    }
    p.hidden = false;
    renderTab();
  }
  function renderTab() {
    $$('#klPanel [data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tabAktif));
    const body = $('#klBody');
    body.innerHTML = '';
    body.scrollTop = 0;
    if (K().pinHash === APP.PIN_BAWAAN) body.appendChild(el('p', 'hint warn', 'PIN masih PIN bawaan, yang bisa ditebak dari kode situs. Ganti di tab Simpan, lalu simpan ke website.'));
    ({ peta: tabPeta, harga: tabHarga, pesanan: tabPesanan, layout: tabLayout, porto: tabPorto, teks: tabTeks, tampilan: tabTampilan, simpan: tabSimpan })[tabAktif](body);
    status();
  }

  /* ------------------------------------------------------------------ editor daftar umum */
  function bacaGambar(file, maks) {
    return new Promise((ok, gagal) => {
      const r = new FileReader();
      r.onerror = gagal;
      r.onload = () => {
        const im = new Image();
        im.onerror = gagal;
        im.onload = () => {
          const s = Math.min(1, maks / Math.max(im.width, im.height));
          const c = document.createElement('canvas');
          c.width = Math.round(im.width * s);
          c.height = Math.round(im.height * s);
          const g = c.getContext('2d');
          g.fillStyle = '#fff';
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(im, 0, 0, c.width, c.height);
          ok({ url: c.toDataURL('image/jpeg', 0.82), w: c.width, h: c.height });
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function medan(f, x) {
    const v = x[f.k];
    const gaya = f.lebar ? ` style="flex:${f.lebar}"` : '';
    let inp;
    switch (f.t) {
      case 'uang': inp = `<span class="kl-rp"><i>Rp</i><input type="number" min="0" step="5000" inputmode="numeric" data-k="${f.k}" data-t="angka" value="${+v || 0}"></span>`; break;
      case 'angka': inp = `<input type="number" min="0" step="1" data-k="${f.k}" data-t="angka" value="${+v || 0}">`; break;
      case 'persen': inp = `<span class="kl-rp kanan"><input type="number" min="0" max="500" step="5" data-k="${f.k}" data-t="angka" value="${+v || 0}"><i>%</i></span>`; break;
      case 'tampil': return `<label class="tg kl-tg" title="Tampilkan di website"><input type="checkbox" data-k="${f.k}" data-t="cek"${v !== false ? ' checked' : ''}><span></span><small>${v !== false ? 'Tampil' : 'Sembunyi'}</small></label>`;
      case 'pilih': inp = `<select data-k="${f.k}" data-t="teks">${(typeof f.opsi === 'function' ? f.opsi() : f.opsi).map(([a, b]) => `<option value="${esc(a)}"${String(v) === String(a) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`; break;
      case 'area': inp = `<textarea rows="3" data-k="${f.k}" data-t="teks">${esc(v || '')}</textarea>`; break;
      case 'centang': return `<div class="kl-f full"><small>${esc(f.label)}</small><div class="checks">${f.opsi.map((n, i) => `<label><input type="checkbox" data-k="${f.k}" data-t="centang" value="${i}"${(v || []).map(Number).includes(i) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}</div></div>`;
      case 'warna': inp = `<input type="color" data-k="${f.k}" data-t="teks" value="${esc(v || '#2E8C82')}">`; break;
      case 'tag': inp = `<input type="text" data-k="${f.k}" data-t="tag" value="${esc((v || []).join(', '))}" placeholder="pisahkan dengan koma">`; break;
      case 'gambar':
        return `<div class="kl-f full"><small>${esc(f.label)}</small><div class="kl-img">${v ? `<img src="${esc(gbr(v, true))}" alt="">` : '<span class="kl-noimg">Belum ada gambar</span>'}
          <label class="btn btn-ghost sm">${ikon('plus')}${v ? 'Ganti' : 'Unggah'} gambar<input type="file" accept="image/*" data-k="${f.k}" data-t="gambar" hidden></label>
          ${v ? `<button type="button" class="btn btn-ghost sm" data-a="hapus-gambar" data-k="${f.k}">Hapus gambar</button>` : ''}</div></div>`;
      default: inp = `<input type="text" data-k="${f.k}" data-t="teks" value="${esc(v == null ? '' : v)}">`;
    }
    return `<label class="kl-f${f.penuh ? ' full' : ''}"${gaya}><small>${esc(f.label)}</small>${inp}</label>`;
  }
  function daftar(wadah, cfg) {
    const sec = el('section', 'kl-sec', `${cfg.judul ? `<h3>${esc(cfg.judul)}</h3>` : ''}${cfg.ket ? `<p>${esc(cfg.ket)}</p>` : ''}
      <div class="kl-list"></div><button type="button" class="kl-add">${ikon('plus')}${esc(cfg.labelTambah || 'Tambah')}</button>`);
    wadah.appendChild(sec);
    const list = $('.kl-list', sec), terbuka = new Set();
    const indeks = () => cfg.ambil().map((_, i) => i).filter((i) => !cfg.saring || cfg.saring(cfg.ambil()[i]));
    function baris(x, i) {
      const buka = terbuka.has(i);
      return `<div class="kl-row${x.tampil === false ? ' sembunyi' : ''}" data-i="${i}">
        <div class="kl-main">
          <div class="kl-move"><button type="button" data-a="naik" aria-label="Pindah ke atas">▲</button><button type="button" data-a="turun" aria-label="Pindah ke bawah">▼</button></div>
          ${cfg.kolom.map((f) => medan(f, x)).join('')}
          <div class="kl-aksi">${cfg.detail ? `<button type="button" class="kl-ib" data-a="detail" aria-expanded="${buka}">${buka ? 'Tutup' : 'Detail'}</button>` : ''}
          <button type="button" class="kl-ib kl-del" data-a="hapus" aria-label="Hapus">${ikon('trash')}</button></div>
        </div>
        ${cfg.detail && buka ? `<div class="kl-detail">${cfg.detail.map((f) => medan(f, x)).join('')}</div>` : ''}</div>`;
    }
    function gambarUlang() {
      const arr = cfg.ambil(), idx = indeks();
      list.innerHTML = idx.length ? idx.map((i) => baris(arr[i], i)).join('') : `<p class="muted small">${esc(cfg.kosong || 'Belum ada isi.')}</p>`;
    }
    async function unggah(file, x, k) {
      try {
        const g = await bacaGambar(file, 1200);
        x[k] = g.url;
        if (cfg.ukurGambar) { x.w = g.w; x.h = g.h; }
        gambarUlang();
        ubah();
        toast('Gambar ditambahkan');
      } catch (e) { toast('Gambar tidak bisa dibaca'); }
    }
    function tulis(t, change) {
      const row = t.closest('[data-i]');
      if (!row || !t.dataset.k) return;
      const x = cfg.ambil()[+row.dataset.i], k = t.dataset.k, jenis = t.dataset.t;
      if (!x) return;
      if (jenis === 'gambar') { if (change && t.files[0]) unggah(t.files[0], x, k); return; }
      if (jenis === 'cek') {
        if (!change) return;
        x[k] = t.checked;
        row.classList.toggle('sembunyi', !t.checked);
        const s = t.parentElement.querySelector('small');
        if (s) s.textContent = t.checked ? 'Tampil' : 'Sembunyi';
      } else if (jenis === 'centang') {
        if (!change) return;
        x[k] = $$(`[data-k="${k}"]:checked`, row).map((c) => +c.value);
      } else if (jenis === 'angka') x[k] = Math.max(0, +t.value || 0);
      else if (jenis === 'tag') x[k] = t.value.split(',').map((s) => s.trim()).filter(Boolean);
      else x[k] = t.value;
      ubah();
    }
    list.addEventListener('input', (e) => tulis(e.target, false));
    list.addEventListener('change', (e) => tulis(e.target, true));
    sec.addEventListener('click', (e) => {
      const arr = cfg.ambil();
      if (e.target.closest('.kl-add')) {
        arr.push(cfg.baru());
        const i = arr.length - 1;
        if (cfg.detail) terbuka.add(i);
        gambarUlang();
        ubah();
        const r = list.querySelector(`[data-i="${i}"]`);
        if (r) { r.scrollIntoView({ block: 'nearest' }); const inp = r.querySelector('input[data-t="teks"]'); if (inp) { inp.focus(); inp.select(); } }
        return;
      }
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const row = b.closest('[data-i]'), i = +row.dataset.i, a = b.dataset.a;
      if (a === 'detail') { if (terbuka.has(i)) terbuka.delete(i); else terbuka.add(i); gambarUlang(); return; }
      if (a === 'naik' || a === 'turun') {
        const idx = indeks(), pos = idx.indexOf(i), j = idx[pos + (a === 'naik' ? -1 : 1)];
        if (j === undefined) return;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        const oi = terbuka.has(i), oj = terbuka.has(j);
        terbuka.delete(i); terbuka.delete(j);
        if (oi) terbuka.add(j);
        if (oj) terbuka.add(i);
        gambarUlang();
        ubah();
        const f = list.querySelector(`[data-i="${j}"] [data-a="${a}"]`);
        if (f) f.focus();
        return;
      }
      if (a === 'hapus') {
        if (!b.dataset.yakin) {
          b.dataset.yakin = '1';
          b.textContent = 'Hapus?';
          b.classList.add('yakin');
          setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.innerHTML = ikon('trash'); b.classList.remove('yakin'); } }, 2800);
          return;
        }
        arr.splice(i, 1);
        const geser = [...terbuka].filter((j) => j !== i).map((j) => (j > i ? j - 1 : j));
        terbuka.clear();
        geser.forEach((j) => terbuka.add(j));
        gambarUlang();
        ubah();
        toast('Dihapus dari draf (bisa dibatalkan dengan “Buang draf”)');
        return;
      }
      if (a === 'hapus-gambar') { arr[i][b.dataset.k] = null; gambarUlang(); ubah(); }
    });
    gambarUlang();
    return { gambarUlang };
  }

  /* ------------------------------------------------------------------ tab: peta */
  let filterPeta = 'semua', cariPeta = '';
  const cocokPeta = (x) => (filterPeta === 'semua' || x.kat === filterPeta) && (!cariPeta || String(x.nama).toLowerCase().includes(cariPeta));
  function tabPeta(body) {
    const atas = el('section', 'kl-sec', `<h3>Jenis peta</h3>
      <p>Ubah, sembunyikan, hapus, atau tambah jenis peta. Kisaran harganya mengikuti “Jenis untuk harga” dan pengaturan di tab Harga.</p>
      <div class="kl-tools">
        <select id="klFK" aria-label="Kelompok"><option value="semua">Semua kelompok</option>${K().kategori.map((k) => `<option value="${esc(k.id)}">${esc(k.nama)}</option>`).join('')}</select>
        <input type="search" id="klCari" placeholder="Cari jenis peta…" aria-label="Cari jenis peta" value="${esc(cariPeta)}">
      </div>`);
    body.appendChild(atas);
    $('#klFK').value = K().kategori.some((k) => k.id === filterPeta) ? filterPeta : 'semua';
    const d = daftar(body, {
      ambil: () => K().katalog, saring: cocokPeta,
      kolom: [{ k: 'nama', label: 'Nama peta', lebar: '2 1 150px' }, { k: 'jenis', label: 'Jenis untuk harga', t: 'pilih', opsi: APP.ATURAN.jenis.map((n, i) => [i, n]), lebar: '0 0 170px' }, { k: 'tampil', t: 'tampil' }],
      detail: [
        { k: 'pilihIsi', label: 'Isi tambahan yang ditawarkan', t: 'centang', opsi: APP.pilihanTanya('info') }, { k: 'pilihGambar', label: 'Bagian yang bisa digambar dari foto satelit (kosong = tidak perlu data)', t: 'centang', opsi: APP.pilihanTanya('digit') },
        { k: 'rinci', label: 'Tanyakan tingkat detail', t: 'pilih', opsi: [['true', 'Ya'], ['false', 'Tidak']] }, { k: 'tambah', label: 'Tambahan tetap per peta', t: 'uang' },
        { k: 'kat', label: 'Kelompok', t: 'pilih', opsi: () => K().kategori.map((k) => [k.id, k.nama]) },
        { k: 'kesulitan', label: 'Tingkat kesulitan', t: 'pilih', opsi: [['Mudah', 'Mudah'], ['Sedang', 'Sedang'], ['Sulit', 'Sulit']] },
        { k: 'fungsi', label: 'Kegunaan / deskripsi', t: 'area', penuh: true },
        { k: 'skala', label: 'Skala umum' }, { k: 'software', label: 'Software' },
        { k: 'data', label: 'Data & sumber', penuh: true }, { k: 'isi', label: 'Isi peta', penuh: true },
        { k: 'contoh', label: 'Gambar contoh', t: 'gambar' }],
      baru: () => ({ id: 'peta-' + uid(), kat: filterPeta !== 'semua' ? filterPeta : (K().kategori[0] || {}).id, nama: 'Jenis peta baru', fungsi: '', skala: '', data: '', isi: '', software: 'QGIS', kesulitan: 'Sedang', jenis: 1, pilihIsi: [0, 1, 2], pilihGambar: [], rinci: true, tambah: 0, contoh: null, tampil: true }),
      labelTambah: 'Tambah jenis peta', kosong: 'Tidak ada jenis peta pada filter ini.',
    });
    $('#klFK').addEventListener('change', (e) => { filterPeta = e.target.value; d.gambarUlang(); });
    $('#klCari').addEventListener('input', (e) => { cariPeta = e.target.value.trim().toLowerCase(); d.gambarUlang(); });
  }

  /* ------------------------------------------------------------------ tab: harga (AHP) */
  const FAKTOR = [['Kerumitan', 'banyaknya isi dan kerincian'], ['Jenis peta', 'lokasi biasa sampai pemodelan'], ['Digitasi', 'yang digambar dari citra satelit'], ['Luas wilayah', 'desa sampai kabupaten'],
    ['Ketersediaan data', 'siap pakai atau harus dicari'], ['Tenggat', 'makin mepet makin tinggi'], ['Jenis pemesan', 'mahasiswa, umum, atau instansi']];
  const SKALA = { 2: 'sedikit lebih penting', 3: 'agak lebih penting', 4: 'cukup lebih penting', 5: 'lebih penting', 6: 'jauh lebih penting', 7: 'sangat lebih penting', 8: 'hampir mutlak lebih penting', 9: 'mutlak lebih penting' };
  function tabHarga(body) {
    const nama = (i) => FAKTOR[i][0];
    const pilihan = (i, j, v) => [9, 8, 7, 6, 5, 4, 3, 2, 1, -2, -3, -4, -5, -6, -7, -8, -9].map((n) => `<option value="${n}"${n === v ? ' selected' : ''}>${n === 1 ? 'Sama penting' : `${nama(n > 0 ? i : j)} ${SKALA[Math.abs(n)]} (${Math.abs(n)})`}</option>`).join('');
    const s = el('section', 'kl-sec', `<h3>Batas harga satu peta</h3><p>Harga setiap peta dihitung di antara harga terendah dan tertinggi menurut jawaban pelanggan. Peta di kelompok Khusus Program KKN mulai dari harganya sendiri, dan harganya baru tampil setelah formulir lengkap.</p>
      <div class="kl-tools">${[['min', 'Harga terendah'], ['minKkn', 'Harga terendah peta program KKN'], ['max', 'Harga tertinggi']].map(([k, n]) => `<label class="kl-f"><small>${n}</small><span class="kl-rp"><i>Rp</i><input type="number" min="0" step="5000" inputmode="numeric" data-ahp="${k}" value="${+(K().ahp[k] ?? APP.bawaan().ahp[k])}"></span></label>`).join('')}</div>
      <p class="err" id="klBatas" hidden>Harga tertinggi harus lebih besar dari harga terendah, dan harga peta program KKN tidak boleh di bawah harga terendah.</p>
      <h3>Bobot tiap faktor</h3><p>Makin besar bobotnya, makin besar pengaruhnya ke harga.</p><div id="klBobot"></div>
      <h3>Mana yang lebih penting?</h3><p>Bandingkan dua faktor: mana yang lebih membuat pekerjaan berat atau mahal?</p>
      ${K().ahp.m.map((r, i) => `<details class="kl-det"><summary>${nama(i)}: ${FAKTOR[i][1]}</summary><div class="kl-tools">${r.map((v, k) => { const j = i + 1 + k; return `<label class="kl-f full"><small>${nama(i)} atau ${nama(j).toLowerCase()}?</small><select data-i="${i}" data-k="${k}">${pilihan(i, j, v >= 1 ? Math.round(v) : -Math.round(1 / v))}</select></label>`; }).join('')}</div></details>`).join('')}
      <button type="button" class="btn btn-ghost sm" id="klAhpAwal">${ikon('refresh')}Kembalikan nilai awal</button>`);
    body.appendChild(s);
    const gambarBobot = () => {
      const { w, cr, beda } = APP.bobotAhp(K().ahp.m), urut = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
      $('#klBobot').innerHTML = `<div class="kl-bobot">${urut.map(([v, i]) => `<span>${nama(i)}</span><i style="--p:${(v / urut[0][0]) * 100}%"></i><b>${(v * 100).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</b>`).join('')}</div>
        <p class="hint${cr > 0.1 ? ' warn' : ''}">${cr > 0.1 ? `Jawaban Anda saling bertentangan (CR ${cr.toLocaleString('id-ID', { maximumFractionDigits: 3 })}, paling tinggi 0,1). Periksa lagi <b>${nama(beda[1])}</b> dan <b>${nama(beda[2]).toLowerCase()}</b>.` : `Perbandingannya konsisten (CR ${cr.toLocaleString('id-ID', { maximumFractionDigits: 3 })}, batasnya 0,1).`}</p>`;
    };
    gambarBobot();
    s.addEventListener('input', (e) => {
      const d = e.target.dataset;
      if (d.ahp) {
        const a = +$('[data-ahp="min"]', s).value, b = +$('[data-ahp="max"]', s).value, kkn = +$('[data-ahp="minKkn"]', s).value, salah = !(a >= 0 && b > a && kkn >= a);
        $('#klBatas').hidden = !salah;
        if (salah) return;
        K().ahp.min = a; K().ahp.max = b; K().ahp.minKkn = kkn;
      } else if (d.k !== undefined) {
        const v = +e.target.value;
        K().ahp.m[d.i][d.k] = v > 0 ? v : -1 / v;
        gambarBobot();
      } else return;
      ubah();
    });
    $('#klAhpAwal').addEventListener('click', () => { K().ahp = APP.bawaan().ahp; ubah(); renderTab(); toast('Pengaturan harga dikembalikan'); });
  }

  /* ------------------------------------------------------------------ tab: opsi pesanan */
  function tabPesanan(body) {
    daftar(body, {
      judul: 'Ukuran kertas', ket: 'Pilihan di langkah 4 pemesanan. Tambahan dihitung per peta.', ambil: () => K().ukuran,
      kolom: [{ k: 'nama', label: 'Ukuran', lebar: '2 1 140px' }, { k: 'tambah', label: 'Tambahan per peta', t: 'uang', lebar: '0 0 150px' }],
      baru: () => ({ id: 'u-' + uid(), nama: 'Ukuran baru', tambah: 0 }), labelTambah: 'Tambah ukuran',
    });
    daftar(body, {
      judul: 'Format hasil', ket: 'Pilihan di langkah 4. “Per peta” dikali jumlah peta (mis. cetak); “per pesanan” dihitung sekali.', ambil: () => K().format,
      kolom: [{ k: 'nama', label: 'Format', lebar: '2 1 150px' }, { k: 'harga', label: 'Biaya', t: 'uang', lebar: '0 0 140px' },
        { k: 'per', label: 'Dihitung', t: 'pilih', opsi: [['pesanan', 'per pesanan'], ['peta', 'per peta']], lebar: '0 0 130px' }],
      baru: () => ({ id: 'f-' + uid(), nama: 'Format baru', harga: 0, per: 'pesanan' }), labelTambah: 'Tambah format',
    });
    const s = el('section', 'kl-sec', `<h3>Lainnya</h3>
      <label class="kl-f full"><small>Catatan harga (tampil di ringkasan pesanan)</small><textarea rows="3" id="klCatHarga">${esc(K().catatanHarga || '')}</textarea></label>`);
    body.appendChild(s);
    $('#klCatHarga').addEventListener('input', (e) => { K().catatanHarga = e.target.value; ubah(); });
  }

  /* ------------------------------------------------------------------ tab: layout & portofolio */
  function tabLayout(body) {
    const s = el('section', 'kl-sec', `<h3>Harga layout per peta</h3><p>Contoh layout khusus mahasiswa program KKN; layout sendiri berlaku untuk semua pemesan. Layout yang diserahkan ke Ruang Peta tanpa tambahan.</p>
      <div class="kl-tools">${[['polos', 'Contoh, tanpa QR'], ['qr', 'Contoh, dengan QR'], ['sendiri', 'Rancangan sendiri']].map(([k, n]) => `<label class="kl-f"><small>${n}</small><span class="kl-rp"><i>Rp</i><input type="number" min="0" step="5000" inputmode="numeric" data-hl="${k}" value="${+K().hargaLayout[k] || 0}"></span></label>`).join('')}</div>`);
    body.appendChild(s);
    s.addEventListener('input', (e) => { if (e.target.dataset.hl) { K().hargaLayout[e.target.dataset.hl] = Math.max(0, +e.target.value || 0); ubah(); } });
    daftar(body, {
      judul: 'Pilihan layout', ket: 'Tampil di bagian Pilihan Layout dan langkah 3 pemesanan program KKN.', ambil: () => K().layouts,
      kolom: [{ k: 'nama', label: 'Nama layout', lebar: '2 1 150px' }, { k: 'tampil', t: 'tampil' }],
      detail: [{ k: 'desk', label: 'Deskripsi', t: 'area', penuh: true }, { k: 'orientasi', label: 'Orientasi' }, { k: 'tag', label: 'Label (pisahkan koma)', t: 'tag' }, { k: 'img', label: 'Gambar layout', t: 'gambar' }],
      baru: () => ({ id: 'lay-' + uid(), nama: 'Layout baru', desk: '', orientasi: 'Lanskap', tag: [], img: null, tampil: true }),
      labelTambah: 'Tambah layout',
    });
  }
  function tabPorto(body) {
    daftar(body, {
      judul: 'Portofolio', ket: 'Karya di galeri Portofolio. Karya tanpa gambar tidak ditampilkan.', ambil: () => K().portofolio,
      kolom: [{ k: 'judul', label: 'Judul', lebar: '2 1 150px' }, { k: 'grup', label: 'Kelompok', t: 'pilih', opsi: [['tematik', 'Tematik'], ['nontematik', 'Non-tematik'], ['layout', 'Layout']], lebar: '0 0 124px' }, { k: 'tampil', t: 'tampil' }],
      detail: [{ k: 'img', label: 'Gambar karya', t: 'gambar' }], ukurGambar: true,
      baru: () => ({ img: null, judul: 'Karya baru', grup: 'tematik', w: 4, h: 3, tampil: true }),
      labelTambah: 'Tambah karya',
    });
  }

  /* ------------------------------------------------------------------ tab: teks & kontak */
  function tabTeks(body) {
    const s = el('section', 'kl-sec', `<h3>Kontak WhatsApp</h3><p>Nomor tujuan pesanan, ditulis dengan kode negara (mis. 6287787894139).</p>
      <div class="kl-tools">
        <label class="kl-f" style="flex:1 1 180px"><small>Nomor WA (kode negara)</small><input type="text" id="klWa" inputmode="numeric" value="${esc(K().wa)}"></label>
        <label class="kl-f" style="flex:1 1 160px"><small>Nomor yang ditampilkan</small><input type="text" id="klWaT" value="${esc(K().waTampil)}"></label></div>`);
    body.appendChild(s);
    $('#klWa').addEventListener('input', (e) => { K().wa = e.target.value.replace(/\D/g, ''); ubah(); });
    $('#klWaT').addEventListener('input', (e) => { K().waTampil = e.target.value; ubah(); });

    const asli = APP.asliTeks;
    const t = el('section', 'kl-sec', `<h3>Teks halaman</h3><p>Nyalakan “Edit teks” lalu klik judul atau paragraf bergaris putus-putus di halaman, atau ubah dari daftar di bawah.</p>
      <div class="kl-tools"><label class="tg"><input type="checkbox" id="klTeksTab"${document.body.classList.contains('mode-edit') ? ' checked' : ''}><span></span>Edit teks langsung di halaman</label>
        <button type="button" class="btn btn-ghost sm" id="klResetTeks">${ikon('refresh')}Kembalikan teks asli</button></div>
      <details class="kl-det"><summary>Semua teks halaman (${Object.keys(asli).length})</summary><div class="kl-teks" id="klTeksList">${Object.keys(asli).map((k) =>
        `<label class="kl-f full"><small>${esc(asli[k].slice(0, 60))}${asli[k].length > 60 ? '…' : ''}</small><textarea rows="2" data-teks="${esc(k)}">${esc((K().teks || {})[k] || asli[k])}</textarea></label>`).join('')}</div></details>`);
    body.appendChild(t);
    $('#klTeksList').addEventListener('input', (e) => {
      const k = e.target.dataset.teks;
      if (!k) return;
      K().teks = K().teks || {};
      const v = e.target.value;
      if (!v.trim() || v === asli[k]) delete K().teks[k]; else K().teks[k] = v;
      ubah();
    });
    $('#klTeksTab').addEventListener('change', (e) => setEditTeks(e.target.checked));
    $('#klResetTeks').addEventListener('click', () => { K().teks = {}; ubah('segera'); renderTab(); toast('Teks dikembalikan ke aslinya'); });

    daftar(body, {
      judul: 'Kelompok layanan', ket: 'Kartu di bagian Layanan dan filter Menu Peta. Menyembunyikan kelompok ikut menyembunyikan peta di dalamnya.', ambil: () => K().kategori,
      kolom: [{ k: 'nama', label: 'Nama kelompok', lebar: '2 1 180px' }, { k: 'tampil', t: 'tampil' }],
      detail: [{ k: 'ringkas', label: 'Ringkasan', t: 'area', penuh: true }, { k: 'warna', label: 'Warna', t: 'warna' }, { k: 'ikon', label: 'Ikon', t: 'pilih', opsi: IKON.map((i) => [i, i]) }],
      baru: () => ({ id: 'kat-' + uid(), nama: 'Kelompok baru', ringkas: '', warna: '#2E8C82', ikon: 'layers', tampil: true }),
      labelTambah: 'Tambah kelompok',
    });
    daftar(body, {
      judul: 'Pertanyaan umum (FAQ)', ambil: () => K().faq,
      kolom: [{ k: 't', label: 'Pertanyaan', lebar: '1 1 240px' }], detail: [{ k: 'j', label: 'Jawaban', t: 'area', penuh: true }],
      baru: () => ({ t: 'Pertanyaan baru', j: '' }), labelTambah: 'Tambah pertanyaan',
    });
  }

  /* ------------------------------------------------------------------ tab: tampilan */
  function tabTampilan(body) {
    const S = K().tampilan;
    const seg = (k, label, opsi) => `<div class="field"><span class="lbl">${label}</span><div class="seg" data-seg="${k}">${opsi.map(([v, n]) =>
      `<button type="button" data-v="${v}" aria-pressed="${S[k] === v}">${n}</button>`).join('')}</div></div>`;
    const s = el('section', 'kl-sec', `<h3>Tampilan website</h3><p>Berlaku untuk semua pengunjung setelah disimpan ke website.</p>
      <div class="field"><span class="lbl">Tema warna</span><div class="swatches" id="klSw">${APP.PRESET.map((p) =>
        `<button type="button" data-id="${p.id}" aria-pressed="${S.preset === p.id}"><span class="sw"><i style="background:${p.p}"></i><i style="background:${p.a}"></i></span>${p.nama}</button>`).join('')}</div></div>
      <div class="field two"><label class="color"><span class="lbl">Warna utama</span><input type="color" id="klP" value="${esc(String(S.primary).toLowerCase())}"></label>
        <label class="color"><span class="lbl">Warna aksen</span><input type="color" id="klA" value="${esc(String(S.accent).toLowerCase())}"></label></div>
      ${seg('mode', 'Mode', [['light', 'Terang'], ['dark', 'Gelap'], ['auto', 'Ikuti perangkat']])}
      ${seg('font', 'Huruf judul', [['jakarta', 'Modern'], ['fraunces', 'Klasik'], ['grotesk', 'Teknis']])}
      <div class="field"><label class="lbl" for="klScale">Ukuran teks <span id="klScaleV">${Math.round(S.scale * 100)}%</span></label>
        <input type="range" id="klScale" min="0.9" max="1.15" step="0.05" value="${S.scale}"></div>
      ${seg('radius', 'Sudut kartu', [['tajam', 'Tajam'], ['sedang', 'Sedang'], ['bulat', 'Bulat']])}
      ${seg('motion', 'Animasi', [['full', 'Penuh'], ['soft', 'Halus'], ['off', 'Mati']])}
      <label class="tg"><input type="checkbox" id="klPola"${S.pattern ? ' checked' : ''}><span></span>Pola kontur di latar</label>
      <div><button type="button" class="btn btn-ghost sm" id="klResetT">${ikon('refresh')}Kembali ke tampilan bawaan</button></div>`);
    body.appendChild(s);
    s.addEventListener('click', (e) => {
      const sw = e.target.closest('#klSw [data-id]');
      if (sw) {
        const p = APP.PRESET.find((x) => x.id === sw.dataset.id);
        Object.assign(S, { preset: p.id, primary: p.p, accent: p.a });
        ubah('tampilan');
        renderTab();
        return;
      }
      const b = e.target.closest('[data-seg] [data-v]');
      if (b) {
        S[b.closest('[data-seg]').dataset.seg] = b.dataset.v;
        $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', x === b));
        ubah('tampilan');
        return;
      }
      if (e.target.closest('#klResetT')) { K().tampilan = { ...APP.BAWAAN_TAMPILAN }; ubah('tampilan'); renderTab(); }
    });
    $('#klP').addEventListener('input', (e) => { S.primary = e.target.value; S.preset = null; ubah('tampilan'); });
    $('#klA').addEventListener('input', (e) => { S.accent = e.target.value; S.preset = null; ubah('tampilan'); });
    $('#klScale').addEventListener('input', (e) => { S.scale = +e.target.value; $('#klScaleV').textContent = Math.round(S.scale * 100) + '%'; ubah('tampilan'); });
    $('#klPola').addEventListener('change', (e) => { S.pattern = e.target.checked; ubah('tampilan'); });
  }

  /* ------------------------------------------------------------------ tab: simpan */
  const isiFile = () => `/* Konfigurasi Ruang Peta — dibuat dari Mode Pemilik, ${new Date().toLocaleString('id-ID')}.\n   Simpan sebagai assets/js/konfigurasi.js di folder website, lalu unggah ulang website. */\nwindow.RP_KONFIG = ${JSON.stringify(K(), null, 1).replace(/</g, '\\u003c')};\n`;
  function unduh() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([isiFile()], { type: 'text/javascript' }));
    a.download = 'konfigurasi.js';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('File konfigurasi.js diunduh. Pindahkan ke folder assets/js/ website. Bila tidak terunduh, pakai “Salin isi file”.');
  }
  const yakinDua = (b, aksi) => {
    if (b.dataset.yakin) { aksi(); return; }
    const asal = b.innerHTML;
    b.dataset.yakin = '1';
    b.textContent = 'Klik sekali lagi untuk yakin';
    setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.innerHTML = asal; } }, 3000);
  };
  function tabSimpan(body) {
    body.appendChild(el('section', 'kl-sec', `<h3>Simpan perubahan ke website</h3>
      <p class="kl-status besar" data-kl-status></p>
      <ol class="kl-langkah"><li>Klik <b>Simpan ke file website</b>, lalu pilih dan timpa file <code>assets/js/konfigurasi.js</code> di folder website.</li>
        <li>Muat ulang halaman untuk memeriksa hasilnya.</li>
        <li>Unggah ulang folder website ke hosting agar terlihat oleh semua pengunjung.</li></ol>
      <div class="kl-tools"><button type="button" class="btn btn-primary" id="klSimpanFile">${ikon('file')}Simpan ke file website</button>
        <button type="button" class="btn btn-ghost sm" id="klUnduh">Unduh konfigurasi.js</button>
        <button type="button" class="btn btn-ghost sm" id="klSalin">${ikon('copy')}Salin isi file</button></div>`));
    body.appendChild(el('section', 'kl-sec', `<h3>Draf &amp; cadangan</h3><p>Setiap perubahan otomatis tersimpan sebagai draf di browser ini saja.</p>
      <div class="kl-tools"><label class="btn btn-ghost sm">Muat dari file…<input type="file" id="klMuat" accept=".js,.json" hidden></label>
        <button type="button" class="btn btn-ghost sm" id="klBuang">Buang draf</button>
        <button type="button" class="btn btn-ghost sm" id="klBawaan">Kembalikan semua ke bawaan</button></div>`));
    body.appendChild(el('section', 'kl-sec', `<h3>PIN pemilik</h3><p>PIN baru berlaku untuk semua orang setelah disimpan ke website. Minimal 4 karakter.</p>
      <div class="kl-tools"><label class="kl-f" style="flex:1 1 140px"><small>PIN baru</small><input type="password" id="klPin1" autocomplete="new-password"></label>
        <label class="kl-f" style="flex:1 1 140px"><small>Ulangi PIN</small><input type="password" id="klPin2" autocomplete="new-password"></label>
        <button type="button" class="btn btn-ghost sm" id="klGantiPin">Ganti PIN</button></div>`));
    body.appendChild(el('section', 'kl-sec kl-info', `<h3>Siapa yang bisa mengedit?</h3>
      <p>Mode pemilik tidak terlihat oleh pengunjung: hanya terbuka lewat alamat <code>#kelola</code> atau tombol Ctrl+Alt+K, lalu PIN. PIN ini penghalang tampilan, bukan kunci server; siapa pun yang membuka editor hanya mengubah salinan di browsernya sendiri. Website berubah untuk semua orang hanya bila file <code>konfigurasi.js</code> di hosting diganti, dan itu hanya bisa dilakukan pemegang akses hosting.</p>`));

    $('#klSimpanFile').addEventListener('click', async () => {
      if (!window.showSaveFilePicker) { unduh(); return; }
      try {
        const h = await window.showSaveFilePicker({ suggestedName: 'konfigurasi.js', types: [{ description: 'Konfigurasi website', accept: { 'text/javascript': ['.js'] } }] });
        const w = await h.createWritable();
        await w.write(isiFile());
        await w.close();
        APP.terbit = salin(K());
        status();
        toast('Tersimpan. Muat ulang halaman untuk memeriksa, lalu unggah ulang website.');
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        unduh();
      }
    });
    $('#klUnduh').addEventListener('click', unduh);
    $('#klSalin').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(isiFile()); toast('Isi file disalin. Tempel ke assets/js/konfigurasi.js.'); }
      catch (e) { toast('Gagal menyalin di browser ini'); }
    });
    $('#klMuat').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const teks = await f.text();
        const obj = JSON.parse(teks.slice(teks.indexOf('{'), teks.lastIndexOf('}') + 1));
        APP.setK(obj);
        ubah('segera');
        renderTab();
        toast('Konfigurasi dimuat ke draf');
      } catch (err) { toast('File tidak dikenali sebagai konfigurasi Ruang Peta'); }
    });
    $('#klBuang').addEventListener('click', (e) => yakinDua(e.currentTarget, () => {
      store.del(DRAF);
      APP.setK(APP.terbit);
      renderTab();
      toast('Draf dibuang, kembali ke versi website');
    }));
    $('#klBawaan').addEventListener('click', (e) => yakinDua(e.currentTarget, () => {
      APP.setK(null);
      ubah('segera');
      renderTab();
      toast('Semua isi dikembalikan ke bawaan (masih draf)');
    }));
    $('#klGantiPin').addEventListener('click', () => {
      const a = $('#klPin1').value, b = $('#klPin2').value;
      if (a.length < 4) { toast('PIN minimal 4 karakter'); return; }
      if (a !== b) { toast('PIN tidak sama'); return; }
      K().pinHash = APP.cyrb53('rp:' + a);
      ubah();
      $('#klPin1').value = $('#klPin2').value = '';
      toast('PIN diganti di draf. Simpan ke website agar berlaku.');
    });
  }

  /* ------------------------------------------------------------------ edit teks langsung */
  function setEditTeks(on) {
    document.body.classList.toggle('mode-edit', on);
    $$('[data-edit]').forEach((t) => {
      if (on) {
        t.setAttribute('contenteditable', 'plaintext-only');
        if (t.contentEditable !== 'plaintext-only') t.setAttribute('contenteditable', 'true');
        t.spellcheck = false;
      } else t.removeAttribute('contenteditable');
    });
    ['#klTeksBar', '#klTeksTab'].forEach((s) => { const c = $(s); if (c) c.checked = on; });
    if (on) toast('Klik teks bergaris putus-putus untuk mengubahnya');
  }
  document.addEventListener('input', (e) => {
    const t = e.target.closest && e.target.closest('[data-edit]');
    if (!t || !aktif || !document.body.classList.contains('mode-edit')) return;
    K().teks = K().teks || {};
    K().teks[t.dataset.edit] = t.textContent;
    ubah();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.body.classList.contains('mode-edit') && e.target.closest && e.target.closest('[data-edit]')) { e.preventDefault(); e.target.blur(); }
  });
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('mode-edit') && e.target.closest('[data-edit]') && e.target.closest('a')) e.preventDefault();
  }, true);

  /* ------------------------------------------------------------------ pintu masuk */
  const masuk = () => (sesi.get() ? aktifkan() : mintaPin());
  if (sesi.get()) aktifkan();
  else if (location.hash === '#kelola') mintaPin();
  addEventListener('hashchange', () => { if (location.hash === '#kelola') masuk(); });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); masuk(); }
  });
})();
