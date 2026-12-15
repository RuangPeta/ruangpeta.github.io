# Ruang Peta — Jasa Pembuatan Peta Profesional

Website statis (HTML, CSS, JavaScript) untuk jasa pembuatan peta: katalog jenis peta berharga,
pilihan layout, peta interaktif, portofolio, dan pemesanan 5 langkah yang dikirim ke WhatsApp.

## Mengubah isi website
1. Buka website, tambahkan `#kelola` di akhir alamat (atau tekan Ctrl+Alt+K), lalu masukkan PIN pemilik.
2. Ubah harga, jenis peta, opsi pesanan, layout, portofolio, teks, atau tampilan.
3. Tab **Simpan** → **Simpan ke file website** → timpa `assets/js/konfigurasi.js`.
4. Unggah file `assets/js/konfigurasi.js` yang baru ke repository ini (GitHub → Add file → Upload files),
   atau kirim lewat Git. Website di GitHub Pages diperbarui otomatis dalam beberapa menit.

PIN hanya menyembunyikan editor dari pengunjung. Website hanya berubah bila file di repository ini diubah,
dan itu hanya bisa dilakukan pemilik repository.

## Struktur
- `index.html` — halaman utama
- `assets/css/` — gaya (`style.css`, `kelola.css` untuk mode pemilik)
- `assets/js/main.js` — interaksi website, `kelola.js` — mode pemilik
- `assets/js/konfigurasi.js` — isi yang diatur pemilik (harga, daftar, teks, tampilan)
- `assets/js/data.js`, `geo.js` — data bawaan katalog dan peta (dibuat oleh skrip di `tools/`)
- `assets/img/`, `assets/geo/` — gambar peta dan overlay peta interaktif
- `tools/` — skrip Python (QGIS) untuk membuat ulang aset dari data peta
