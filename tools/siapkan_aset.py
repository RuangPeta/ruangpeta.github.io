# -*- coding: utf-8 -*-
"""Siapkan aset website Ruang Peta dari folder hasil (gambar web, GeoJSON, overlay raster).

Jalankan dengan Python bawaan QGIS (butuh GDAL + PyQt):
  "C:/Program Files/QGIS 3.22.9/bin/python-qgis-ltr.bat" "E:/Ruang Peta/website/tools/siapkan_aset.py"
"""
import os, re, json, glob, shutil
import numpy as np
from osgeo import gdal, ogr
from PyQt5.QtGui import QImage, QGuiApplication
from PyQt5.QtCore import Qt

gdal.UseExceptions()
app = QGuiApplication([])
BASE = "E:/Ruang Peta"
WEB = BASE + "/website"
IMG = WEB + "/assets/img"
GEO = WEB + "/assets/geo"
for d in ("peta", "thumb", "logo"):
    os.makedirs(f"{IMG}/{d}", exist_ok=True)
os.makedirs(GEO, exist_ok=True)


def slug(nama):
    s = re.sub(r"[^a-z0-9]+", "-", nama.lower()).strip("-")
    return s[:70]


def jpg(src, dst, lebar, mutu=82):
    if os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src):
        im = QImage(dst)
        return im.width(), im.height()
    im = QImage(src)
    if im.isNull():
        raise RuntimeError("gagal baca " + src)
    if im.hasAlphaChannel():
        bg = QImage(im.size(), QImage.Format_RGB32)
        bg.fill(Qt.white)
        from PyQt5.QtGui import QPainter
        p = QPainter(bg)
        p.drawImage(0, 0, im)
        p.end()
        im = bg
    if im.width() > lebar:
        im = im.scaledToWidth(lebar, Qt.SmoothTransformation)
    im.save(dst, "JPG", mutu)
    return im.width(), im.height()


manifest = {}


def proses(kelompok, pola, ubah_nama=lambda n: n):
    daftar = []
    for f in sorted(glob.glob(pola)):
        nama = os.path.splitext(os.path.basename(f))[0]
        s = slug(ubah_nama(nama))
        w, h = jpg(f, f"{IMG}/peta/{s}.jpg", 1800)
        jpg(f, f"{IMG}/thumb/{s}.jpg", 720, 78)
        daftar.append({"file": s, "asal": nama, "w": w, "h": h})
        print(kelompok, s, w, h)
    manifest[kelompok] = daftar


proses("tematik", BASE + "/hasil/peta tematik/0*.png")
proses("nontematik", BASE + "/hasil/peta non tematik/[0-9][0-9]_*.png")
proses("layout", BASE + "/hasil/layout update/Layout_*.png")
proses("estetik", BASE + "/hasil/layout_estetik/Estetik_*.png")
proses("rapi", BASE + "/hasil/layout_rapi/*.png")
proses("administrasi", BASE + "/hasil/Peta_Administrasi_Desa_Pamboborang.png")

for f in glob.glob(BASE + "/Logo/*"):
    if f.lower().endswith((".svg", ".png")):
        shutil.copy(f, f"{IMG}/logo/" + slug(os.path.splitext(os.path.basename(f))[0]) + os.path.splitext(f)[1].lower())
jpg(BASE + "/Logo/Logo Ruang Peta - Latar Terang.png", f"{IMG}/logo/og-ruang-peta.jpg", 600, 85)

with open(WEB + "/tools/manifest_gambar.json", "w", encoding="utf-8") as fh:
    json.dump(manifest, fh, indent=1, ensure_ascii=False)

# ------------------------------------------------------------------ GeoJSON peta interaktif
V = BASE + "/hasil/peta tematik/data/vektor.gpkg"
BB = (118.905, -3.565, 118.975, -3.495)
for nama, simp in (("desa_pamboborang", 0.00002), ("desa_sekitar", 0.00006), ("titik_lokasi", 0),
                   ("tutupan_lahan_desa", 0.00002), ("sungai", 0.00003), ("jalan", 0.00002)):
    out = f"{GEO}/{nama}.geojson"
    if os.path.exists(out):
        os.remove(out)
    opsi = dict(format="GeoJSON", layers=[nama], layerCreationOptions=["COORDINATE_PRECISION=6", "RFC7946=YES"])
    extra = []
    if nama in ("sungai", "jalan"):
        extra += ["-clipsrc"] + [str(v) for v in BB]
    if simp:
        extra += ["-simplify", str(simp)]
    if extra:
        opsi["options"] = extra
    gdal.VectorTranslate(out, V, **opsi)
    print("geojson", nama, os.path.getsize(out))

# ------------------------------------------------------------------ overlay raster tematik (PNG RGBA, EPSG:3857)
D = BASE + "/hasil/peta tematik/data"
PALET = {
    "lereng": ["#A9D8A0", "#DDEEA6", "#F8E3A0", "#F4B887", "#E2786A"],
    "longsor": ["#BFE3C2", "#F7D88C", "#E4826B"],
    "banjir": ["#E3F0F7", "#93C5E6", "#3F7FBF"],
}
batas = {}
for k, warna in PALET.items():
    ds = gdal.Warp("", f"{D}/{k}_kelas.tif", format="MEM", dstSRS="EPSG:3857", resampleAlg="near",
                   xRes=4, yRes=4, dstNodata=0)
    a = ds.GetRasterBand(1).ReadAsArray()
    rgba = np.zeros((4,) + a.shape, np.uint8)
    for i, c in enumerate(warna, start=1):
        r, g, b = int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)
        m = a == i
        rgba[0][m], rgba[1][m], rgba[2][m], rgba[3][m] = r, g, b, 215
    mem = gdal.GetDriverByName("MEM").Create("", a.shape[1], a.shape[0], 4, gdal.GDT_Byte)
    for i in range(4):
        mem.GetRasterBand(i + 1).WriteArray(rgba[i])
    gdal.GetDriverByName("PNG").CreateCopy(f"{GEO}/{k}.png", mem)
    gt = ds.GetGeoTransform()
    x0, y1 = gt[0], gt[3]
    x1, y0 = x0 + gt[1] * a.shape[1], y1 + gt[5] * a.shape[0]
    import math
    def ll(x, y):
        lon = x / 6378137.0 * 180 / math.pi
        lat = (2 * math.atan(math.exp(y / 6378137.0)) - math.pi / 2) * 180 / math.pi
        return [round(lat, 6), round(lon, 6)]
    batas[k] = [ll(x0, y0), ll(x1, y1)]
    print("overlay", k, a.shape)
stat = json.load(open(f"{D}/statistik.json", encoding="utf-8"))
with open(f"{GEO}/overlay.json", "w", encoding="utf-8") as fh:
    json.dump({"bounds": batas, "statistik": stat}, fh, indent=1)
print("selesai")
