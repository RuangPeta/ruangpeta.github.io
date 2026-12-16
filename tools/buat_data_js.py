# -*- coding: utf-8 -*-
"""Tulis assets/js/data.js (katalog, layout, portofolio) dan assets/js/geo.js (GeoJSON + hero).
Disimpan sebagai .js agar website tetap jalan walau dibuka langsung dari file (tanpa server).

  python buat_data_js.py      (dari folder tools; cukup Python standar)
"""
import json, os

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(WEB, "tools")
man = json.load(open(os.path.join(T, "manifest_gambar.json"), encoding="utf-8"))
kat39 = json.load(open(os.path.join(T, "katalog_nontematik.json"), encoding="utf-8"))

KATEGORI = [
    {"id": "tematik", "nama": "Peta Tematik", "ikon": "layers", "warna": "#2E8C82",
     "ringkas": "Lereng, tutupan lahan, kepadatan penduduk, fasilitas, jenis tanah, DAS, dan tema lain."},
    {"id": "bencana", "nama": "Peta Kebencanaan", "ikon": "alert", "warna": "#D9735B",
     "ringkas": "Rawan longsor, banjir, tsunami, gempa, karhutla, jalur evakuasi, dan risiko bencana."},
    {"id": "dasar", "nama": "Dasar, Topografi & Administrasi", "ikon": "mountain", "warna": "#6C8E4E",
     "ringkas": "Rupabumi, topografi, kontur, relief, administrasi, lokasi, dan indeks lembar."},
    {"id": "teknik", "nama": "Teknik & Rekayasa", "ikon": "ruler", "warna": "#5E6B7A",
     "ringkas": "Peta situasi, topografi skala besar, site plan, trase, dan profil memanjang."},
    {"id": "kadaster", "nama": "Kadaster & Batas Wilayah", "ikon": "grid", "warna": "#A0794F",
     "ringkas": "Bidang tanah/persil, peta dasar pendaftaran, blok PBB, dan batas desa."},
    {"id": "citra", "nama": "Citra & Model Ketinggian", "ikon": "satellite", "warna": "#4F7CAC",
     "ringkas": "Citra satelit, komposit Sentinel-2, foto udara drone, dan DEM/DSM/DTM."},
    {"id": "navigasi", "nama": "Navigasi & Rute", "ikon": "route", "warna": "#C08A3E",
     "ringkas": "Peta rute, jalur pendakian, navigasi laut/udara, dan diagram transportasi."},
    {"id": "laut", "nama": "Kelautan & Pesisir", "ikon": "waves", "warna": "#3C8DAA",
     "ringkas": "Batimetri, lingkungan pantai (LPI), dan lingkungan laut (LLN)."},
    {"id": "digital", "nama": "Digital, Interaktif & Atlas", "ikon": "monitor", "warna": "#7467B0",
     "ringkas": "Peta web interaktif, StoryMap, peta 3D, dan atlas kumpulan peta."},
    {"id": "ilustratif", "nama": "Ilustratif & Artistik", "ikon": "brush", "warna": "#C7668A",
     "ringkas": "Peta ilustrasi, poster peta, peta wisata, dan peta isometrik."},
    {"id": "sketsa", "nama": "Sketsa, Partisipatif & Denah", "ikon": "pencil", "warna": "#8A7B6A",
     "ringkas": "Peta sketsa, pemetaan partisipatif warga, dan denah kawasan."},
]
KEL = {"1": "dasar", "2": "teknik", "3": "kadaster", "4": "citra", "5": "navigasi", "6": "laut",
       "7": "digital", "8": "ilustratif", "9": "sketsa"}

tm = {i + 1: d["file"] for i, d in enumerate(man["tematik"])}
TEMATIK = [
    ("tematik", "Peta Kemiringan Lereng", "Kelas kemiringan lereng dari DEM beserta luas tiap kelas, untuk perencanaan lahan, konservasi, dan analisis tapak.",
     "1:10.000 - 1:50.000", "DEMNAS (BIG), SRTM", "Kelas lereng (%), luas per kelas, sungai, jalan, batas wilayah", "QGIS, ArcGIS Pro", "Mudah", tm[1]),
    ("tematik", "Peta Tutupan / Penggunaan Lahan", "Sebaran permukiman, perkebunan, pertanian, belukar, hutan, dan lahan terbuka.",
     "1:10.000 - 1:50.000", "Citra Sentinel-2 / resolusi tinggi, digitasi, KLHK", "Kelas tutupan lahan, luas, batas wilayah", "QGIS, ArcGIS Pro, Google Earth Engine", "Sedang", tm[2]),
    ("tematik", "Peta Sebaran Fasilitas Umum", "Lokasi sekolah, rumah ibadah, kesehatan, kantor, dan fasilitas lain lengkap dengan nama dan simbol.",
     "1:5.000 - 1:25.000", "Survei GPS lapangan, OpenStreetMap, data desa", "Titik fasilitas bersimbol, label nama, jalan, batas", "QGIS, ArcGIS", "Mudah", tm[3]),
    ("tematik", "Peta Kepadatan Penduduk", "Gradasi warna kepadatan penduduk per desa atau kecamatan dari data statistik.",
     "1:25.000 - 1:250.000", "BPS (Kecamatan/Kabupaten Dalam Angka), batas administrasi", "Kelas kepadatan (jiwa/km²), diagram, tabel", "QGIS, ArcGIS", "Mudah", None),
    ("tematik", "Peta Jenis Tanah", "Sebaran jenis tanah untuk kajian pertanian, kesesuaian lahan, dan perencanaan wilayah.",
     "1:50.000 - 1:250.000", "Peta tanah BBSDLP Kementan, FAO", "Satuan tanah, legenda jenis tanah, batas", "QGIS, ArcGIS", "Sedang", None),
    ("tematik", "Peta Curah Hujan (Isohyet)", "Pola curah hujan tahunan atau bulanan dari data stasiun maupun satelit.",
     "1:50.000 - 1:250.000", "BMKG, CHIRPS", "Kelas curah hujan, garis isohyet, stasiun", "QGIS, ArcGIS", "Sedang", None),
    ("tematik", "Peta Daerah Aliran Sungai (DAS)", "Batas DAS dan sub-DAS, jaringan sungai, serta orde sungai hasil olah DEM.",
     "1:25.000 - 1:100.000", "DEMNAS, data sungai RBI", "Batas DAS, sungai berorde, outlet", "QGIS (GRASS/SAGA), ArcGIS Hydro", "Sedang", None),
    ("tematik", "Peta Kesesuaian Lahan", "Overlay faktor fisik untuk menilai kelayakan lahan bagi komoditas, permukiman, atau kegiatan tertentu.",
     "1:25.000 - 1:100.000", "Lereng, tanah, iklim, tutupan lahan", "Kelas kesesuaian (S1-N), luas, faktor pembatas", "QGIS, ArcGIS", "Sulit", None),
    ("tematik", "Peta Pola Ruang / Zonasi", "Penggambaran rencana pola ruang dan zonasi untuk dokumen perencanaan dan laporan.",
     "1:5.000 - 1:50.000", "Dokumen RTRW/RDTR, peta dasar", "Zona peruntukan, kode zona, batas", "QGIS, ArcGIS", "Sedang", None),
    ("bencana", "Peta Rawan Longsor", "Zonasi kerawanan gerakan tanah dari kemiringan lereng, tutupan lahan, jenis tanah, curah hujan, dan jarak sungai.",
     "1:10.000 - 1:50.000", "DEMNAS, tutupan lahan, data tanah & hujan; acuan PVMBG", "Kelas kerawanan, luas, jalan & permukiman terdampak", "QGIS, ArcGIS Pro", "Sedang", tm[4]),
    ("bencana", "Peta Rawan Banjir", "Zonasi daerah berpotensi tergenang dari ketinggian, kelandaian, jarak sungai, dan riwayat kejadian.",
     "1:10.000 - 1:50.000", "DEMNAS, jaringan sungai, data kejadian BNPB/BPBD", "Kelas kerawanan, luas, sungai, permukiman", "QGIS, ArcGIS Pro", "Sedang", tm[5]),
    ("bencana", "Peta Rawan Tsunami", "Zona genangan pesisir berdasarkan ketinggian dan jarak dari garis pantai.",
     "1:10.000 - 1:50.000", "DEMNAS, BATNAS, garis pantai", "Zona genangan, garis pantai, permukiman pesisir", "QGIS, ArcGIS Pro", "Sulit", None),
    ("bencana", "Peta Jalur Evakuasi & Titik Kumpul", "Rute evakuasi, titik kumpul, dan shelter untuk desa, sekolah, atau kawasan.",
     "1:2.500 - 1:25.000", "Jaringan jalan, survei lapangan, peta rawan", "Rute evakuasi, arah panah, titik kumpul, shelter", "QGIS, Illustrator", "Mudah", None),
    ("bencana", "Peta Bahaya Gempa Bumi", "Sebaran sesar aktif, episentrum gempa historis, dan zona guncangan.",
     "1:50.000 - 1:1.000.000", "PuSGeN, BMKG, USGS", "Sesar, episentrum, kelas bahaya", "QGIS, ArcGIS", "Sedang", None),
    ("bencana", "Peta Rawan Kebakaran Hutan & Lahan", "Titik panas (hotspot) dan zona rawan karhutla dari data satelit dan tutupan lahan.",
     "1:25.000 - 1:250.000", "NASA FIRMS, tutupan lahan, sebaran gambut", "Hotspot, kelas kerawanan, tutupan lahan", "QGIS, Google Earth Engine", "Sedang", None),
    ("bencana", "Peta Rawan Kekeringan", "Daerah berpotensi kekeringan dari curah hujan, jenis tanah, dan tutupan lahan.",
     "1:25.000 - 1:250.000", "CHIRPS/BMKG, data tanah, tutupan lahan", "Kelas kerawanan, luas, desa terdampak", "QGIS, ArcGIS", "Sedang", None),
    ("bencana", "Peta Risiko Bencana Multi-Ancaman", "Gabungan bahaya, kerentanan, dan kapasitas wilayah untuk kajian risiko bencana.",
     "1:25.000 - 1:250.000", "Peta bahaya, data penduduk & aset; acuan Perka BNPB No. 2/2012", "Kelas risiko, indeks, tabel rekap", "QGIS, ArcGIS Pro", "Sulit", None),
]
nt = {int(d["file"][:2]): d["file"] for d in man["nontematik"]}

katalog = []
for i, (k, nama, fungsi, skala, data, isi, sw, kes, contoh) in enumerate(TEMATIK, start=1):
    katalog.append({"id": f"{k}-{i:02d}", "kat": k, "nama": nama, "fungsi": fungsi, "skala": skala,
                    "data": data, "isi": isi, "software": sw, "kesulitan": kes, "contoh": contoh})
for r in kat39:
    katalog.append({"id": f"nt-{r['no']:02d}", "kat": KEL[r["kelompok"][0]], "nama": r["nama"],
                    "fungsi": r["fungsi"], "skala": r["skala"], "data": r["data"], "isi": r["isi"],
                    "software": r["software"], "kesulitan": r["kesulitan"], "contoh": nt.get(r["no"])})

L = {d["file"]: d for d in man["layout"] + man["estetik"] + man["rapi"]}
LAYOUT = [
    ("panel-kanan", "Panel Kanan Ruang Peta", "A4/A3 lanskap · peta besar, panel informasi kanan, inset ganda, legenda berisi luas.",
     tm[4], "Lanskap", ["Inset ganda", "Grid koordinat", "Legenda + luas"]),
    ("layout-0", "Peta Utama + Foto Samping", "Peta utama dengan deretan foto lokasi di kiri-kanan dan panel informasi.",
     "layout-0-peta-utama", "Lanskap", ["Foto lokasi", "QR peta", "Logo instansi"]),
    ("layout-1", "Foto Atas-Bawah + QR Ganda", "Foto lokasi berjajar di atas dan bawah peta, dua kode QR (kantor & peta online).",
     "layout-1-foto-atas-bawah-qr-ganda", "Lanskap", ["Foto atas-bawah", "QR ganda"]),
    ("layout-2", "Foto Keliling", "Foto lokasi mengelilingi peta: kiri, kanan, atas, dan bawah.",
     "layout-2-foto-kiri-kanan-atas-bawah", "Lanskap", ["Foto keliling", "QR peta"]),
    ("layout-3", "Lebar · Penggunaan Lahan", "Peta melebar dengan tutupan lahan, cocok untuk wilayah memanjang.",
     "layout-3-lebar-penggunaan-lahan", "Lanskap lebar", ["Tutupan lahan", "Foto atas-bawah"]),
    ("layout-4", "Peta Digital 16 Foto", "Peta citra dengan 16 foto lokasi, legenda lengkap tiap fasilitas.",
     "layout-4-peta-digital-16-foto", "Lanskap", ["16 foto", "Legenda per titik"]),
    ("layout-5", "Pita Judul Atas", "Judul membentang di pita atas, peta dan panel di bawahnya.",
     "layout-5-pita-judul-atas", "Lanskap", ["Pita judul", "Foto samping"]),
    ("layout-6", "Foto Kiri-Kanan", "Foto lokasi tersusun vertikal di sisi kiri dan kanan peta.",
     "layout-6-foto-kiri-kanan", "Lanskap", ["Foto kiri-kanan", "QR peta"]),
    ("layout-7", "Tiga Panel · Dokumentasi", "Peta, panel informasi, dan panel khusus foto kegiatan (cocok untuk KKN).",
     "layout-7-tiga-panel-jejak-kkn", "Lanskap lebar", ["Panel dokumentasi", "Foto kegiatan"]),
    ("layout-8", "Peta Tegak", "Orientasi potret dengan foto di atas dan bawah peta.",
     "layout-8-peta-tegak-foto-atas-bawah", "Potret", ["Potret", "Foto atas-bawah"]),
    ("estetik-1", "Estetik · Modern Gelap", "Latar gelap elegan, cocok untuk pajangan dan presentasi.",
     "estetik-1-modern-gelap", "Lanskap", ["Tema gelap", "Pajangan"]),
    ("estetik-2", "Estetik · Elegan Klasik", "Bingkai klasik dengan tipografi serif yang tenang.",
     "estetik-2-elegan-klasik", "Lanskap", ["Klasik", "Bingkai hias"]),
    ("estetik-3", "Estetik · Infografis Bersih", "Gaya infografis dengan grafik ringkas dan ruang lega.",
     "estetik-3-infografis-bersih", "Lanskap", ["Infografis", "Grafik"]),
    ("rapi", "Standar Rapi", "Tata letak standar laporan: peta, legenda, skala, inset, sumber data.",
     "peta-desa-pamboborang-rapi", "Lanskap", ["Laporan", "Standar kartografi"]),
]
layouts = [{"id": i, "nama": n, "desk": d, "img": img, "orientasi": o, "tag": t} for i, n, d, img, o, t in LAYOUT]

portofolio = []
for d in man["tematik"]:
    k = next(x for x in katalog if x["contoh"] == d["file"])
    portofolio.append({"img": d["file"], "judul": k["nama"] + " · Desa Pamboborang", "grup": "tematik",
                       "w": d["w"], "h": d["h"], "item": k["id"]})
for d in man["nontematik"]:
    k = next(x for x in katalog if x["contoh"] == d["file"])
    portofolio.append({"img": d["file"], "judul": d["asal"][3:].replace("_", " "), "grup": "nontematik",
                       "w": d["w"], "h": d["h"], "item": k["id"]})
for lay in layouts[1:]:
    d = L[lay["img"]]
    portofolio.append({"img": d["file"], "judul": "Layout · " + lay["nama"], "grup": "layout",
                       "w": d["w"], "h": d["h"], "layout": lay["id"]})
d = man["administrasi"][0]
portofolio.append({"img": d["file"], "judul": "Peta Administrasi Desa Pamboborang", "grup": "nontematik",
                   "w": d["w"], "h": d["h"], "item": "nt-05"})

# ------------------------------------------------------------------ harga bawaan (harga pasar 2025-2026)
# Acuan: paket freelance Fastwork (peta dasar Rp90-250 rb, administrasi mulai Rp115 rb, layout tambahan Rp35 rb),
# AFAYA Consultant (layout Rp100-400 rb, tematik kustom Rp300 rb-1 jt), Thinksphysics (Rp200-300 rb/peta standar).
# Semua harga bisa diubah pemilik lewat mode pemilik di website (disimpan ke assets/js/konfigurasi.js).
HARGA_TEMATIK = [175000, 200000, 150000, 150000, 175000, 200000, 250000, 450000, 300000,   # tematik-01..09
                 350000, 350000, 400000, 250000, 300000, 300000, 300000, 750000]           # bencana-10..17
HARGA_NT = {1: 250000, 2: 200000, 3: 125000, 4: 150000, 5: 115000, 6: 100000, 7: 100000,
            8: 350000, 9: 750000, 10: 500000, 11: 600000, 12: 150000,
            13: 300000, 14: 600000, 15: 300000, 16: 250000,
            17: 125000, 18: 200000, 19: 1500000, 20: 150000,
            21: 125000, 22: 500000, 23: 500000, 24: 250000, 25: 200000,
            26: 250000, 27: 300000, 28: 300000,
            29: 1000000, 30: 750000, 31: 1000000, 32: 1500000,
            33: 600000, 34: 250000, 35: 350000, 36: 800000,
            37: 100000, 38: 300000, 39: 150000}
for x in katalog:
    if x["id"].startswith("nt-"):
        x["harga"] = HARGA_NT[int(x["id"][3:])]
    else:
        x["harga"] = HARGA_TEMATIK[int(x["id"][-2:]) - 1]
    x["tampil"] = True
HARGA_LAYOUT = {"panel-kanan": 0, "layout-0": 50000, "layout-1": 50000, "layout-2": 75000, "layout-3": 50000,
                "layout-4": 100000, "layout-5": 25000, "layout-6": 50000, "layout-7": 75000, "layout-8": 50000,
                "estetik-1": 75000, "estetik-2": 75000, "estetik-3": 75000, "rapi": 0}
for l in layouts:
    l["harga"] = HARGA_LAYOUT[l["id"]]
    l["tampil"] = True
for k in KATEGORI:
    k["tampil"] = True
for p_ in portofolio:
    p_["tampil"] = True
OPSI = {
    "hargaRancang": 50000,
    "ukuran": [{"id": "a4", "nama": "A4", "tambah": 0}, {"id": "a3", "nama": "A3", "tambah": 0},
               {"id": "a2", "nama": "A2", "tambah": 25000}, {"id": "a1", "nama": "A1", "tambah": 50000},
               {"id": "a0", "nama": "A0", "tambah": 75000}, {"id": "digital", "nama": "Digital saja", "tambah": 0}],
    "format": [{"id": "pdf", "nama": "PDF", "harga": 0, "per": "pesanan"},
               {"id": "png", "nama": "PNG/JPG resolusi tinggi", "harga": 0, "per": "pesanan"},
               {"id": "shp", "nama": "SHP/GeoPackage", "harga": 50000, "per": "pesanan"},
               {"id": "qgis", "nama": "Proyek QGIS", "harga": 75000, "per": "pesanan"},
               {"id": "cetak", "nama": "Cetak A3 berwarna", "harga": 35000, "per": "peta"}],
    "waktu": [{"id": "reguler", "nama": "Reguler", "ket": "5–7 hari kerja", "hari": 7, "persen": 0},
              {"id": "cepat", "nama": "Cepat", "ket": "2–3 hari kerja", "hari": 3, "persen": 30},
              {"id": "kilat", "nama": "Kilat", "ket": "1×24 jam", "hari": 1, "persen": 60}],
    "catatanHarga": "Harga adalah harga mulai untuk satu wilayah setingkat desa/kecamatan. Harga final dikonfirmasi lewat WhatsApp setelah kami melihat luas wilayah dan ketersediaan data.",
}
FAQ = [
    {"t": "Data apa yang perlu saya siapkan?", "j": "Cukup nama wilayah dan tujuan peta. Bila punya data sendiri (titik GPS, SHP, Excel, foto lokasi, logo instansi), kirimkan agar hasilnya lebih tepat."},
    {"t": "Apakah harga di website sudah pasti?", "j": "Harga di website adalah harga mulai dan estimasi. Harga final kami konfirmasi lewat WhatsApp setelah melihat luas wilayah, jumlah data, dan tingkat kerumitan."},
    {"t": "Apakah bisa revisi dan dicetak?", "j": "Bisa. Draf dikirim lebih dulu untuk dicek. File akhir resolusi tinggi siap cetak ukuran A4 sampai A0."},
    {"t": "Apakah peta rawan bencana ini resmi?", "j": "Peta kami adalah hasil analisis untuk laporan, tugas, perencanaan, dan sosialisasi. Peta bencana resmi diterbitkan instansi berwenang (BNPB, BPBD, PVMBG); kami mencantumkan sumber dan metode dengan jelas."},
]
data = {"kategori": KATEGORI, "katalog": katalog, "layouts": layouts, "portofolio": portofolio,
        "opsi": OPSI, "faq": FAQ, "wa": "6287787894139", "waTampil": "0877-8789-4139"}
os.makedirs(os.path.join(WEB, "assets", "js"), exist_ok=True)
with open(os.path.join(WEB, "assets", "js", "data.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibuat otomatis oleh tools/buat_data_js.py */\nwindow.RP = ")
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# konfigurasi.js milik pemilik: hanya dibuat bila belum ada, jangan pernah ditimpa
KONF = os.path.join(WEB, "assets", "js", "konfigurasi.js")
if not os.path.exists(KONF):
    with open(KONF, "w", encoding="utf-8") as f:
        f.write("/* Konfigurasi Ruang Peta. Diisi dari Mode Pemilik (buka situs dengan #kelola). */\nwindow.RP_KONFIG = null;\n")

G = os.path.join(WEB, "assets", "geo")
geo = {"hero": json.load(open(os.path.join(G, "hero_sulbar.json"), encoding="utf-8")),
       "hero3d": json.load(open(os.path.join(G, "hero3d.json"), encoding="utf-8")),
       "overlay": json.load(open(os.path.join(G, "overlay.json"), encoding="utf-8"))}
for n in ("desa_pamboborang", "desa_sekitar", "titik_lokasi", "tutupan_lahan_desa", "sungai", "jalan"):
    geo[n] = json.load(open(os.path.join(G, n + ".geojson"), encoding="utf-8"))
with open(os.path.join(WEB, "assets", "js", "geo.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibuat otomatis oleh tools/buat_data_js.py */\nwindow.RP_GEO = ")
    json.dump(geo, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(len(katalog), "jenis peta,", len(layouts), "layout,", len(portofolio), "portofolio")
