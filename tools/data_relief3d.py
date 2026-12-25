# -*- coding: utf-8 -*-
"""Peta hidup 3D Sulawesi Barat: tekstur relief berwarna (hijau rendah -> merah tinggi) + grid ketinggian.

Keluaran:
  assets/geo/relief_sulbar.jpg   tekstur (hipsometri + bayangan relief + batas kabupaten + sungai)
  assets/geo/hero3d.json         grid ketinggian (Uint16, base64), grid kabupaten, label & kota

Butuh tools/_cache/dem.vrt dan osm_sulbar.json dari data_sulbar.py.
  "C:/Program Files/QGIS 3.22.9/bin/python-qgis-ltr.bat" data_relief3d.py
Angka ketinggian yang dibaca pengunjung dan legendanya berasal dari DEMNAS (data_tinggi_demnas.py), bukan dari grid ini.
"""
import os, json, math, base64
import numpy as np
from osgeo import gdal, ogr, osr
from PyQt5.QtGui import QImage, QPainter, QPen, QColor, QPainterPath, QGuiApplication
from PyQt5.QtCore import Qt, QPointF

gdal.UseExceptions()
gdal.SetConfigOption("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
app = QGuiApplication([])
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(WEB, "tools", "_cache")
VEKTOR = "E:/Ruang Peta/hasil/peta tematik/data/vektor.gpkg"
LON0, LON1, LAT0, LAT1 = 115.2, 123.4, -5.2, 2.1          # Sulbar di tengah; sekeliling: Sulsel, Sulteng, Kalimantan, laut
TW, TH = 1900, round(1900 * (LAT1 - LAT0) / (LON1 - LON0))      # tekstur
GW, GH = 330, round(330 * (LAT1 - LAT0) / (LON1 - LON0))        # grid mesh

VRT = os.path.join(TMP, "dem_luas2.vrt")
if not os.path.exists(VRT):
    ubin = []
    for la in ["N00", "N01", "N02"] + [f"S{i:02d}" for i in range(1, 7)]:
        for lo in range(115, 124):
            u = f"/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/Copernicus_DSM_COG_30_{la}_00_E{lo}_00_DEM/Copernicus_DSM_COG_30_{la}_00_E{lo}_00_DEM.tif"
            try:
                ds_ = gdal.Open(u)
                ds_ = None
                ubin.append(u)
            except Exception:
                pass
    print("ubin DEM:", len(ubin))
    v_ = gdal.BuildVRT(VRT, ubin)
    v_ = None

def warp(lebar, tinggi, nama):
    out = os.path.join(TMP, nama)
    if not os.path.exists(out):
        gdal.Warp(out, VRT, outputBounds=(LON0, LAT0, LON1, LAT1), width=lebar, height=tinggi,
                  resampleAlg="average", dstNodata=-9999, creationOptions=["COMPRESS=DEFLATE"])
    ds = gdal.Open(out)
    a = ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
    ds = None
    a[(a < -50) | np.isnan(a)] = 0
    return np.maximum(a, 0)

Z = warp(TW, TH, "dem_tekstur_d.tif")
Zg = warp(GW, GH, "dem_grid_d.tif")
print("tekstur", Z.shape, "grid", Zg.shape, float(Z.max()))

# ------------------------------------------------------------------ bayangan relief
res = (LON1 - LON0) / TW
lat_c = math.radians((LAT0 + LAT1) / 2)
dx, dy = res * 111320 * math.cos(lat_c), res * 110540
gy, gx = np.gradient(Z * 2.2, dy, dx)          # z-factor 2.2 agar relief tegas
lereng = np.arctan(np.hypot(gx, gy))
aspek = np.arctan2(-gx, gy)
def hs(az, alt):
    az, alt = math.radians(az), math.radians(alt)
    return np.clip(np.sin(alt) * np.cos(lereng) + np.cos(alt) * np.sin(lereng) * np.cos(az - aspek - math.pi / 2), 0, 1)
bayang = 0.65 * hs(315, 40) + 0.35 * hs(225, 55)

# ------------------------------------------------------------------ warna hipsometri hijau -> merah
STOP = [(0, "#3E9B58"), (150, "#6DB45A"), (400, "#A9CC5E"), (800, "#E2D96A"), (1300, "#EDB04F"),
        (1900, "#E27A3E"), (2500, "#CC4A35"), (3100, "#9E2F2C")]
hx = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
xs = np.array([s[0] for s in STOP], np.float32)
warna = np.zeros(Z.shape + (3,), np.float32)
for k in range(3):
    warna[..., k] = np.interp(Z, xs, np.array([hx(s[1])[k] for s in STOP], np.float32))
warna *= (0.52 + 0.62 * bayang)[..., None]

# laut: gradasi dari pantai ke laut lepas
darat = Z > 0.5
mem = gdal.GetDriverByName("MEM").Create("", TW, TH, 1, gdal.GDT_Byte)
mem.GetRasterBand(1).WriteArray(darat.astype(np.uint8))
jar = gdal.GetDriverByName("MEM").Create("", TW, TH, 1, gdal.GDT_Float32)
gdal.ComputeProximity(mem.GetRasterBand(1), jar.GetRasterBand(1), ["VALUES=1", "DISTUNITS=PIXEL"])
t = np.clip(jar.GetRasterBand(1).ReadAsArray() / 40.0, 0, 1)[..., None]
laut = (1 - t) * np.array(hx("#CDEFF0"), np.float32) + t * np.array(hx("#86C7D3"), np.float32)
warna = np.where(darat[..., None], warna, laut)

# luar Sulawesi Barat dipudarkan agar Sulbar menonjol
srs = osr.SpatialReference(); srs.ImportFromEPSG(4326)
def rasterisasi(lebar, tinggi, atribut=None):
    opsi = dict(outputBounds=(LON0, LAT0, LON1, LAT1), width=lebar, height=tinggi, outputType=gdal.GDT_Byte,
                initValues=[0], format="MEM", layers=["kabupaten_sulbar"], allTouched=False)
    if atribut:
        opsi["attribute"] = atribut
    else:
        opsi["burnValues"] = [1]
    ds = gdal.Rasterize("", VEKTOR, **opsi)
    a = ds.GetRasterBand(1).ReadAsArray()
    ds = None
    return a
sulbar = rasterisasi(TW, TH) == 1
abu = warna.mean(axis=2, keepdims=True)
pudar = (warna * 0.62 + abu * 0.38) * 0.78 + 236 * 0.22
warna = np.where((darat & ~sulbar)[..., None], pudar, warna)
warna = np.clip(warna, 0, 255).astype(np.uint8)

# ------------------------------------------------------------------ garis: batas kabupaten, batas provinsi, sungai
rgb = np.ascontiguousarray(warna)
img = QImage(rgb.data, TW, TH, 3 * TW, QImage.Format_RGB888).copy()
px = lambda lon: (lon - LON0) / (LON1 - LON0) * TW
py = lambda lat: (LAT1 - lat) / (LAT1 - LAT0) * TH
def jalur(g):
    p = QPainterPath()
    def garis(gg, tutup):
        pts = gg.GetPoints() or []
        if len(pts) < 2:
            return
        p.moveTo(QPointF(px(pts[0][0]), py(pts[0][1])))
        for q in pts[1:]:
            p.lineTo(QPointF(px(q[0]), py(q[1])))
        if tutup:
            p.closeSubpath()
    def jalan(gg):
        t_ = ogr.GT_Flatten(gg.GetGeometryType())
        if t_ in (ogr.wkbLineString, ogr.wkbLinearRing):
            garis(gg, False)
        elif t_ == ogr.wkbPolygon:
            for i in range(gg.GetGeometryCount()):
                garis(gg.GetGeometryRef(i), True)
        else:
            for i in range(gg.GetGeometryCount()):
                jalan(gg.GetGeometryRef(i))
    jalan(g)
    return p

v = ogr.Open(VEKTOR)
kab_geom, kab_nama = [], []
for f in v.GetLayerByName("kabupaten_sulbar"):
    kab_geom.append(f.GetGeometryRef().Clone())
    kab_nama.append(f.GetField("kabupaten"))
uni = kab_geom[0]
for g in kab_geom[1:]:
    uni = uni.Union(g)

pt = QPainter(img)
pt.setRenderHint(QPainter.Antialiasing)
# sungai (hanya di dalam Sulbar)
osm = json.load(open(os.path.join(TMP, "osm_sulbar.json"), encoding="utf-8"))
pt.setClipPath(jalur(uni))
pt.setPen(QPen(QColor(46, 120, 190, 215), 2.0, Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin))
per_nama = {}
for el in osm.get("elements", []):
    if el.get("type") == "way" and "geometry" in el:
        ln = ogr.Geometry(ogr.wkbLineString)
        for q in el["geometry"]:
            ln.AddPoint_2D(q["lon"], q["lat"])
        per_nama.setdefault(el.get("tags", {}).get("name") or el["id"], ogr.Geometry(ogr.wkbMultiLineString)).AddGeometry(ln)
for g in per_nama.values():
    if g.Length() > 0.08:
        pt.drawPath(jalur(g.SimplifyPreserveTopology(0.0015)))
pt.setClipping(False)
# batas kabupaten (putih putus-putus) dan provinsi (gelap)
pena = QPen(QColor(255, 255, 255, 235), 2.4, Qt.DashLine, Qt.RoundCap, Qt.RoundJoin)
pena.setDashPattern([4, 2.5])
pt.setPen(pena)
for g in kab_geom:
    pt.drawPath(jalur(g.SimplifyPreserveTopology(0.002)))
pt.setPen(QPen(QColor(31, 35, 40, 220), 3.2, Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin))
pt.drawPath(jalur(uni.Boundary().SimplifyPreserveTopology(0.002)))
pt.end()
tex = os.path.join(WEB, "assets", "geo", "relief_sulbar.jpg")
img.save(tex, "JPG", 86)
print("tekstur", tex, os.path.getsize(tex))

# ------------------------------------------------------------------ grid ketinggian & kabupaten
tinggi = np.clip(np.round(Zg), 0, 65535).astype("<u2")
mem2 = ogr.GetDriverByName("Memory").CreateDataSource("")
lk = mem2.CreateLayer("kab", srs, ogr.wkbMultiPolygon)
lk.CreateField(ogr.FieldDefn("idx", ogr.OFTInteger))
for i, g in enumerate(kab_geom):
    f = ogr.Feature(lk.GetLayerDefn())
    f.SetField("idx", i + 1)
    f.SetGeometry(g)
    lk.CreateFeature(f)
ras = gdal.GetDriverByName("MEM").Create("", GW, GH, 1, gdal.GDT_Byte)
ras.SetGeoTransform((LON0, (LON1 - LON0) / GW, 0, LAT1, 0, -(LAT1 - LAT0) / GH))
ras.SetProjection(srs.ExportToWkt())
gdal.RasterizeLayer(ras, [1], lk, options=["ATTRIBUTE=idx"])
kab_grid = ras.GetRasterBand(1).ReadAsArray().astype(np.uint8)

label = []
for g, n in zip(kab_geom, kab_nama):
    bag = [g.GetGeometryRef(i) for i in range(g.GetGeometryCount())] if ogr.GT_Flatten(g.GetGeometryType()) == ogr.wkbMultiPolygon else [g]
    c = max(bag, key=lambda x: x.GetArea()).PointOnSurface()
    label.append({"nama": n, "lon": round(c.GetX(), 4), "lat": round(c.GetY(), 4)})
IBUKOTA = {"mamuju": "Mamuju", "majene": "Majene", "polewali": "Polewali", "mamasa": "Mamasa", "pasangkayu": "Pasangkayu", "tobadak": "Tobadak"}
kota = {}
for el in osm.get("elements", []):
    k = (el.get("tags", {}).get("name") or "").strip().lower()
    if el.get("type") == "node" and k in IBUKOTA and k not in kota:
        kota[k] = {"nama": IBUKOTA[k], "lon": round(el["lon"], 4), "lat": round(el["lat"], 4), "prov": k == "mamuju"}

def tempat(lon, lat, perlu_darat):
    """geser ke piksel terdekat yang memang darat/laut agar label tidak salah tempat"""
    c = int((lon - LON0) / (LON1 - LON0) * (GW - 1)); r = int((LAT1 - lat) / (LAT1 - LAT0) * (GH - 1))
    ok = (Zg > 1) if perlu_darat else (Zg <= 0.5)
    yy, xx = np.nonzero(ok)
    if not len(xx):
        return None
    i = int(np.argmin((xx - c) ** 2 + (yy - r) ** 2))
    return round(LON0 + xx[i] / (GW - 1) * (LON1 - LON0), 3), round(LAT1 - yy[i] / (GH - 1) * (LAT1 - LAT0), 3)
wilayah = []
for t_, lon, lat, darat_ in [("SULAWESI SELATAN", 120.05, -4.25, True), ("SULAWESI TENGAH", 120.45, -1.05, True),
                             ("SULAWESI TENGGARA", 122.2, -4.0, True), ("GORONTALO", 122.6, 0.72, True), ("LAUT SULAWESI", 120.2, 1.75, False),
                             ("KALIMANTAN TIMUR", 116.1, -1.2, True), ("SELAT MAKASSAR", 117.95, -2.55, False),
                             ("TELUK BONE", 120.95, -4.3, False), ("TELUK TOMINI", 121.6, -0.25, False)]:
    p_ = tempat(lon, lat, darat_)
    if p_ and abs(p_[0] - lon) < 0.6 and abs(p_[1] - lat) < 0.6:
        wilayah.append({"t": t_, "lon": p_[0], "lat": p_[1], "jenis": "prov" if darat_ else "laut"})
print("label wilayah", [w["t"] for w in wilayah])
lautJauh = hx("#86C7D3")

hasil = {
    "w": GW, "h": GH, "lon0": LON0, "lon1": LON1, "lat0": LAT0, "lat1": LAT1, "maks": int(Zg.max()),
    "tinggi": base64.b64encode(tinggi.tobytes()).decode(), "kab": base64.b64encode(kab_grid.tobytes()).decode(),
    "kabNama": kab_nama, "label": label, "kota": list(kota.values()),
    "stop": STOP, "tekstur": "assets/geo/relief_sulbar.jpg", "wilayah": wilayah, "lautJauh": "#%02X%02X%02X" % tuple(lautJauh),
    "pusat": {"lon": 119.25, "lat": -2.3},
    "sumber": "DEM Copernicus GLO-90 · batas BIG · sungai & kota © OpenStreetMap",
}
out = os.path.join(WEB, "assets", "geo", "hero3d.json")
with open(out, "w", encoding="utf-8") as fh:
    json.dump(hasil, fh, separators=(",", ":"), ensure_ascii=False)
print("selesai", out, os.path.getsize(out), "kota", list(kota))
