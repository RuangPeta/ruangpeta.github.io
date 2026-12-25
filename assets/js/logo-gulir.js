/* Logo besar di bagian pembuka naik ke header saat halaman digulir.
   Di posisi teratas header kosong; .brand mengambil alih tepat di atas logo besar, lalu terbang ke tempatnya di header. */
(() => {
  'use strict';
  const akar = document.documentElement, besar = document.querySelector('.hero-logo logo-ruang-peta'), merek = document.querySelector('header .brand');
  if (!besar || !merek || !customElements.get('logo-ruang-peta')) { akar.classList.remove('logo-gulir'); return; }
  const tanda = merek.querySelector('.brand-mark'), teks = merek.querySelector('.brand-txt'), nama = teks.querySelector('b'), kecil = teks.querySelector('small');
  const cl = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, halus = (x) => x * x * (3 - 2 * x);
  const kurangi = matchMedia('(prefers-reduced-motion: reduce)');
  let u = null, minta = 0, lama = -1;
  /* ---- animasi di header: gambar yang sama dengan logo besar, tulisan di samping simbol dengan huruf dan letak asli header ---- */
  let kepala = null;
  function susunMendatar() {
    const wadah = kepala.getBoundingClientRect(), t = tanda.getBoundingClientRect(), k = Math.min(t.width / 112, t.height / 136) / 1.4;   // piksel per satuan bidang logo
    const kx = t.left + (t.width - 112 * 1.4 * k) / 2, ky = t.top + (t.height - 136 * 1.4 * k) / 2, X = (x) => 171.6 + (x - kx) / k, Y = (y) => 95 + (y - ky) / k;
    const uk = document.createElement('canvas').getContext('2d');
    const urai = (el) => {
      const g = getComputedStyle(el), simpul = el.firstChild, isi = simpul.data, besarH = g.textTransform === 'uppercase', r = document.createRange(), px = parseFloat(g.fontSize), o = [];
      if (g.display === 'none') return o;
      uk.font = `${g.fontWeight} ${px}px ${g.fontFamily}`; const naik = uk.measureText('H').fontBoundingBoxAscent, font = `${g.fontWeight} ${px / k}px ${g.fontFamily}`;
      for (let i = 0; i < isi.length; i++) {
        if (isi[i] === ' ') continue; r.setStart(simpul, i); r.setEnd(simpul, i + 1); const b = r.getBoundingClientRect(), c = besarH ? isi[i].toUpperCase() : isi[i], l = uk.measureText(c).width;
        o.push({ c, font, x0: X(b.left), x1: X(b.left + l), cx: X(b.left + l / 2), y: Y(b.top + naik) });
      }
      return o;
    };
    const L = urai(nama), G = urai(kecil), pn = parseFloat(getComputedStyle(nama).fontSize) / k, pk = parseFloat(getComputedStyle(kecil).fontSize) / k;
    const warna = { tinta: getComputedStyle(tanda.querySelector('.bm-ink')).fill, abu: getComputedStyle(tanda.querySelector('.bm-gray')).fill };
    return { lebar: wadah.width, k, hasil: { nama: L, tag: G, f: pn / 50, ty: G.length ? G[0].y - pk * .36 : L[0].y - 4, fokus: [X(wadah.left + wadah.width / 2), Y(wadah.top + wadah.height / 2)], warna } };
  }
  function pasang() {
    if (kepala || !customElements.get('logo-ruang-peta')) return;
    const m = merek.getBoundingClientRect(), t = tanda.getBoundingClientRect(), h = merek.closest('header').getBoundingClientRect(), kiri = Math.min(24, t.left);
    kepala = document.createElement('logo-ruang-peta'); kepala.className = 'brand-gerak'; kepala.setAttribute('jeda', '30'); kepala.setAttribute('tunda', '3'); kepala.setAttribute('aria-hidden', 'true');
    kepala.style.cssText = `left:${t.left - kiri - m.left}px;top:${h.top - m.top}px;width:${teks.getBoundingClientRect().right - t.left + kiri + 14}px;height:${h.height}px`;
    let simpan = null, kunci = '';
    kepala.susun = (w, hh) => { const q = [w, hh, akar.dataset.mode, getComputedStyle(tanda.querySelector('.bm-ink')).fill].join(); if (q !== kunci) { simpan = susunMendatar(); kunci = q; } return { ...simpan.hasil, skala: simpan.k * w / simpan.lebar }; };
    merek.append(kepala); merek.classList.add('bergerak');
  }
  function lepas() { if (kepala) { kepala.remove(); kepala = null; merek.classList.remove('bergerak'); } }

  /* ukuran tujuan (header) dan asal (letak simbol dan tulisan di dalam gambar logo besar, bidang 440 x 400) */
  function ukur() {
    lepas();
    for (const e of [tanda, teks]) { e.style.translate = ''; e.style.scale = ''; }
    merek.classList.remove('sandar');
    const t = tanda.getBoundingClientRect(), x = teks.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(nama);
    const n = r.getBoundingClientRect(), g = besar.getBoundingClientRect(), gy = g.top + scrollY, W = g.width, H = g.height;
    u = {
      t: { cx: t.left + t.width / 2, cy: t.top + t.height / 2 }, tb: { cx: g.left + W * .5, cy: gy + H * .3505, s: H * .476 / Math.min(t.height, t.width * 136 / 112) },
      x: { l: x.left, y: x.top }, xb: { l: g.left + W * .124, y: gy + H * .672, s: W * .751 / n.width },
    };
    u.jarak = Math.max(110, (u.tb.cy - u.t.cy) * .95);
    lama = -1; gerak();
  }
  function gerak() {
    minta = 0; if (!u) return;
    const y = Math.max(0, scrollY); let p = cl(y / u.jarak);
    if (kurangi.matches || akar.dataset.motion === 'off') p = p > .6 ? 1 : 0;      // tanpa terbang, cukup berganti
    if (p === lama && (p === 0 || p === 1)) return; lama = p;
    /* simbol mengecil dan tulisan bergeser ke samping lebih dulu, baru naik: keduanya tidak saling menimpa */
    const e = halus(cl((p - .08) / .47)), ey = halus(cl((p - .3) / .7)), pas = p === 1;
    merek.style.visibility = p > 0 ? 'visible' : 'hidden'; merek.style.opacity = cl(p / .1);
    besar.style.opacity = 1 - cl((p - .05) / .1); besar.style.visibility = p > .15 ? 'hidden' : '';
    merek.classList.toggle('sandar', pas);
    if (pas) { for (const m of [tanda, teks]) { m.style.translate = ''; m.style.scale = ''; } kecil.style.opacity = ''; pasang(); return; }
    lepas();
    tanda.style.scale = mix(u.tb.s, 1, e); tanda.style.translate = `${mix(u.tb.cx - u.t.cx, 0, e)}px ${mix(u.tb.cy - y - u.t.cy, 0, halus(cl((p - .08) / .92)))}px`;
    kecil.style.opacity = cl((p - .15) / .3);
    teks.style.scale = mix(u.xb.s, 1, e); teks.style.translate = `${mix(u.xb.l - u.x.l, 0, e)}px ${mix(u.xb.y - y - u.x.y, 0, ey)}px`;
  }
  const jadwal = () => { if (!minta) minta = requestAnimationFrame(gerak); };
  addEventListener('scroll', jadwal, { passive: true }); addEventListener('resize', ukur); addEventListener('load', ukur);
  kurangi.addEventListener('change', ukur); new MutationObserver(ukur).observe(akar, { attributes: true, attributeFilter: ['data-motion', 'data-font', 'style'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ukur);
  ukur();
})();
