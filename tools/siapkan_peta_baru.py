# -*- coding: utf-8 -*-
"""Menyiapkan aset peta baru untuk website (Desember 2026).

Sumber : hasil/peta WEB (JPG + peta_web.gdb) dan hasil/sarpras pamboborang (JPG, foto, citra)
Keluaran: assets/img/peta + thumb (produk), assets/img/foto (sarana), assets/img/rancang (pratinjau layout),
          assets/js/peta-tema.js (data peta interaktif), tools/manifest_peta_baru.json

  uv run --python 3.12 --with opencv-python-headless,numpy python siapkan_peta_baru.py <folder kerja> <gambar|data>
Butuh ogr2ogr, gdal_rasterize, gdal_translate, dan gdalwarp di PATH.
"""
import sys, os, re, glob, json, math, base64, subprocess
import numpy as np, cv2

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HASIL = os.path.join(os.path.dirname(WEB), "hasil")
GDB, SAR = os.path.join(HASIL, "peta WEB", "data", "peta_web.gdb"), os.path.join(HASIL, "sarpras pamboborang")
W = sys.argv[1]; os.makedirs(W, exist_ok=True)
IMG = os.path.join(WEB, "assets", "img")
baca = lambda f: cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_COLOR)
def tulis(f, im, q=82):
    os.makedirs(os.path.dirname(f), exist_ok=True); cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])[1].tofile(f)
def lebar(im, w):
    h0, w0 = im.shape[:2]; return im if w0 <= w else cv2.resize(im, (w, round(h0 * w / w0)), interpolation=cv2.INTER_AREA)
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def gambar():
    man = {"web": [], "kkn": []}
    for jenis, pola, buang, w in (("web", os.path.join(HASIL, "peta WEB", "JPG", "*.jpg"), r"^(\d+) Peta (.*?)(?: Desa)? Pamboborang$", 1800),
                                  ("kkn", os.path.join(SAR, "JPG", "*.jpg"), r"^Sarpras Pamboborang (\d+) (.*)$", 2200)):
        for f in sorted(glob.glob(pola)):
            no, nama = re.match(buang, os.path.splitext(os.path.basename(f))[0]).groups(); im = baca(f); n = f"{jenis}-{no}-{slug(nama)}"
            b = lebar(im, w if im.shape[1] >= im.shape[0] else 1500); tulis(os.path.join(IMG, "peta", n + ".jpg"), b, 82 if jenis == "web" else 78)
            tulis(os.path.join(IMG, "thumb", n + ".jpg"), lebar(im, 720), 82); man[jenis].append({"no": int(no), "nama": nama, "file": n, "w": b.shape[1], "h": b.shape[0]}); del im, b
    json.dump(man, open(os.path.join(WEB, "tools", "manifest_peta_baru.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for f in sorted(glob.glob(os.path.join(SAR, "foto", "*.jpg"))):
        im = baca(f); h, w0 = im.shape[:2]; t = min(h, round(w0 * .75)); l = min(w0, round(t / .75)); im = im[(h - t) // 2:(h - t) // 2 + t, (w0 - l) // 2:(w0 - l) // 2 + l]
        tulis(os.path.join(IMG, "foto", os.path.basename(f)[:2] + ".jpg"), lebar(im, 480), 80); tulis(os.path.join(IMG, "foto", "k" + os.path.basename(f)[:2] + ".jpg"), lebar(im, 160), 76)
    print(len(man["web"]), "peta web,", len(man["kkn"]), "peta kkn")

def foto():
    for f in sorted(glob.glob(os.path.join(IMG, "foto", "[0-9]*.jpg"))): tulis(os.path.join(IMG, "foto", "k" + os.path.basename(f)), lebar(baca(f), 160), 76)
def jalankan(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
C = lambda s: [("#" + x) for x in s.split()]
# (id, nama, layer, medan kode, judul legenda, sumber, [(kode, kelas, warna)])
TEMA = [
    ("lahan", "Penggunaan lahan", "penggunaan_lahan_2025", "Penggunaan lahan 2025", "Interpretasi citra Esri World Imagery, 20 Juli 2025",
     [(2, "Kebun campuran", "#3C9A4B"), (3, "Semak belukar", "#B5D96B"), (4, "Padang rumput", "#F6D9A0"), (1, "Ladang / tegalan", "#FFF04D"), (5, "Permukiman", "#F03B20"), (6, "Lahan terbuka", "#BFBFBF"), (7, "Kolam / embung", "#3FA7E0")]),
    ("lereng", "Kemiringan lereng", "k_lereng", "Kemiringan lereng", "Diolah dari DEMNAS (BIG)",
     list(zip(range(1, 6), ["0–8 % Datar", "8–15 % Landai", "15–25 % Agak curam", "25–40 % Curam", "> 40 % Sangat curam"], C("1A9641 A6D96A FFFF8C FDAE61 E31A1C")))),
    ("topografi", "Topografi", "k_topografi", "Ketinggian tempat", "DEMNAS (BIG), 12–312 mdpl",
     list(zip(range(1, 7), ["< 50 mdpl", "50–100 mdpl", "100–150 mdpl", "150–200 mdpl", "200–250 mdpl", "> 250 mdpl"], C("4DAC64 A6D96A FFFFBF FDC776 D98B4A 9A5B2E")))),
    ("kesesuaian", "Kesesuaian lahan", "k_kesesuaian_lahan", "Kesesuaian untuk permukiman", "Analisis lereng, jarak jalan, jarak permukiman, dan tutupan lahan",
     list(zip(range(1, 6), ["Sangat sesuai", "Cukup sesuai", "Kurang sesuai", "Tidak sesuai", "Lahan terbangun"], C("38A800 FFFF00 FFAA00 FF0000 D0D0D0")))),
    ("ruang", "Arahan ruang", "k_arahan_ruang", "Arahan pemanfaatan ruang", "Skoring lereng, tanah, dan hujan; RTRW Kabupaten Majene",
     list(zip(range(1, 10), ["Lindung (lereng > 40 %)", "Sempadan sungai", "Kawasan penyangga", "Perkebunan", "Pertanian semusim", "Permukiman", "Pengembangan permukiman", "Wisata alam", "Industri kecil"], C("006837 6BAED6 9CC88A C9A66B FFF27A F4795B FBC4B4 E7298A 6A3D9A")))),
    ("akses", "Aksesibilitas", "k_aksesibilitas", "Waktu tempuh ke kantor desa", "Jalan OpenStreetMap dan lereng DEMNAS",
     list(zip(range(1, 6), ["< 5 menit", "5–10 menit", "10–15 menit", "15–25 menit", "> 25 menit"], C("1A9641 A6D96A FFFF8C FDAE61 E31A1C")))),
    ("penduduk", "Kepadatan penduduk", "dusun", "Kepadatan penduduk per dusun", "Laporan Fakta Analisis Desa Pamboborang, 2023", None),
]
def data():
    p = lambda n: os.path.join(W, n)
    for l, s in (("desa", 2), ("dusun", 4), ("sarana", 0), ("wisata", 0), ("jalan", 2), ("sungai", 3), ("jalan_luas", 8), ("desa_sekitar", 15), ("kontur", 5)):
        if os.path.exists(p(l + ".json")): os.remove(p(l + ".json"))
        jalankan("ogr2ogr", "-f", "GeoJSON", "-t_srs", "EPSG:4326", "-lco", "COORDINATE_PRECISION=5", *(["-simplify", str(s)] if s else []), p(l + ".json"), GDB, l)
    G = {l: json.load(open(p(l + ".json"), encoding="utf-8")) for l in ("desa", "dusun", "sarana", "wisata", "jalan", "sungai", "jalan_luas", "desa_sekitar", "kontur")}
    simpan = {"desa": [], "dusun": ["kode", "dusun", "jiwa", "kk", "luas_ha", "jiwa_km2"], "sarana": ["no", "nama", "kategori", "dusun"], "wisata": ["nama", "jenis", "dusun"], "jalan": ["kelas"], "sungai": ["nama"], "jalan_luas": ["kelas"], "desa_sekitar": ["nama"], "kontur": ["elevasi", "jenis"]}
    out = {}
    for l, g in G.items():
        out[l] = {"type": "FeatureCollection", "features": [{"type": "Feature", "properties": {k: (round(f["properties"][k], 1) if isinstance(f["properties"][k], float) else f["properties"][k]) for k in simpan[l]}, "geometry": f["geometry"]} for f in g["features"] if f["geometry"]]}
    # ---- gambar kelas (indeks) dalam Web Mercator; nilai piksel = kode x 20
    X0, Y0, X1, Y1, R = 13238670, -395280, 13241730, -390660, 2.4; nx, ny = round((X1 - X0) / R), round((Y1 - Y0) / R)
    if os.path.exists(p("t.gpkg")): os.remove(p("t.gpkg"))
    for i, t in enumerate(TEMA): jalankan("ogr2ogr", "-f", "GPKG", *(["-update"] if i else []), "-t_srs", "EPSG:3857", p("t.gpkg"), GDB, t[2])
    luas = json.load(open(os.path.join(HASIL, "peta WEB", "data", "luas_kelas.json"), encoding="utf-8")); tema = []; ras = {}
    for id_, nama, layer, judul, sumber, kelas in TEMA:
        tif = p(id_ + ".tif")
        if os.path.exists(tif): os.remove(tif)
        jalankan("gdal_rasterize", "-l", layer, "-a", "kode", "-ot", "Byte", "-init", "0", "-te", str(X0), str(Y0), str(X1), str(Y1), "-ts", str(nx), str(ny), p("t.gpkg"), tif)
        a = cv2.imread(tif, cv2.IMREAD_UNCHANGED); assert a.max() <= 12; ras[id_] = a; png = cv2.imencode(".png", a * 20, [cv2.IMWRITE_PNG_COMPRESSION, 9])[1].tobytes()
        if kelas is None:
            wr = lambda v: "#FFFFB2" if v < 300 else "#FECC5C" if v < 450 else "#FD8D3C" if v < 600 else "#F0563A"
            kelas = [(f["properties"]["kode"], f["properties"]["dusun"], wr(f["properties"]["jiwa_km2"]), f["properties"]["jiwa_km2"]) for f in out["dusun"]["features"]]; satuan = "jiwa/km²"
        else:
            satuan = "ha"; L = {k["properties"]["kode"]: k["properties"]["luas_ha"] for k in []}
            if layer == "penggunaan_lahan_2025": L = {1: 29.9, 2: 204.3, 3: 175.1, 4: 138.1, 5: 24.7, 6: 1.7, 7: .3}
            else: L = {int(k): v for k, v in luas[layer[2:]].items()}
            kelas = [(k, n, w, L[k]) for k, n, w in kelas]
        ada = set(np.unique(a)) - {0}; assert ada == {k[0] for k in kelas}, (id_, ada)
        tema.append({"id": id_, "nama": nama, "judul": judul, "sumber": sumber, "satuan": satuan, "kelas": [list(k) for k in kelas], "png": "data:image/png;base64," + base64.b64encode(png).decode()}); print(id_, len(png) // 1024, "KB")
    ll = lambda x, y: [round(math.degrees(2 * math.atan(math.exp(y / 6378137)) - math.pi / 2), 6), round(math.degrees(x / 6378137), 6)]
    js = json.dumps({"batas": [ll(X0, Y0), ll(X1, Y1)], "nx": nx, "ny": ny, "tema": tema, **out}, ensure_ascii=False, separators=(",", ":"))
    f = os.path.join(WEB, "assets", "js", "peta-tema.js"); open(f, "w", encoding="utf-8").write("/* Dibuat otomatis oleh tools/siapkan_peta_baru.py */\nwindow.RP_PETA = " + js + ";\n"); print("peta-tema.js", os.path.getsize(f) // 1024, "KB")
    # ---- tiga gambar peta untuk perancang layout: citra, penggunaan lahan, administrasi
    cx, cy, Hh = (X0 + X1) / 2, (Y0 + Y1) / 2, 7600; w, h = 2000, 1250; r = Hh / h; ex = (cx - w * r / 2, cy - Hh / 2, cx + w * r / 2, cy + Hh / 2)
    px = lambda c: np.array([[(math.radians(q[0]) * 6378137 - ex[0]) / r * 16, (ex[3] - 6378137 * math.log(math.tan(math.pi / 4 + math.radians(q[1]) / 2))) / r * 16] for q in c]).round().astype(np.int32)
    def cincin(g): return [px(c) for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]) for c in poly]
    def garis(g): return [px(c) for c in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]])]
    bgr = lambda s: tuple(int(s[i:i + 2], 16) for i in (5, 3, 1)); LA = cv2.LINE_AA
    tif = p("citra.tif")
    if os.path.exists(tif): os.remove(tif)
    jalankan("gdalwarp", "-t_srs", "EPSG:3857", "-te", *map(str, ex), "-ts", str(w), str(h), "-r", "average", os.path.join(SAR, "citra", "Citra_HD_Pamboborang.tif"), tif); citra = cv2.imread(tif, cv2.IMREAD_COLOR)
    batas = [c for f_ in out["desa"]["features"] for c in cincin(f_["geometry"])]; mask = np.zeros((h, w), np.uint8); cv2.fillPoly(mask, batas, 255, LA, 4); m = (mask / 255.)[..., None]
    alas = np.full((h, w, 3), bgr("#F3F1EA"), np.uint8)
    for f_ in out["desa_sekitar"]["features"]: cv2.polylines(alas, cincin(f_["geometry"]), True, bgr("#B9B3A6"), 2, LA, 4)
    for f_ in out["jalan_luas"]["features"]: cv2.polylines(alas, garis(f_["geometry"]), False, bgr("#C9C2B4"), 2, LA, 4)
    def kelas_ke_peta(id_, wrn):
        a = ras[id_]; M = np.float32([[R / r, 0, (X0 - ex[0]) / r], [0, R / r, (ex[3] - Y1) / r]]); b = cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_NEAREST); o = np.zeros((h, w, 3), np.uint8)
        for k, c in wrn.items(): o[b == k] = bgr(c)
        return cv2.inpaint(o, ((b == 0) & (mask > 0)).astype(np.uint8), 2, cv2.INPAINT_TELEA) if ((b == 0) & (mask > 0)).any() else o
    isi = {"citra": np.clip(citra.astype(np.float32) * 1.12 + 8, 0, 255), "lahan": kelas_ke_peta("lahan", {k[0]: k[2] for k in tema[0]["kelas"]}), "administrasi": kelas_ke_peta("penduduk", dict(enumerate(["#F6C9C3", "#FBE5B0", "#CFE8C6", "#C9DDF3", "#E3D0EC", "#F9D3A8"], 1)))}
    for n, g in isi.items():
        o = (alas * (1 - m) + g * m).astype(np.uint8)
        for f_ in out["sungai"]["features"]: cv2.polylines(o, garis(f_["geometry"]), False, bgr("#3A86D0"), 3, LA, 4)
        for f_ in out["jalan"]["features"]: cv2.polylines(o, garis(f_["geometry"]), False, bgr("#FFFFFF") if n == "citra" else bgr("#6B4A34"), 3, LA, 4)
        if n == "administrasi":
            for f_ in out["dusun"]["features"]: cv2.polylines(o, cincin(f_["geometry"]), True, bgr("#6E6A62"), 2, LA, 4)
        cv2.polylines(o, batas, True, bgr("#C0392B") if n != "citra" else bgr("#FFE45C"), 5, LA, 4); tulis(os.path.join(IMG, "rancang", n + ".jpg"), o, 80)
{"gambar": gambar, "data": data, "foto": foto}[sys.argv[2]]()
