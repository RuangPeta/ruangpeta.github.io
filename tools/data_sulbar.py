# -*- coding: utf-8 -*-
"""Data "peta hidup" hero skala Provinsi Sulawesi Barat -> assets/geo/hero_sulbar.json

Sumber: Copernicus DEM GLO-90 (© DLR e.V. 2010-2014 & © Airbus Defence and Space GmbH 2014-2018, Copernicus/ESA),
batas kabupaten (vektor.gpkg), sungai & kota © OpenStreetMap contributors (Overpass API).

  "C:/Program Files/QGIS 3.22.9/bin/python-qgis-ltr.bat" data_sulbar.py   (dari folder tools)
"""
import os, json, math, urllib.request, urllib.parse
import numpy as np
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
gdal.SetConfigOption("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
gdal.SetConfigOption("GDAL_HTTP_TIMEOUT", "60")
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(WEB, "tools", "_cache")
os.makedirs(TMP, exist_ok=True)
VEKTOR = "E:/Ruang Peta/hasil/peta tematik/data/vektor.gpkg"

LON0, LON1, LAT0, LAT1 = 117.6, 120.6, -3.8, -0.7      # bingkai (barat, timur, selatan, utara)
RES = 0.005
VW = 800.0
VH = round(VW * (LAT1 - LAT0) / (LON1 - LON0), 1)
sx = lambda lon: (lon - LON0) / (LON1 - LON0) * VW
sy = lambda lat: (LAT1 - lat) / (LAT1 - LAT0) * VH

# ------------------------------------------------------------------ DEM Copernicus 90 m
dem_tif = os.path.join(TMP, "dem_sulbar.tif")
if not os.path.exists(dem_tif):
    ubin = []
    for la in range(1, 5):
        for lo in (118, 119, 120):
            u = f"/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/Copernicus_DSM_COG_30_S{la:02d}_00_E{lo}_00_DEM/Copernicus_DSM_COG_30_S{la:02d}_00_E{lo}_00_DEM.tif"
            try:
                gdal.Open(u)
                ubin.append(u)
            except Exception:
                print("ubin tidak ada (laut):", la, lo)
    vrt = gdal.BuildVRT(os.path.join(TMP, "dem.vrt"), ubin)
    vrt = None
    gdal.Warp(dem_tif, os.path.join(TMP, "dem.vrt"), outputBounds=(LON0, LAT0, LON1, LAT1), xRes=RES, yRes=RES,
              resampleAlg="average", dstNodata=-9999, creationOptions=["COMPRESS=DEFLATE"])
ds = gdal.Open(dem_tif)
Z = ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
Z[(Z < -100) | np.isnan(Z)] = 0
print("DEM", Z.shape, float(Z.max()))

def halus(a, n=2):
    for _ in range(n):
        p = np.pad(a, 1, mode="edge")
        a = (p[:-2, :-2] + 2 * p[:-2, 1:-1] + p[:-2, 2:] + 2 * p[1:-1, :-2] + 4 * p[1:-1, 1:-1] + 2 * p[1:-1, 2:] +
             p[2:, :-2] + 2 * p[2:, 1:-1] + p[2:, 2:]) / 16.0
    return a

Zs = halus(Z, 2)
mem = gdal.GetDriverByName("MEM").Create("", Z.shape[1], Z.shape[0], 1, gdal.GDT_Float32)
mem.SetGeoTransform(ds.GetGeoTransform())
mem.SetProjection(ds.GetProjection())
mem.GetRasterBand(1).WriteArray(Zs)
srs = osr.SpatialReference(); srs.ImportFromEPSG(4326)
srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
mds = ogr.GetDriverByName("Memory").CreateDataSource("")


def path_d(g, tol):
    g = g.SimplifyPreserveTopology(tol) if tol else g
    out = []
    def garis(gg, tutup=False):
        pts = gg.GetPoints() or []
        if len(pts) < 2:
            return
        s = "M" + " L".join(f"{sx(p[0]):.1f} {sy(p[1]):.1f}" for p in pts)
        out.append(s + ("Z" if tutup else ""))
    def jalan(gg):
        t = ogr.GT_Flatten(gg.GetGeometryType())
        if t in (ogr.wkbLineString, ogr.wkbLinearRing):
            garis(gg)
        elif t == ogr.wkbPolygon:
            for i in range(gg.GetGeometryCount()):
                garis(gg.GetGeometryRef(i), True)
        else:
            for i in range(gg.GetGeometryCount()):
                jalan(gg.GetGeometryRef(i))
    jalan(g)
    return " ".join(out)


bingkai = ogr.CreateGeometryFromWkt(f"POLYGON(({LON0} {LAT0},{LON1} {LAT0},{LON1} {LAT1},{LON0} {LAT1},{LON0} {LAT0}))")

# ------------------------------------------------------------------ kontur
kl = mds.CreateLayer("kontur", srs, ogr.wkbLineString)
kl.CreateField(ogr.FieldDefn("id", ogr.OFTInteger))
kl.CreateField(ogr.FieldDefn("elev", ogr.OFTReal))
gdal.ContourGenerate(mem.GetRasterBand(1), 250.0, 0.0, [], 0, 0, kl, 0, 1)
kontur = []
for f in kl:
    e = f.GetField("elev")
    g = f.GetGeometryRef()
    if e <= 0 or g.Length() < 0.06:
        continue
    kontur.append({"d": path_d(g, 0.006), "e": int(e), "m": int(e) % 1000 == 0})
print("kontur", len(kontur))

# ------------------------------------------------------------------ daratan (garis pantai)
mask = (Zs > 1.0).astype(np.uint8)
mm = gdal.GetDriverByName("MEM").Create("", mask.shape[1], mask.shape[0], 1, gdal.GDT_Byte)
mm.SetGeoTransform(ds.GetGeoTransform())
mm.GetRasterBand(1).WriteArray(mask)
dl = mds.CreateLayer("darat", srs, ogr.wkbPolygon)
dl.CreateField(ogr.FieldDefn("v", ogr.OFTInteger))
gdal.Polygonize(mm.GetRasterBand(1), mm.GetRasterBand(1), dl, 0)
darat = []
for f in dl:
    g = f.GetGeometryRef()
    if f.GetField("v") == 1 and g.GetArea() > 0.002:
        darat.append(path_d(g, 0.004))
print("pulau/daratan", len(darat))

# ------------------------------------------------------------------ kabupaten Sulawesi Barat
v = ogr.Open(VEKTOR)
kab = []
for f in v.GetLayerByName("kabupaten_sulbar"):
    g = f.GetGeometryRef().Clone().Intersection(bingkai)
    if g is None or g.IsEmpty():
        continue
    # buang pulau-pulau kecil jauh di barat (Balabalakang) dari label, tetap digambar bila di dalam bingkai
    terbesar = max((g.GetGeometryRef(i) for i in range(g.GetGeometryCount())), key=lambda x: x.GetArea()) \
        if ogr.GT_Flatten(g.GetGeometryType()) == ogr.wkbMultiPolygon else g
    c = terbesar.PointOnSurface()
    kab.append({"nama": f.GetField("kabupaten"), "d": path_d(g, 0.003), "lx": round(sx(c.GetX()), 1), "ly": round(sy(c.GetY()), 1)})
print("kabupaten", [k["nama"] for k in kab])

# ------------------------------------------------------------------ sungai & kota (OpenStreetMap)
osm_json = os.path.join(TMP, "osm_sulbar.json")
if not os.path.exists(osm_json):
    q = f"""[out:json][timeout:180];
(way["waterway"="river"]({LAT0},{118.4},{LAT1},{LON1});
 node["place"~"^(city|town)$"]({LAT0},{118.4},{LAT1},{LON1}););
out geom;"""
    data = urllib.parse.urlencode({"data": q}).encode()
    isi = None
    for ep in ("https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter",
               "https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"):
        try:
            req = urllib.request.Request(ep, data=data, headers={"User-Agent": "ruang-peta-website/1.0"})
            with urllib.request.urlopen(req, timeout=240) as r:
                isi = r.read()
            print("OSM dari", ep, len(isi))
            break
        except Exception as e:
            print("Overpass gagal:", ep, e)
    if isi is None:
        raise SystemExit("Overpass tidak bisa dihubungi")
    with open(osm_json, "wb") as fh:
        fh.write(isi)
osm = json.load(open(osm_json, encoding="utf-8"))
sulbar = ogr.Geometry(ogr.wkbMultiPolygon)
for f in v.GetLayerByName("kabupaten_sulbar"):
    g = f.GetGeometryRef()
    for i in range(g.GetGeometryCount()) if ogr.GT_Flatten(g.GetGeometryType()) == ogr.wkbMultiPolygon else [None]:
        sulbar.AddGeometry(g.GetGeometryRef(i).Clone() if i is not None else g.Clone())
sulbar = sulbar.UnionCascaded()
sulbar_buf = sulbar.Buffer(0.05)

per_nama = {}
for el in osm.get("elements", []):
    if el.get("type") != "way" or "geometry" not in el:
        continue
    ln = ogr.Geometry(ogr.wkbLineString)
    for p in el["geometry"]:
        ln.AddPoint_2D(p["lon"], p["lat"])
    nama = el.get("tags", {}).get("name") or f"tanpa-nama-{el['id']}"
    per_nama.setdefault(nama, ogr.Geometry(ogr.wkbMultiLineString)).AddGeometry(ln)
sungai = []
for nama, g in per_nama.items():
    g = g.Intersection(sulbar_buf)
    if g is None or g.IsEmpty() or g.Length() < 0.12:
        continue
    sungai.append((g.Length(), nama, path_d(g, 0.003)))
sungai.sort(reverse=True)
sungai = sungai[:30]
print("sungai", [(n, round(l, 2)) for l, n, _ in sungai[:12]])

IBUKOTA = {"mamuju": "Mamuju", "majene": "Majene", "polewali": "Polewali", "mamasa": "Mamasa",
           "pasangkayu": "Pasangkayu", "tobadak": "Tobadak"}
kota = {}
for el in osm.get("elements", []):
    if el.get("type") != "node":
        continue
    nm = (el.get("tags", {}).get("name") or "").strip()
    k = nm.lower()
    if k in IBUKOTA and k not in kota:
        kota[k] = {"nama": IBUKOTA[k], "x": round(sx(el["lon"]), 1), "y": round(sy(el["lat"]), 1),
                   "prov": k == "mamuju"}
print("kota", list(kota))

lebar_m = (LON1 - LON0) * 111320 * math.cos(math.radians((LAT0 + LAT1) / 2))
hero = {
    "vw": VW, "vh": VH, "lebar_m": round(lebar_m), "lonlat": {"kiri_atas": [LON0, LAT1], "kanan_bawah": [LON1, LAT0]},
    "darat": darat, "kontur": kontur, "kabupaten": kab, "sungai": [d for _, _, d in sungai], "kota": list(kota.values()),
    "label": [{"t": "SELAT MAKASSAR", "x": round(sx(118.05), 1), "y": round(sy(-2.25), 1), "laut": True},
              {"t": "SULAWESI SELATAN", "x": round(sx(119.95), 1), "y": round(sy(-3.62), 1)},
              {"t": "SULAWESI TENGAH", "x": round(sx(120.05), 1), "y": round(sy(-1.05), 1)}],
    "sumber": "DEM Copernicus GLO-90 · batas BIG · sungai & kota © OpenStreetMap",
}
out = os.path.join(WEB, "assets", "geo", "hero_sulbar.json")
with open(out, "w", encoding="utf-8") as fh:
    json.dump(hero, fh, separators=(",", ":"), ensure_ascii=False)
print("selesai", out, os.path.getsize(out))
