/* Ruang Peta — peta hidup 3D Provinsi Sulawesi Barat (WebGL, three.js r128).
   Peta 2D (SVG) di main.js tampil lebih dulu dan menjadi cadangan bila 3D tidak bisa berjalan. */
(() => {
  'use strict';
  const G = window.RP_GEO && window.RP_GEO.hero3d;
  const stage = document.querySelector('.lm-stage');
  if (!G || !stage) return;
  const root = document.documentElement;
  const tenang = () => root.dataset.motion === 'off' || 'jeda' in root.dataset || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bisaGL = (() => {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); }
    catch (e) { return false; }
  })();
  if (!bisaGL) return;

  const sc = document.createElement('script');
  sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.integrity = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
  sc.crossOrigin = 'anonymous';
  sc.onload = () => { try { mulai(window.THREE); } catch (e) { console.warn('Peta 3D tidak bisa dimuat:', e); } };
  document.head.appendChild(sc);

  const b64 = (s, Tipe) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Tipe(u.buffer); };
  const angka = (n) => Math.round(n).toLocaleString('id-ID');
  const dms = (v, pos, neg) => {
    const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60);
    return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″ ${v < 0 ? neg : pos}`;
  };

  function mulai(T) {
    if (!T) return;
    const W = G.w, H = G.h, tinggi = b64(G.tinggi, Uint16Array), kabGrid = b64(G.kab, Uint8Array);
    const LEBAR = 2 * (G.lon1 - G.lon0), PANJANG = LEBAR * H / W, SKALA_Z = 0.00021;
    /* daratan selalu sedikit di atas puncak ombak, dasar laut di bawahnya, agar air tidak naik ke darat */
    const LANTAI = 0.022, DASAR_LAUT = -0.035, OMBAK = 0.007;
    const keX = (lon) => (lon - G.lon0) / (G.lon1 - G.lon0) * LEBAR - LEBAR / 2;
    const keY = (lat) => (lat - G.lat0) / (G.lat1 - G.lat0) * PANJANG - PANJANG / 2;
    const sel = (lon, lat) => {
      const c = Math.round((lon - G.lon0) / (G.lon1 - G.lon0) * (W - 1)), r = Math.round((G.lat1 - lat) / (G.lat1 - G.lat0) * (H - 1));
      return (c < 0 || r < 0 || c >= W || r >= H) ? -1 : r * W + c;
    };
    const elevasi = (lon, lat) => { const i = sel(lon, lat); return i < 0 ? 0 : tinggi[i]; };
    /* angka ketinggian yang dibaca pengunjung: DEMNAS di titik itu. null = di luar grid DEMNAS */
    const D = G.halus, demnas = D ? b64(D.tinggi, Uint16Array) : null;
    const tinggiDem = (lon, lat) => {
      if (!D) return null;
      const c = Math.floor((lon - D.lon0) / D.sel), r = Math.floor((D.lat1 - lat) / D.sel);
      const z = c < 0 || r < 0 || c >= D.w || r >= D.h ? D.kosong : demnas[r * D.w + c];
      return z === D.kosong ? null : z;
    };
    // berapa kali tinggi dibesarkan dibanding skala datar
    const kaliTinggi = Math.round(((G.lon1 - G.lon0) * 111320 / LEBAR) * SKALA_Z);

    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    const kanvas = renderer.domElement;
    kanvas.className = 'lm-3d';
    kanvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(kanvas);
    const lab = document.createElement('div');
    lab.className = 'lm-lab';
    lab.setAttribute('aria-hidden', 'true');
    stage.appendChild(lab);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 200);

    /* daratan */
    const geo = new T.PlaneGeometry(LEBAR, PANJANG, W - 1, H - 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, tinggi[i] > 0 ? LANTAI + tinggi[i] * SKALA_Z : DASAR_LAUT);
    geo.computeVertexNormals();
    const tex = new T.TextureLoader().load(G.tekstur, () => { siap = true; stage.classList.add('tiga-d'); });
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const darat = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 }));
    darat.rotation.x = -Math.PI / 2;
    scene.add(darat);

    /* laut luas sampai cakrawala + kabut tipis, jadi tidak ada bidang kosong */
    const kabut = new T.Color('#d9ecef');
    scene.fog = new T.Fog(kabut, 17, 44);
    renderer.setClearColor(kabut, 1);
    const lautJauh = new T.Color(G.lautJauh || '#86C7D3').convertSRGBToLinear();
    const dasarLaut = new T.Mesh(new T.PlaneGeometry(LEBAR * 14, PANJANG * 14), new T.MeshStandardMaterial({ color: lautJauh, roughness: 0.85, metalness: 0 }));
    dasarLaut.position.z = DASAR_LAUT - 0.004;
    darat.add(dasarLaut);
    const gLaut = new T.PlaneGeometry(LEBAR * 4, PANJANG * 4, 110, 110);
    const lautPos = gLaut.attributes.position;
    const laut = new T.Mesh(gLaut, new T.MeshStandardMaterial({ color: 0x4fa9c2, transparent: true, opacity: 0.36, roughness: 0.16, metalness: 0.05 }));
    laut.position.z = 0;
    darat.add(laut);

    /* cahaya: langit + matahari yang bergerak pelan */
    scene.add(new T.HemisphereLight(0xffffff, 0x8a9aa8, 0.72));
    const matahari = new T.DirectionalLight(0xfff1dc, 0.95);
    scene.add(matahari);

    /* label & penanda (HTML di atas kanvas) */
    const titik = [];
    const tambahTitik = (lon, lat, kelas, html, angkat, kab) => {
      const el = document.createElement('div');
      el.className = 'l3 ' + kelas;
      el.innerHTML = html;
      lab.appendChild(el);
      /* prioritas: makin kecil makin penting; label penting ditempatkan dulu saat menghindari tabrakan */
      const prio = /prov\b/.test(kelas) && /kota/.test(kelas) ? 0 : /kota/.test(kelas) ? 1 : /kab/.test(kelas) ? 2 : /prov/.test(kelas) ? 3 : 4;
      titik.push({ el, prio, kab, geser: null, v: new T.Vector3(keX(lon), keY(lat), LANTAI + elevasi(lon, lat) * SKALA_Z + (angkat || 0.06)) });
    };
    const aman = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    (G.wilayah || []).forEach((w) => tambahTitik(w.lon, w.lat, w.jenis === 'laut' ? 'l3-laut' : 'l3-prov', aman(w.t), w.jenis === 'laut' ? 0.02 : 0.2));
    G.label.forEach((k) => tambahTitik(k.lon, k.lat, 'l3-kab', aman(String(k.nama).toUpperCase()), 0.12, k.nama));
    G.kota.forEach((k) => tambahTitik(k.lon, k.lat, 'l3-kota' + (k.prov ? ' prov' : ''), k.prov ? `<i></i><span>${aman(k.nama)}</span>` : '<i></i>'));
    titik.sort((a, b) => a.prio - b.prio);
    /* cuaca dari cuaca.js ditulis di bawah nama kabupaten */
    const tulisCuaca = () => {
      const C = window.RP_CUACA || {};
      titik.forEach((p) => {
        const c = p.kab && C[p.kab];
        if (!c) return;
        p.el.innerHTML = `${aman(p.kab.toUpperCase())}<span class="l3-cuaca"><svg><use href="#i-${c.ikon}"/></svg>${Math.round(c.suhu)}°</span>`;
        p.w = 0;
      });
      jalan();
    };
    document.addEventListener('rp:cuaca', tulisCuaca);

    /* legenda ketinggian & petunjuk */
    const leg = document.createElement('div');
    leg.className = 'lm-leg';
    leg.innerHTML = `<b>Ketinggian</b><i style="background:linear-gradient(90deg,${G.stop.map(([z, c]) => `${c} ${(z / G.maks * 100).toFixed(1)}%`).join(',')})"></i><span>0 m</span><span>${angka(G.maks)} m</span>`;
    stage.appendChild(leg);
    const petunjuk = document.createElement('div');
    petunjuk.className = 'lm-hint';
    petunjuk.textContent = 'Seret untuk memutar';
    stage.appendChild(petunjuk);
    const skalaTeks = document.getElementById('lmScale');
    if (skalaTeks) skalaTeks.textContent = `tinggi ×${kaliTinggi}`;

    /* kamera: bergerak pelan otomatis, bisa diseret */
    let lebarK = 0, tinggiK = 0;
    const ukur = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || (r.width === lebarK && r.height === tinggiK)) return;
      lebarK = r.width; tinggiK = r.height;
      renderer.setSize(lebarK, tinggiK, false);
      camera.aspect = lebarK / tinggiK;
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(ukur).observe(stage);
    ukur();
    let uTheta = 0, uPhi = 0, seret = null, diamSejak = 0, siap = false, terlihat = true, t0 = performance.now();
    const pusat = G.pusat || { lon: (G.lon0 + G.lon1) / 2, lat: (G.lat0 + G.lat1) / 2 };
    const target = new T.Vector3(keX(pusat.lon), 0.15, -keY(pusat.lat));
    const R0 = 12, PHI0 = 0.55, TEPI = 0.5;
    const posisiKamera = (out, theta, phi, R) => out.set(target.x + R * Math.sin(phi) * Math.sin(theta), target.y + R * Math.cos(phi), target.z + R * Math.sin(phi) * Math.cos(theta));
    const _c = new T.Vector3(), _f = new T.Vector3(), _r = new T.Vector3(), _u = new T.Vector3(), _d = new T.Vector3(), ATAS = new T.Vector3(0, 1, 0);
    /* apakah keempat sudut layar jatuh di dalam data (dengan jarak aman TEPI) bila kamera di posisi ini */
    const dalamData = (theta, phi, R) => {
      posisiKamera(_c, theta, phi, R);
      _f.subVectors(target, _c).normalize();
      _r.crossVectors(_f, ATAS).normalize();
      _u.crossVectors(_r, _f);
      const th = Math.tan(camera.fov * Math.PI / 360), tw = th * camera.aspect;
      for (let sx = -1; sx <= 1; sx += 2) for (let sy = -1; sy <= 1; sy += 2) {
        _d.copy(_f).addScaledVector(_r, sx * tw).addScaledVector(_u, sy * th);
        if (_d.y > -0.02) return false;
        const k = -_c.y / _d.y, x = _c.x + _d.x * k, z = _c.z + _d.z * k;
        if (Math.abs(x) > LEBAR / 2 - TEPI || Math.abs(z) > PANJANG / 2 - TEPI) return false;
      }
      return true;
    };
    kanvas.addEventListener('pointerdown', (e) => {
      seret = { x: e.clientX, y: e.clientY, sentuh: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY };
      if (!seret.sentuh) kanvas.setPointerCapture(e.pointerId);
      petunjuk.classList.add('hilang');
      stage.classList.add('menyeret');
    });
    const lepas = () => { seret = null; diamSejak = performance.now(); stage.classList.remove('menyeret'); };
    kanvas.addEventListener('pointerup', (e) => {
      /* ketukan tanpa menyeret: tampilkan nama kabupaten di titik itu */
      if (seret && Math.hypot(e.clientX - seret.x0, e.clientY - seret.y0) < 8) {
        const r = kanvas.getBoundingClientRect();
        /* tulisan nama kabupaten bisa berada di luar wilayahnya, jadi yang diketuk dicek dari tulisannya dulu */
        const nama = titik.find((p) => { const b = p.kab && p.el.style.opacity !== '0' && p.el.getBoundingClientRect(); return b && e.clientX > b.left - 6 && e.clientX < b.right + 6 && e.clientY > b.top - 6 && e.clientY < b.bottom + 6; });
        posisiKursor = { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height, ketuk: true, kab: nama && nama.kab };
      }
      lepas();
      jalan();
    });
    kanvas.addEventListener('pointercancel', lepas);
    kanvas.addEventListener('pointerleave', () => { tip.hidden = true; });

    /* info di bawah kursor */
    const tip = document.getElementById('lmTip'), koord = document.getElementById('lmCoord');
    const ray = new T.Raycaster(), mouse = new T.Vector2();
    let posisiKursor = null;
    kanvas.addEventListener('pointermove', (e) => {
      if (seret) {
        const dx = e.clientX - seret.x, dy = e.clientY - seret.y;
        seret.x = e.clientX; seret.y = e.clientY;
        uTheta -= dx * 0.006;
        if (!seret.sentuh) uPhi += dy * 0.004;
        uTheta = Math.max(-0.45, Math.min(0.45, uTheta));
        uPhi = Math.max(-0.2, Math.min(0.12, uPhi));
        tip.hidden = true;
        return;
      }
      const r = kanvas.getBoundingClientRect();
      posisiKursor = { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    });
    function infoKursor() {
      if (!posisiKursor) return;
      const p = posisiKursor;
      posisiKursor = null;
      if (p.kab) {
        const c = (window.RP_CUACA || {})[p.kab];
        tip.textContent = `Kab. ${p.kab}${c ? ` · ${Math.round(c.suhu)}°, ${c.teks.toLowerCase()}` : ''}`;
        tip.style.left = `${p.x}px`;
        tip.style.top = `${p.y - 8}px`;
        tip.hidden = false;
        document.dispatchEvent(new CustomEvent('rp:kab', { detail: p.kab }));
        return;
      }
      mouse.set((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const kena = ray.intersectObject(darat, false)[0];
      if (!kena) { tip.hidden = true; return; }
      const lokal = darat.worldToLocal(kena.point.clone());
      const lon = G.lon0 + (lokal.x + LEBAR / 2) / LEBAR * (G.lon1 - G.lon0);
      const lat = G.lat0 + (lokal.y + PANJANG / 2) / PANJANG * (G.lat1 - G.lat0);
      const i = sel(lon, lat), k = i < 0 ? 0 : kabGrid[i], dem = k ? tinggiDem(lon, lat) : null, laut = dem === null && (i < 0 || tinggi[i] <= 0);
      const z = dem !== null ? dem : i < 0 ? 0 : tinggi[i];
      koord.textContent = `${dms(lat, 'LU', 'LS')} · ${dms(lon, 'BT', 'BB')}${laut || !k ? '' : ' · ' + angka(z) + ' m'}`;
      tip.textContent = laut ? 'Laut' : k ? `Kab. ${G.kabNama[k - 1]}${(window.RP_CUACA || {})[G.kabNama[k - 1]] ? ` · ${Math.round(window.RP_CUACA[G.kabNama[k - 1]].suhu)}°, ${window.RP_CUACA[G.kabNama[k - 1]].teks.toLowerCase()}` : ''} · ${angka(z)} m dpl` : `Di luar Sulawesi Barat · sekitar ${angka(Math.round(z / 50) * 50)} m dpl`;
      if (p.ketuk && !laut && k) document.dispatchEvent(new CustomEvent('rp:kab', { detail: G.kabNama[k - 1] }));
      tip.style.left = `${p.x}px`;
      tip.style.top = `${p.y - 8}px`;
      tip.hidden = false;
    }

    /* animasi */
    new IntersectionObserver((ents) => { terlihat = ents[0].isIntersecting; if (terlihat) jalan(); }, { threshold: 0 }).observe(stage);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) jalan(); });
    let berjalan = false;
    const v = new T.Vector3();
    /* jam animasi hanya berjalan saat gerak aktif, jadi setelah dijeda gerakan berlanjut mulus tanpa lompatan */
    let jam = 0, lalu = 0;
    const ditempatkan = [];
    const tabrak = (a) => ditempatkan.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
    function gambar(now) {
      const gerak = !tenang();
      const dt = lalu ? Math.min(0.1, (now - lalu) / 1000) : 0;
      lalu = now;
      if (gerak && siap) jam += dt;
      const t = jam;
      ukur();
      /* pegunungan tumbuh saat pertama tampil */
      const naik = gerak ? Math.min(1, t / 2.6) : 1;
      darat.scale.z = 0.04 + 0.96 * (1 - Math.pow(1 - naik, 3));
      if (!seret && performance.now() - diamSejak > 2500) { uTheta *= 0.985; uPhi *= 0.985; }
      let theta = (gerak ? Math.sin(t * 0.11) * 0.15 : 0) + uTheta;
      let phi = PHI0 + (gerak ? Math.sin(t * 0.07) * 0.04 : 0) + uPhi;
      let R = R0;
      /* pengaman: pandangan kamera tidak boleh keluar dari batas data (peta tidak terlihat terpotong) */
      if (!dalamData(theta, phi, R)) {
        let lo = 0, hi = 1;
        for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (dalamData(theta * m, PHI0 + (phi - PHI0) * m, R)) lo = m; else hi = m; }
        theta *= lo; phi = PHI0 + (phi - PHI0) * lo;
        uTheta *= Math.max(lo, 0.9); uPhi *= Math.max(lo, 0.9);
        while (!dalamData(theta, phi, R) && R > 5) R *= 0.97;
      }
      posisiKamera(camera.position, theta, phi, R);
      camera.lookAt(target);
      const az = gerak ? 3.9 + Math.sin(t * 0.13) * 0.9 : 3.9;
      matahari.position.set(Math.cos(az) * 12, 11, Math.sin(az) * 12);
      if (gerak) {
        for (let i = 0; i < lautPos.count; i++) {
          const x = lautPos.getX(i), y = lautPos.getY(i);
          lautPos.setZ(i, (Math.sin(x * 2.2 + t * 1.3) * 0.55 + Math.cos(y * 1.8 - t * 1.1) * 0.45) * OMBAK);
        }
        lautPos.needsUpdate = true;
      }
      renderer.render(scene, camera);
      /* posisikan label: yang penting dulu; label yang bertabrakan digeser ke atas/bawah, bila tetap bertabrakan disembunyikan */
      ditempatkan.length = 0;
      titik.forEach((p) => {
        v.copy(p.v);
        v.z *= darat.scale.z;
        darat.localToWorld(v);
        v.project(camera);
        const px = (v.x + 1) / 2 * lebarK, py = (1 - v.y) / 2 * tinggiK;
        if (!p.w) { p.w = p.el.offsetWidth || 0; p.h = p.el.offsetHeight || 12; }
        const kota = p.prio <= 1;
        /* label yang mendekati tepi panel disembunyikan agar tidak terpotong */
        const sisi = Math.max(14, (kota ? 0 : p.w / 2) + 8);
        let tampak = v.z < 1 && px > sisi && px < lebarK - sisi && py > 18 && py < tinggiK - 14;
        let dx = 0, dy = 0;
        if (tampak) {
          const kotak = ([ox, oy]) => (kota ? [px - 7, py + oy - p.h / 2, px - 7 + p.w, py + oy + p.h / 2] : [px + ox - p.w / 2 - 3, py + oy - p.h / 2 - 1, px + ox + p.w / 2 + 3, py + oy + p.h / 2 + 1]);
          const l = p.h + 3, s = p.w * 0.4;
          /* posisi yang dipakai di bingkai sebelumnya dicoba lebih dulu agar label tidak melompat-lompat */
          const coba = p.prio === 2 ? [p.geser || [0, 0], [0, 0], [0, -l], [0, l], [-s, 0], [s, 0], [0, -2 * l], [0, 2 * l], [-s, -l], [s, l]] : [[0, 0]];
          const pilih = coba.find((o) => {
            const k = kotak(o);
            return k[0] > 4 && k[2] < lebarK - 4 && !tabrak(k);
          });
          if (pilih === undefined && !kota) tampak = false;
          else { [dx, dy] = pilih || [0, 0]; p.geser = [dx, dy]; ditempatkan.push(kotak([dx, dy])); }
        }
        p.el.style.transform = `translate(${(px + dx).toFixed(1)}px, ${(py + dy).toFixed(1)}px)`;
        p.el.style.opacity = tampak && naik > 0.6 ? 1 : 0;
      });
      infoKursor();
    }
    function putar(now) {
      if (!terlihat || document.hidden) { berjalan = false; return; }
      gambar(now);
      if (tenang() && siap && performance.now() - t0 > 3000 && !seret && !posisiKursor) {
        berjalan = false;   // gerak dimatikan: cukup gambar ulang saat ada interaksi
        lalu = 0;
        return;
      }
      requestAnimationFrame(putar);
    }
    function jalan() { if (!berjalan) { berjalan = true; requestAnimationFrame(putar); } }
    document.addEventListener('rp-gerak', jalan);
    kanvas.addEventListener('pointermove', jalan);
    kanvas.addEventListener('pointerdown', jalan);
    if (window.RP_CUACA) tulisCuaca();
    jalan();
  }
})();
