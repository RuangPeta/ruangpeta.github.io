# -*- coding: utf-8 -*-
"""Tulis assets/js/data.js (katalog, layout, portofolio) dan assets/js/geo.js (GeoJSON + hero).
Disimpan sebagai .js agar website tetap jalan walau dibuka langsung dari file (tanpa server).

  python buat_data_js.py      (dari folder tools; cukup Python standar)
"""
import json, os

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(WEB, "tools")
man = json.load(open(os.path.join(T, "manifest_gambar.json"), encoding="utf-8"))
baru = json.load(open(os.path.join(T, "manifest_peta_baru.json"), encoding="utf-8"))      # dari siapkan_peta_baru.py

KATEGORI = [
    {"id": "dasar", "nama": "Dasar & Administrasi", "ikon": "mountain", "warna": "#6C8E4E",
     "ringkas": "Batas wilayah sampai tingkat dusun dan bentuk permukaan lahan."},
    {"id": "fisik", "nama": "Fisik & Lingkungan", "ikon": "layers", "warna": "#2E8C82",
     "ringkas": "Lereng, tanah, hujan, geologi, bentuk lahan, sungai, dan sumber air."},
    {"id": "lahan", "nama": "Lahan & Tata Ruang", "ikon": "grid", "warna": "#A0794F",
     "ringkas": "Penggunaan dan tutupan lahan, kesesuaian, arahan ruang, dan pengembangan wilayah."},
    {"id": "potensi", "nama": "Potensi & Ekonomi Desa", "ikon": "sparkle", "warna": "#C08A3E",
     "ringkas": "Potensi wilayah, pertanian, wisata, ekonomi, dan jalur distribusi hasil."},
    {"id": "sosial", "nama": "Penduduk & Sarana", "ikon": "pin", "warna": "#7467B0",
     "ringkas": "Sebaran dan kepadatan penduduk, sekolah, kesehatan, dan rumah ibadah."},
    {"id": "jaringan", "nama": "Jalan & Aksesibilitas", "ikon": "route", "warna": "#4F7CAC",
     "ringkas": "Jaringan jalan menurut kelas dan waktu tempuh ke pusat desa."},
    {"id": "kkn", "nama": "Khusus Program KKN", "ikon": "file", "warna": "#E8772E",
     "ringkas": "Peta desa siap pajang dengan foto sarana, logo kampus, dan kolom tanda tangan."},
]
# nomor peta di hasil/peta WEB: (kelompok, fungsi, data, isi, kesulitan, harga lama yang tidak dipakai lagi)
WEB_ = {
    33: ("dasar", "Batas desa dan dusun beserta luasnya, jalan, sungai, dan kantor desa.", "Batas wilayah BIG 2023, OpenStreetMap, laporan desa", "Batas desa dan dusun, luas tiap dusun, jalan, sungai, desa sekitar", "Mudah", 115000),
    24: ("dasar", "Ketinggian tempat dengan garis kontur untuk membaca bentuk permukaan wilayah.", "DEMNAS (BIG), sungai RBI", "Kelas ketinggian (mdpl), luas tiap kelas, kontur indeks dan antara, sungai", "Sedang", 200000),
    7: ("fisik", "Kelas kemiringan lereng beserta luasnya, untuk perencanaan lahan dan konservasi.", "DEMNAS (BIG), kelas SK Mentan 837/1980", "Lima kelas lereng (%), luas tiap kelas, batas desa", "Mudah", 175000),
    8: ("fisik", "Sebaran jenis tanah untuk kajian pertanian dan kesesuaian lahan.", "RTRW kabupaten, laporan desa", "Satuan tanah, luas, jalan, sungai", "Sedang", 175000),
    23: ("fisik", "Pola curah hujan tahunan dengan garis isohyet.", "CHIRPS v2.0 rata-rata 10 tahun, pembanding BMKG", "Kelas curah hujan (mm/tahun), isohyet, luas tiap kelas", "Sedang", 200000),
    26: ("fisik", "Formasi batuan dan umurnya di wilayah kajian.", "Peta Geologi Lembar Majene (Puslitbang Geologi)", "Formasi batuan, umur, luas, jalan, sungai", "Sedang", 175000),
    27: ("fisik", "Bentuk lahan utama seperti perbukitan dan dataran.", "RTRW provinsi", "Satuan bentuk lahan, luas, jalan, sungai", "Sedang", 175000),
    28: ("fisik", "Batas daerah aliran sungai dan jaringan sungainya.", "Batas DAS KLHK, sungai RBI, OpenStreetMap", "Batas DAS, nama sungai, luas tiap DAS", "Sedang", 250000),
    29: ("fisik", "Kemampuan tanah mengalirkan air, untuk pertanian dan bangunan.", "Data drainase tanah kabupaten", "Kelas drainase, luas, jalan, sungai", "Sedang", 175000),
    6: ("fisik", "Sungai, kolam, air terjun, akuifer, dan sempadan sungai.", "RBI, OpenStreetMap, citra resolusi tinggi, RTRW", "Sungai, sempadan 50 m, embung, akuifer, air terjun", "Sedang", 175000),
    3: ("lahan", "Penggunaan lahan terkini hasil interpretasi citra resolusi tinggi dan uji ketelitian.", "Citra Esri World Imagery 2025, OpenStreetMap, RBI", "Tujuh kelas penggunaan lahan, luas tiap kelas, jalan, sungai", "Sedang", 200000),
    4: ("lahan", "Kerapatan vegetasi, lahan terbuka, dan lahan terbangun.", "Citra Sentinel-2 (NDVI), citra resolusi tinggi", "Lima kelas tutupan lahan, luas tiap kelas", "Sedang", 200000),
    20: ("lahan", "Kelayakan lahan untuk permukiman dari lereng, akses, dan tutupan lahan.", "DEMNAS, jaringan jalan, penggunaan lahan", "Kelas kesesuaian, luas, faktor pembatas", "Sulit", 450000),
    21: ("lahan", "Prioritas pengembangan wilayah dari beberapa faktor sekaligus.", "Kesesuaian lahan, akses, sarana, potensi ekonomi", "Kelas prioritas, luas, kawasan yang dibatasi", "Sulit", 350000),
    22: ("lahan", "Arahan kawasan lindung, penyangga, budidaya, dan permukiman.", "SK Mentan 837/1980 dan 683/1981, RTRW, Permen PUPR 28/2015", "Sembilan arahan ruang, luas tiap kawasan, jalan", "Sulit", 300000),
    1: ("potensi", "Gambaran potensi utama desa dalam satu peta.", "Citra resolusi tinggi, laporan desa, OpenStreetMap", "Zona potensi, objek wisata, sentra industri, luas", "Sedang", 200000),
    2: ("potensi", "Lahan pertanian, vegetasi, dan air permukaan yang bisa dikembangkan.", "Citra resolusi tinggi, DEMNAS, RBI", "Kelas sumber daya alam, luas, sungai, air terjun", "Sedang", 200000),
    5: ("potensi", "Lahan yang cocok untuk pertanian menurut lereng, tanah, dan penggunaan lahan.", "DEMNAS, data tanah, citra resolusi tinggi", "Kelas potensi, luas, sempadan sungai", "Sulit", 250000),
    9: ("potensi", "Kawasan dengan potensi ekonomi tinggi, sedang, dan rendah.", "Potensi pertanian, akses, pusat kegiatan, penduduk", "Kelas potensi, sentra industri, objek wisata", "Sulit", 250000),
    10: ("potensi", "Lokasi wisata alam dan religi beserta kawasannya.", "Survei, laporan desa, OpenStreetMap", "Objek wisata, kawasan wisata, jalan, batas dusun", "Mudah", 200000),
    11: ("potensi", "Rute tercepat hasil panen dari tiap dusun ke pasar.", "Jaringan jalan OpenStreetMap, titik pasar", "Jalur utama dan pengumpan, jarak tiap dusun, pasar tujuan", "Sedang", 250000),
    12: ("potensi", "Pusat kegiatan utama dan pendukung menurut kelengkapan sarana.", "Titik sarana, objek wisata, laporan desa", "Hierarki pusat, indeks sentralitas, jumlah sarana", "Sulit", 250000),
    18: ("sosial", "Sebaran penduduk dalam bentuk titik mengikuti permukiman.", "Data penduduk per dusun, bangunan OpenStreetMap", "Titik penduduk, jumlah jiwa dan KK tiap dusun", "Mudah", 150000),
    19: ("sosial", "Kepadatan penduduk tiap dusun dalam gradasi warna.", "Data penduduk per dusun, luas wilayah", "Kelas kepadatan (jiwa/km²), nama dusun", "Mudah", 150000),
    15: ("sosial", "Lokasi taman kanak-kanak dan sekolah dasar.", "Toponimi lapangan, OpenStreetMap", "Titik sekolah, bangunan, jalan, batas dusun", "Mudah", 150000),
    16: ("sosial", "Lokasi poskesdes dan layanan kesehatan desa.", "Toponimi lapangan, survei, OpenStreetMap", "Titik layanan kesehatan, bangunan, jalan, batas dusun", "Mudah", 150000),
    17: ("sosial", "Lokasi masjid dan musala di tiap dusun.", "Toponimi lapangan, OpenStreetMap", "Titik rumah ibadah, bangunan, jalan, batas dusun", "Mudah", 150000),
    13: ("jaringan", "Jalan menurut kelas beserta panjangnya.", "OpenStreetMap, laporan desa", "Kelas jalan, panjang (km), bangunan, batas dusun", "Mudah", 125000),
    14: ("jaringan", "Waktu tempuh dari tiap bagian wilayah ke kantor desa.", "Jaringan jalan, lereng DEMNAS", "Lima kelas waktu tempuh, luas tiap kelas, jalan", "Sedang", 250000),
}
# nomor peta di hasil/sarpras pamboborang: (nama, fungsi, isi, harga lama yang tidak dipakai lagi)
KKN_ = {
    1: ("Sarana Prasarana, Foto Kiri-Kanan", "Foto sarana berjajar di kiri dan kanan peta.", "Foto di dua sisi, legenda, QR, peta lokasi", 200000),
    2: ("Sarana Prasarana, Foto Atas-Bawah", "Foto sarana berjajar di atas dan bawah peta.", "Foto atas-bawah, legenda, QR, peta lokasi", 200000),
    3: ("Sarana Prasarana, Foto Keliling", "Foto sarana mengelilingi peta di keempat sisi.", "Foto keliling, legenda, QR, peta lokasi", 225000),
    4: ("Sarana Prasarana, Judul Atas", "Judul membentang di atas, foto mengelilingi peta.", "Pita judul, foto keliling, daftar dusun, QR", 225000),
    5: ("Sarana Prasarana, Panel Dokumentasi", "Panel khusus foto dokumentasi di sisi kanan.", "Panel foto, daftar dusun, legenda, QR", 225000),
    6: ("Sarana Prasarana, Potret", "Peta tegak untuk papan informasi yang sempit.", "Orientasi potret, foto kiri-kanan, panel bawah", 200000),
    7: ("Sarana Prasarana, Panel Bawah", "Panel informasi di bawah sehingga peta lebih lebar.", "Panel bawah, foto dua sisi, legenda, QR", 200000),
    8: ("Sarana Prasarana, Peta Detail", "Peta desa dilengkapi tiga peta perbesaran permukiman.", "Tiga peta detail, deret foto, legenda, QR", 250000),
    9: ("Sarana Prasarana, Panel Kiri", "Panel informasi di kiri dan foto di kanan.", "Panel kiri, foto dua lajur, legenda, QR", 200000),
    10: ("Sarana Prasarana, Tabel Sarana", "Dilengkapi tabel nama, jenis, dan koordinat sarana.", "Tabel sarana, foto, legenda, QR", 200000),
    11: ("Administrasi, Peta Utama", "Peta administrasi dengan foto samping dan kolom tanda tangan.", "Foto samping, batas wilayah, QR, tanda tangan", 200000),
    12: ("Administrasi, Foto Atas-Bawah dan QR Ganda", "Dua kode QR: lokasi kantor desa dan peta online.", "Foto atas-bawah, QR ganda, batas wilayah, tanda tangan", 200000),
    13: ("Administrasi, Foto Keliling", "Foto lokasi di kiri, kanan, atas, dan bawah peta.", "Foto keliling, batas wilayah, QR, tanda tangan", 225000),
    14: ("Administrasi, Lebar Penggunaan Lahan", "Peta melebar dengan penggunaan lahan di sekitar desa.", "Ukuran lebar, penggunaan lahan, foto atas-bawah", 200000),
    15: ("Peta Digital 16 Foto", "Peta citra dengan 16 foto lokasi dan legenda tiap titik.", "16 foto, legenda bernomor, QR, tanda tangan", 250000),
    16: ("Administrasi, Pita Judul Atas", "Judul di pita atas dengan legenda bernomor.", "Pita judul, foto keliling, batas wilayah, QR", 175000),
    17: ("Administrasi, Foto Kiri-Kanan", "Foto bertumpuk di kiri dan kanan, legenda bernomor.", "Foto dua sisi, batas wilayah, QR, tanda tangan", 200000),
    18: ("Administrasi, Tiga Panel Jejak KKN", "Panel ketiga berisi bingkai foto kegiatan KKN.", "Panel foto kegiatan, batas wilayah, QR, tanda tangan", 225000),
    19: ("Administrasi, Peta Tegak", "Peta tegak dengan foto di atas dan bawah.", "Foto atas-bawah, batas wilayah, QR, tanda tangan", 200000),
}
JUDUL = {1: "Peta Potensi Wilayah", 11: "Peta Jalur Distribusi Hasil Pertanian"}
katalog, portofolio = [], []
fw, fk = {d["no"]: d for d in baru["web"]}, {d["no"]: d for d in baru["kkn"]}
assert set(fw) == set(WEB_) and set(fk) == set(KKN_), (set(fw) ^ set(WEB_), set(fk) ^ set(KKN_))
for no, (k, fungsi, sumber, isi, kes, harga) in WEB_.items():
    d = fw[no]; nama = "Peta " + d["nama"]
    katalog.append({"id": f"web-{no:02d}", "kat": k, "nama": nama, "fungsi": fungsi, "skala": "1:30.000" if no in (11, 33) else "1:25.000", "data": sumber,
                    "isi": isi, "software": "ArcGIS Pro, QGIS", "kesulitan": kes, "contoh": d["file"], "harga": harga})
    portofolio.append({"img": d["file"], "judul": nama + " · Desa Pamboborang", "grup": "tematik", "w": d["w"], "h": d["h"], "item": f"web-{no:02d}"})
for no, (nama, fungsi, isi, harga) in KKN_.items():
    d = fk[no]; nama = nama if nama.startswith("Peta") else "Peta " + nama
    katalog.append({"id": f"kkn-{no:02d}", "kat": "kkn", "nama": nama, "fungsi": fungsi, "skala": "A3, siap cetak sampai A1", "data": "Citra resolusi tinggi, toponimi dan foto lapangan, batas BIG 2023",
                    "isi": isi, "software": "ArcGIS Pro", "kesulitan": "", "contoh": d["file"], "harga": harga})
    portofolio.append({"img": d["file"], "judul": nama + " · Desa Pamboborang", "grup": "layout", "w": d["w"], "h": d["h"], "item": f"kkn-{no:02d}"})

LAYOUT = [
    ("panel-kanan", "Panel Kanan Ruang Peta", "A4/A3 lanskap · peta besar, panel informasi kanan, inset ganda, legenda berisi luas.",
     "04-peta-rawan-longsor-pamboborang", "Lanskap", ["Inset ganda", "Grid koordinat", "Legenda + luas"]),
    ("layout-0", "Peta Utama + Foto Samping", "Peta utama dengan deretan foto lokasi di kiri-kanan dan panel informasi.",
     "kkn-11-peta-utama", "Lanskap", ["Foto lokasi", "QR peta", "Logo instansi"]),
    ("layout-1", "Foto Atas-Bawah + QR Ganda", "Foto lokasi berjajar di atas dan bawah peta, dua kode QR (kantor & peta online).",
     "kkn-12-foto-atas-bawah-qr-ganda", "Lanskap", ["Foto atas-bawah", "QR ganda"]),
    ("layout-2", "Foto Keliling", "Foto lokasi mengelilingi peta: kiri, kanan, atas, dan bawah.",
     "kkn-13-foto-kiri-kanan-atas-bawah", "Lanskap", ["Foto keliling", "QR peta"]),
    ("layout-3", "Lebar · Penggunaan Lahan", "Peta melebar dengan tutupan lahan, cocok untuk wilayah memanjang.",
     "kkn-14-lebar-penggunaan-lahan", "Lanskap lebar", ["Tutupan lahan", "Foto atas-bawah"]),
    ("layout-4", "Peta Digital 16 Foto", "Peta citra dengan 16 foto lokasi, legenda lengkap tiap fasilitas.",
     "kkn-15-peta-digital-16-foto", "Lanskap", ["16 foto", "Legenda per titik"]),
    ("layout-5", "Pita Judul Atas", "Judul membentang di pita atas, peta dan panel di bawahnya.",
     "kkn-16-pita-judul-atas", "Lanskap", ["Pita judul", "Foto samping"]),
    ("layout-6", "Foto Kiri-Kanan", "Foto lokasi tersusun vertikal di sisi kiri dan kanan peta.",
     "kkn-17-foto-kiri-kanan", "Lanskap", ["Foto kiri-kanan", "QR peta"]),
    ("layout-7", "Tiga Panel · Dokumentasi", "Peta, panel informasi, dan panel khusus foto kegiatan (cocok untuk KKN).",
     "kkn-18-tiga-panel-jejak-kkn", "Lanskap lebar", ["Panel dokumentasi", "Foto kegiatan"]),
    ("layout-8", "Peta Tegak", "Orientasi potret dengan foto di atas dan bawah peta.",
     "kkn-19-peta-tegak-foto-atas-bawah", "Potret", ["Potret", "Foto atas-bawah"]),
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

# jenis peta menurut klasifikasi pemilik. Urutannya dipakai faktor "Jenis peta" di sistem harga AHP (0 = paling ringan).
JENIS = {
    "Lokasi/administrasi": "web-33 kkn-11 kkn-12 kkn-13 kkn-15 kkn-16 kkn-17 kkn-18 kkn-19",
    "Tematik dasar": "web-06 web-08 web-10 web-13 web-15 web-16 web-17 web-18 web-19 web-23 web-26 web-27 web-28 web-29 "
                     "kkn-01 kkn-02 kkn-03 kkn-04 kkn-05 kkn-06 kkn-07 kkn-08 kkn-09 kkn-10 kkn-14",
    # Penggunaan Lahan (web-03) dan Tutupan Lahan (web-04) ikut tingkat ini: keduanya diolah dari citra
    "Topografi/lereng": "web-07 web-24 web-03 web-04",
    "Analisis overlay": "web-01 web-02 web-05 web-09 web-12 web-20 web-21 web-22",
    "Pemodelan": "web-11 web-14",
}
_jenis = {i: j for j, ids in enumerate(JENIS.values()) for i in ids.split()}
assert set(_jenis) == {x["id"] for x in katalog}
# Pertanyaan kebutuhan mengikuti isi yang lazim ada di tiap peta. Tiap baris: (isi tambahan, perlu tingkat detail, bagian yang digambar dari citra).
#   isi tambahan: j jalan, s sungai, n nama tempat, f sarana, p permukiman, l sawah/kebun/hutan
#   digambar    : j jalan, p rumah, l sawah/kebun/hutan, s sungai dan kolam. Kosong = tidak perlu digitasi, jadi soal data juga tidak ditanyakan.
# Peta yang tidak tercantum isinya baku (lereng, topografi, tanah, hujan, geologi, bentuk lahan, DAS, drainase): tidak ada pertanyaan isi dan detail.
# Dasar: isi 48 peta di situs, unsur dasar peta tematik di Permen ATR/BPN 1/2018, dan contoh peta desa dari laporan KKN.
PILIHAN = {
    "web-33": ("jsnfp", True, ""), "web-06": ("", False, "s"),
    "web-03": ("jsn", True, "jpls"), "web-04": ("js", True, "pls"),
    "web-20": ("jsp", False, "jpl"), "web-21": ("jsfp", False, ""), "web-22": ("jsp", False, ""),
    "web-01": ("jsnfp", False, "pl"), "web-02": ("js", False, "ls"), "web-05": ("jsp", False, "l"),
    "web-09": ("jnfp", False, ""), "web-10": ("jsnf", True, "jp"), "web-11": ("snfp", False, ""), "web-12": ("jnp", False, ""),
    "web-18": ("jsnf", False, ""), "web-19": ("jn", False, ""),
    "web-15": ("jsnp", True, "jp"), "web-16": ("jsnp", True, "jp"), "web-17": ("jsnp", True, "jp"),
    "web-13": ("snfp", True, ""), "web-14": ("nfp", False, ""),
    "kkn-14": ("jsnfpl", True, "jpls"), "kkn-15": ("jsnp", True, "jps"),
}
PILIHAN.update({f"kkn-{i:02d}": ("jsnp", True, "jps") for i in range(1, 11)})          # sarana prasarana
PILIHAN.update({f"kkn-{i:02d}": ("jsnfp", True, "") for i in (11, 12, 13, 16, 17, 18, 19)})  # administrasi
assert set(PILIHAN) <= set(_jenis)
# kata yang biasa dipakai pelanggan saat mencari, selain yang sudah ada di nama dan keterangan peta
KUNCI = {
    "web-33": "lokasi penelitian skripsi administratif batas wilayah desa kelurahan kecamatan kabupaten", "web-24": "elevasi dem ketinggian mdpl",
    "web-07": "kelerengan slope kemiringan", "web-08": "soil", "web-23": "iklim klimatologi hujan", "web-26": "batuan litologi", "web-27": "bentang bentuk lahan",
    "web-28": "das sub das hidrologi", "web-06": "mata air irigasi embung", "web-03": "tata guna lahan landuse land use sawah kebun ladang",
    "web-04": "land cover vegetasi hutan ndvi", "web-20": "daya dukung permukiman", "web-22": "rtrw rdtr pola ruang zonasi kawasan lindung",
    "web-21": "rencana pengembangan", "web-05": "sawah kebun ladang tani", "web-10": "pariwisata", "web-11": "rute transportasi pasar",
    "web-13": "infrastruktur jalan", "web-14": "jarak jangkauan waktu tempuh", "web-15": "sd smp sma tk paud kampus", "web-16": "puskesmas posyandu klinik rumah sakit",
    "web-17": "musala musholla gereja pura", "web-18": "sebaran demografi", "web-19": "demografi",
}
# biaya tetap di luar AHP, dalam rupiah per peta. Peta Digital 16 Foto disetujui pemilik lebih mahal Rp100.000.
TAMBAH_16_FOTO = 100000
for x in katalog:
    del x["harga"]
    x["jenis"] = _jenis[x["id"]]
    _isi, x["rinci"], _gambar = PILIHAN.get(x["id"], ("", False, ""))
    x["pilihIsi"] = ["jsnfpl".index(c) for c in _isi]
    x["pilihGambar"] = ["jpls".index(c) for c in _gambar]
    x["tambah"] = TAMBAH_16_FOTO if x["id"] == "kkn-15" else 0
    x["kunci"] = KUNCI.get(x["id"], "peta desa infrastruktur fasilitas posko" if x["kat"] == "kkn" else "")
# label kesulitan mengikuti jenis peta yang sama dengan harganya, supaya peta "Sedang" tidak lebih murah dari peta "Mudah"
SULIT_JENIS = {"Lokasi/administrasi": "Mudah", "Tematik dasar": "Mudah", "Topografi/lereng": "Sedang", "Analisis overlay": "Sulit", "Pemodelan": "Sulit"}
for x in katalog:
    if x["kat"] != "kkn":
        x["kesulitan"] = SULIT_JENIS[list(JENIS)[x["jenis"]]]
# harga bawaan bisa diubah pemilik lewat mode pemilik (disimpan ke assets/js/konfigurasi.js)
for x in katalog:
    x["tampil"] = True
for l in layouts:
    l["tampil"] = True
for k in KATEGORI:
    k["tampil"] = True
for p_ in portofolio:
    p_["tampil"] = True
# ---------- sistem harga AHP (dari "Sistem harga peta AHP.html" milik pemilik) ----------
# urutan faktor: kerumitan, jenis peta, digitasi, luas wilayah, ketersediaan data, tenggat, jenis pemesan.
# Faktor kedelapan (layout) dilepas karena layout memakai harga tetap (HARGA_LAYOUT).
# m = perbandingan berpasangan skala 1-9 (segitiga atas); bobotnya dihitung di main.js dan bisa diubah di mode pemilik.
# minKkn = harga dasar peta di kelompok "Khusus Program KKN", menggantikan min. Kenaikan tiap faktornya sama dengan peta lain.
AHP = {"min": 25000, "max": 350000, "minKkn": 80000,
       "m": [[2, 2, 2, 3, 3, 4], [1, 2, 2, 3, 3], [2, 2, 3, 3], [2, 2, 3], [2, 2], [1]]}
# tambahan per peta untuk mahasiswa yang memesan peta program KKN
HARGA_LAYOUT = {"polos": 10000, "qr": 20000, "sendiri": 30000}
# kelas kerumitan yang boleh untuk tiap jenis, dan hari kerja tiap jawaban.
# maks = hari paling lama untuk satu peta jenis itu (0 = tanpa batas): peta administrasi selalu bisa 3 hari.
ATURAN = {
    "jenis": list(JENIS), "kelas": [[1, 3], [1, 4], [2, 5], [3, 6], [4, 6]],
    "hari": {"jenis": [1, 1, 2, 3, 5], "kelas": [0, 0, 1, 1, 2, 3], "luas": [0, 1, 2], "data": [0, 1, 2],
             "digit": [.5, 1, 2], "layout": 1, "klien": [0, 0, 1], "maks": [3, 0, 0, 0, 0]},
}
# ganda = boleh lebih dari satu, per = pilihan mengikuti peta (kolom pilihIsi, rinci, atau pilihGambar di katalog)
TANYA = [
    {"id": "luas", "tanya": "Seluas apa wilayah yang dipetakan?", "nama": "Luas wilayah",
     "pilihan": [["Satu desa atau kelurahan", ""], ["Satu kecamatan", ""], ["Satu kabupaten atau kota", ""]]},
    {"id": "info", "tanya": "Apa lagi yang ingin ditampilkan di peta?", "nama": "Isi peta", "ganda": True, "per": "pilihIsi",
     "ket": "Batas wilayah selalu ditampilkan. Lewati kalau tidak perlu tambahan.",
     "pilihan": [["Jalan", ""], ["Sungai", ""], ["Nama tempat", ""], ["Sekolah, masjid, dan sarana lain", ""],
                 ["Permukiman", ""], ["Sawah, kebun, dan hutan", ""]]},
    {"id": "rinci", "tanya": "Sedetail apa petanya?", "nama": "Tingkat detail", "per": "rinci",
     "pilihan": [["Garis besar", "Batas wilayah dan jalan utama"], ["Cukup detail", "Ditambah jalan kecil dan tempat penting"],
                 ["Sangat detail", "Sampai tiap rumah dan gang"]]},
    {"id": "data", "tanya": "Apakah Anda sudah punya data untuk peta ini?", "nama": "Data", "per": "pilihGambar",
     "ket": "Peta ini perlu data lapangan. Kalau belum punya, kami yang mengerjakannya.",
     "pilihan": [["Sudah punya", "Data hasil survei, tinggal dipakai"], ["Punya, belum rapi", "Masih berupa catatan, foto, atau Excel"],
                 ["Belum punya", "Kami yang mencarikan"]]},
    {"id": "digit", "tanya": "Bagian mana yang perlu kami gambar dari foto satelit?", "nama": "Digambar dari foto satelit", "ganda": True, "per": "pilihGambar",
     "ket": "Boleh lebih dari satu. Lewati kalau tidak tahu, nanti kami cek.",
     "pilihan": [["Jalan", ""], ["Rumah dan bangunan", ""], ["Sawah, kebun, dan hutan", ""], ["Sungai dan kolam", ""]]},
    {"id": "klien", "tanya": "Anda memesan sebagai siapa?", "nama": "Pemesan",
     "pilihan": [["Mahasiswa", ""], ["Umum", ""], ["Kantor desa, instansi, atau konsultan", ""]]},
]
OPSI = {
    "ahp": AHP,
    "hargaLayout": HARGA_LAYOUT,
    "aturan": ATURAN,
    "tanya": TANYA,
    # A1 otomatis dan sudah termasuk harga; ukuran lain lewat kolom permintaan di formulir
    "ukuran": [{"id": "a1", "nama": "A1", "tambah": 0}],
    "format": [{"id": "pdf", "nama": "PDF", "harga": 0, "per": "pesanan"},
               {"id": "png", "nama": "PNG/JPG resolusi tinggi", "harga": 0, "per": "pesanan"}],
    "catatanHarga": "Ini perkiraan. Harga akhir dikonfirmasi lewat WhatsApp setelah kami melihat wilayah dan datanya.",
}
FAQ = [
    {"t": "Data apa yang perlu saya siapkan?", "j": "Cukup nama wilayah dan tujuan peta. Bila punya data sendiri (titik GPS, SHP, Excel, foto lokasi, logo instansi), kirimkan agar hasilnya lebih tepat."},
    {"t": "Apakah harga di website sudah pasti?", "j": "Di menu tertulis harga terendah sampai tertinggi. Di formulir, harganya mulai dari yang terendah lalu bertambah sesuai pilihan Anda. Khusus peta program KKN, harganya muncul setelah semua isian formulir lengkap. Harga akhirnya kami konfirmasi lewat WhatsApp."},
    {"t": "Apakah bisa revisi dan dicetak?", "j": "Bisa. Draf dikirim lebih dulu untuk dicek. File akhir resolusi tinggi siap cetak ukuran A1, atau ukuran lain sesuai permintaan."},
    {"t": "Apakah peta hasil analisis ini resmi?", "j": "Peta kami adalah hasil analisis untuk laporan, tugas, perencanaan, dan sosialisasi. Peta resmi tetap diterbitkan instansi berwenang; kami mencantumkan sumber data dan metode dengan jelas di setiap peta."},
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
       }
# angka ketinggian: DEMNAS di dalam Sulbar (data_tinggi_demnas.py). Grid hero3d dirata-ratakan 2,7 km, jadi hanya untuk bentuk 3D.
geo["hero3d"]["halus"] = json.load(open(os.path.join(T, "tinggi_demnas.json"), encoding="utf-8"))
geo["hero3d"]["maks"] = geo["hero3d"]["halus"].pop("maks")
geo["hero"]["sumber"] = geo["hero"]["sumber"].replace("DEM Copernicus GLO-90", "Ketinggian DEMNAS (BIG) · relief Copernicus GLO-90")
with open(os.path.join(WEB, "assets", "js", "geo.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibuat otomatis oleh tools/buat_data_js.py */\nwindow.RP_GEO = ")
    json.dump(geo, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(len(katalog), "jenis peta,", len(layouts), "layout,", len(portofolio), "portofolio")
