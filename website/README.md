# I'm ur Jimmy — Website

Versi website Next.js terpisah dari aplikasi Flutter. Seluruh source Flutter dan folder `web/` yang sudah ada tetap tidak diubah; implementasi Next.js berada di folder `website/`.

## Menjalankan secara lokal

```bash
cd website
npm install
npm run dev
```

Buka http://localhost:3000. Untuk menggunakan kamera, jalankan lewat localhost atau HTTPS dan izinkan akses kamera di browser.

## Alur yang tersedia

- Beranda dengan pengenalan Biny dan panduan pemilahan.
- Pilihan mode satu sampah atau sampah campuran.
- Pengambilan gambar dengan kamera browser atau unggah foto.
- Halaman hasil dan tips pemilahan sebagai pratinjau alur.

**Catatan:** hasil klasifikasi di website ini masih berupa contoh UI, bukan analisis AI terhadap gambar. Integrasi model/API klasifikasi perlu ditambahkan di backend agar kunci API tidak terekspos di browser.
