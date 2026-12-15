# -*- coding: utf-8 -*-
"""Data untuk website: katalog dari Excel -> JSON, dan peta hero (kontur asli Pamboborang) -> JSON.

  "C:/Program Files/QGIS 3.22.9/bin/python-qgis-ltr.bat" data_web.py   (dari folder tools)
"""
import json, math, zipfile, os
import xml.etree.ElementTree as ET
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
BASE = "E:/Ruang Peta"
WEB = BASE + "/website"
D = BASE + "/hasil/peta tematik/data"

# ------------------------------------------------------------------ katalog Excel
M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
z = zipfile.ZipFile(BASE + "/peta yang hrus dibuat/Katalog_Jenis_Peta_Non_Tematik.xlsx")
rows = []
for row in ET.fromstring(z.read("xl/worksheets/sheet2.xml")).iter(M + "row"):
    vals = []
    for c in row.findall(M + "c"):
        isv, v = c.find(M + "is"), c.find(M + "v")
        vals.append("".join(t.text or "" for t in isv.iter(M + "t")) if isv is not None else (v.text if v is not None else ""))
    rows.append(vals)
head = rows[2]
katalog = []
for r in rows[3:]:
    if not r or not r[0].strip().isdigit():
        continue
    d = dict(zip(head, r))
    katalog.append({
        "no": int(d["No"]), "kelompok": d["Kelompok"], "nama": d["Jenis Peta"],
        "fungsi": d["Fungsi / Kegunaan"], "skala": d["Skala Umum"], "data": d["Data & Sumber Data"],
        "isi": d["Isi / Elemen Utama Peta"], "software": d["Software"], "kesulitan": d["Kesulitan"],
        "catatan": d.get("Catatan", "")})
with open(WEB + "/tools/katalog_nontematik.json", "w", encoding="utf-8") as f:
    json.dump(katalog, f, indent=1, ensure_ascii=False)
print("katalog", len(katalog), head)

# ------------------------------------------------------------------ peta hero
dem = gdal.Open(D + "/dem5.tif")
ds_desa = ogr.Open(D + "/desa_pamboborang_utm.gpkg")
dx0, dx1, dy0, dy1 = ds_desa.GetLayer(0).GetExtent()
pad = 700
X0, X1, Y0, Y1 = dx0 - pad, dx1 + pad, dy0 - pad, dy1 + pad
W = X1 - X0
H = Y1 - Y0
VW = 800.0
VH = round(VW * H / W, 1)


def sx(x):
    return (x - X0) / W * VW


def sy(y):
    return (Y1 - y) / H * VH


def path_d(geom, tol):
    g = geom.SimplifyPreserveTopology(tol)
    parts = []
    def garis(gg):
        pts = gg.GetPoints()
        if not pts or len(pts) < 2:
            return
        s = "M" + " L".join(f"{sx(p[0]):.1f} {sy(p[1]):.1f}" for p in pts)
        parts.append(s)
    t = g.GetGeometryType()
    if g.GetGeometryCount() and ogr.GT_Flatten(t) in (ogr.wkbMultiLineString, ogr.wkbPolygon, ogr.wkbMultiPolygon):
        for i in range(g.GetGeometryCount()):
            sub = g.GetGeometryRef(i)
            if sub.GetGeometryCount():
                for j in range(sub.GetGeometryCount()):
                    garis(sub.GetGeometryRef(j))
            else:
                garis(sub)
    else:
        garis(g)
    return " ".join(parts)


bbox = ogr.CreateGeometryFromWkt(f"POLYGON(({X0} {Y0},{X1} {Y0},{X1} {Y1},{X0} {Y1},{X0} {Y0}))")
mem = ogr.GetDriverByName("Memory").CreateDataSource("")
srs = osr.SpatialReference()
srs.ImportFromEPSG(32750)
lyr = mem.CreateLayer("kontur", srs, ogr.wkbLineString)
lyr.CreateField(ogr.FieldDefn("id", ogr.OFTInteger))
lyr.CreateField(ogr.FieldDefn("elev", ogr.OFTReal))
gdal.ContourGenerate(dem.GetRasterBand(1), 20.0, 0.0, [], 0, 0, lyr, 0, 1)
kontur = []
for f in lyr:
    g = f.GetGeometryRef().Intersection(bbox)
    if g is None or g.IsEmpty() or g.Length() < 250:
        continue
    e = f.GetField("elev")
    if e <= 0:
        continue
    kontur.append({"d": path_d(g, 9), "e": int(e), "m": int(e) % 100 == 0})

ds_s = ogr.Open(D + "/sungai_utm.gpkg")
sungai = []
for f in ds_s.GetLayer(0):
    g = f.GetGeometryRef().Intersection(bbox)
    if g and not g.IsEmpty() and g.Length() > 150:
        sungai.append(path_d(g, 5))
ld = ds_desa.GetLayer(0)
ld.ResetReading()
f_desa = ld.GetNextFeature()
desa = path_d(f_desa.GetGeometryRef().Boundary(), 4)

# titik fasilitas (WGS84 -> UTM)
src = osr.SpatialReference(); src.ImportFromEPSG(4326)
src.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr = osr.CoordinateTransformation(src, srs)
inv = osr.CoordinateTransformation(srs, src)
ds_t = ogr.Open(D + "/../data/vektor.gpkg") or ogr.Open(D + "/vektor.gpkg")
poi = []
for f in ds_t.GetLayerByName("titik_lokasi"):
    p = f.GetGeometryRef()
    x, y, _ = tr.TransformPoint(p.GetX(), p.GetY())
    poi.append({"x": round(sx(x), 1), "y": round(sy(y), 1), "nama": f.GetField("nama"), "kat": f.GetField("kategori")})
sudut = {k: inv.TransformPoint(x, y)[:2] for k, (x, y) in {"kiri_atas": (X0, Y1), "kanan_bawah": (X1, Y0)}.items()}
hero = {"vw": VW, "vh": VH, "lebar_m": round(W), "kontur": kontur, "sungai": sungai, "desa": desa, "poi": poi,
        "lonlat": {k: [round(v[0], 6), round(v[1], 6)] for k, v in sudut.items()}}
with open(WEB + "/assets/geo/hero.json", "w", encoding="utf-8") as f:
    json.dump(hero, f, separators=(",", ":"), ensure_ascii=False)
print("hero", VW, VH, len(kontur), len(sungai), len(poi), os.path.getsize(WEB + "/assets/geo/hero.json"))
