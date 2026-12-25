# -*- coding: utf-8 -*-
"""Ketinggian Sulawesi Barat dari DEMNAS (BIG, sel 8 m) untuk angka di peta hidup -> tools/tinggi_demnas.json

Grid bentuk 3D (hero3d.json) dirata-ratakan per 2,7 km sehingga puncak terbaca terlalu rendah.
Grid ini mengambil nilai DEMNAS tepat di titiknya, hanya di dalam batas provinsi, tiap 0,0075 derajat (sekitar 830 m).

  "D:/Program Files/ArcGIS/bin/Python/envs/arcgispro-py3/python.exe" data_tinggi_demnas.py     (cukup numpy dan Pillow)
"""
import base64, glob, json, os, sqlite3, struct
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw

DEMNAS = "E:/Documents/Proyek Mamasa/DEMNAS SULBAR"
VEKTOR = "E:/Ruang Peta/hasil/peta tematik/data/vektor.gpkg"
KELUAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tinggi_demnas.json")
SEL, KOSONG = 0.0075, 65535
# Puncak Sulbar (Gandang Dewata, Mamasa). Pemilik menetapkan 3.037 mdpl; DEMNAS di titik yang sama membaca 3.066 m.
PUNCAK = 3037


def wkb(b, o=0):
    """MULTIPOLYGON/POLYGON WKB -> daftar poligon (tiap poligon daftar cincin)"""
    e = "<" if b[o] else ">"
    t, n = struct.unpack_from(e + "II", b, o + 1)
    o += 9
    dim, t = 2 + (t // 1000 in (1, 2)) + 2 * (t // 1000 == 3), t % 1000
    hasil = []
    if t == 6:
        for _ in range(n):
            p, o = wkb(b, o)
            hasil += p
        return hasil, o
    assert t == 3, t
    for _ in range(n):
        k, = struct.unpack_from(e + "I", b, o)
        o += 4
        hasil.append(np.frombuffer(b, e + "f8", k * dim, o).reshape(k, dim)[:, :2])
        o += 8 * k * dim
    return [hasil], o


c = sqlite3.connect(f"file:{VEKTOR}?mode=ro", uri=True)
kolom, = c.execute("select column_name from gpkg_geometry_columns where table_name='kabupaten_sulbar'").fetchone()
poligon = []
for b, in c.execute(f'select "{kolom}" from kabupaten_sulbar'):
    poligon += wkb(b, 8 + {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[(b[3] >> 1) & 7])[0]
semua = max((p[0] for p in poligon), key=lambda r: np.ptp(r[:, 0]) * np.ptp(r[:, 1]))
semua = np.vstack([p[0] for p in poligon if p[0][:, 0].max() > semua[:, 0].min() - 0.4])      # daratan utama dan pulau di dekatnya
lon0, lat1 = np.floor(semua[:, 0].min() / SEL) * SEL, np.ceil(semua[:, 1].max() / SEL) * SEL
w, h = int(np.ceil((semua[:, 0].max() - lon0) / SEL)), int(np.ceil((lat1 - semua[:, 1].min()) / SEL))
kertas = Image.new("L", (w, h))
gambar = ImageDraw.Draw(kertas)
for p in poligon:
    for i, r in enumerate(p):
        gambar.polygon([((x - lon0) / SEL, (lat1 - y) / SEL) for x, y in r], fill=0 if i else 1)
dalam = np.asarray(kertas) == 1
lon, lat = lon0 + (np.arange(w) + .5) * SEL, lat1 - (np.arange(h) + .5) * SEL


def ubin(f):
    im = Image.open(f)
    s, t = im.tag_v2[33550], im.tag_v2[33922]
    k, b = np.floor((lon - t[3]) / s[0]).astype(int), np.floor((t[4] - lat) / s[1]).astype(int)
    kk, bb = np.nonzero((k >= 0) & (k < im.width))[0], np.nonzero((b >= 0) & (b < im.height))[0]
    if not len(kk) or not len(bb) or not dalam[np.ix_(bb, kk)].any():
        return None
    return bb, kk, np.asarray(im)[np.ix_(b[bb], k[kk])].astype("f4")


Z = np.full((h, w), np.nan, "f4")
berkas = [f for f in sorted(glob.glob(DEMNAS + "/DEMNAS_*.tif")) if os.path.getsize(f) < 5e7]      # tanpa mosaik besar
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(ubin, berkas):
        if r is not None:
            bb, kk, a = r
            ada = (a > -100) & (a < 6000)
            petak = Z[np.ix_(bb, kk)]
            Z[np.ix_(bb, kk)] = np.where(ada, a, petak)
print("ubin", len(berkas), "grid", (w, h), "terisi %.1f%% dari sel Sulbar" % (100 * np.isfinite(Z[dalam]).mean()), "tertinggi di titik grid", float(np.nanmax(np.where(dalam, Z, np.nan))))
Z = np.clip(Z, 0, PUNCAK)
b, k = int((lat1 + 2.74816) / SEL), int((119.36859 - lon0) / SEL)      # letak puncak menurut DEMNAS
Z[b, k] = PUNCAK
nilai = np.where(dalam & np.isfinite(Z), np.round(np.nan_to_num(Z)), KOSONG).astype("<u2")
json.dump({"w": w, "h": h, "lon0": round(float(lon0), 6), "lat1": round(float(lat1), 6), "sel": SEL, "kosong": KOSONG, "maks": PUNCAK,
           "tinggi": base64.b64encode(nilai.tobytes()).decode()}, open(KELUAR, "w", encoding="utf-8"), separators=(",", ":"))
print("selesai", KELUAR, os.path.getsize(KELUAR), "tertinggi", int(nilai[nilai != KOSONG].max()))
