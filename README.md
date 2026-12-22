# Guiding

**Guiding adalah web panduan game dalam bahasa Indonesia dan Inggris.** Buka sambil main untuk mengecek jalan ke tujuan berikutnya, memilih jawaban dialog, mencari bukti saat sidang, atau menghitung bahan upgrade. Kamu bisa langsung baca dan menandai progres tanpa membuat akun.

[Cara menjalankan](#menjalankan-web-di-komputer-sendiri) · [Tampilan web](#tampilan-panduan) · [Panduan Nioh](#panduan-nioh) · [Panduan teknis](docs/maintenance.md)

![Beranda Guiding dengan panduan pilihan, pencarian, pilihan bahasa dan koleksi game](docs/screenshots/home.jpg)

## Apa yang bisa kamu lakukan?

| Saat kamu… | Buka | Yang bisa dicek |
| --- | --- | --- |
| Mengejar ending Royal sambil menaikkan stat | **Persona 5 Royal** | Kalender siang dan malam, dialog Confidant, syarat ending, Palace dan fusion |
| Bingung harus ke mana atau menunjukkan bukti apa | **Phoenix Wright** | Lokasi investigasi, orang yang perlu diajak bicara, baris kesaksian, Press dan Present untuk 14 kasus di tiga game |
| Memilih karakter dan merencanakan upgrade | **Silver Palace** | Tier list, urutan Motive, alternatif tim, prioritas skill dan kalkulator material |
| Tersesat atau sering kalah melawan bos | [**Nioh**](#panduan-nioh) | Patokan jalan, shortcut ke shrine, strategi bos, lokasi Kodama dan pilihan build |

Koleksi juga memuat rute utama untuk **Persona 3 Reload**, **Persona 4 Golden**, **Metaphor: ReFantazio**, **Apollo Justice**, **The Great Ace Attorney Chronicles**, **Danganronpa** dan **Zero Escape**. Kedalaman panduannya berbeda tiap judul. Beberapa puzzle masih dilengkapi tautan ke solusi lanjutan.

## Tampilan panduan

Klik gambar untuk melihat ukuran aslinya.

| Kalender Persona 5 Royal | Investigasi Phoenix Wright |
| --- | --- |
| [![Kalender April dengan kegiatan siang dan malam](docs/screenshots/royal.jpg)](docs/screenshots/royal.jpg) | [![Lokasi investigasi beserta gambar bukti dan petunjuk](docs/screenshots/court.jpg)](docs/screenshots/court.jpg) |
| Centang kegiatan siang dan malam secara terpisah. | Buka petunjuk lebih dulu atau langsung tampilkan jawaban. |

### Build karakter Silver Palace

![Profil Cinderella dengan rekomendasi Motive, prioritas stat dan urutan serangan](docs/screenshots/silver.jpg)

Data Silver Palace menggunakan versi 1.0 dan mencakup 20 karakter. Isi stok material dan level skill yang sudah dicapai untuk menghitung sisa kebutuhan. Data disimpan di proyek dan diperbarui secara manual.

## Panduan Nioh

Misalnya kamu sudah mengalahkan Yoki di rumah kepala desa, tapi belum bisa mencapai kapal.

1. Cari **Isle of Demons** di kolom pencarian. Kamu juga bisa menekan `/` atau `Ctrl+K`.
2. Pilih **Desa terbakar**. Tekan gambar untuk memperbesar posisi tangga dan jalan di atap.
3. Lanjut ke **Pelabuhan** dan buka gerbang pintas sebelum naik kapal. Kalau kalah, kamu bisa mencoba lagi dari shrine terdekat.
4. Tekan nomor langkah untuk mencentangnya. Tombol **Lanjut ke** mengarah ke langkah pertama yang belum selesai. Pilih **Strategi bos** kalau sudah sampai di kapal.

![Walkthrough Isle of Demons dengan petunjuk arah dan screenshot desa terbakar serta pelabuhan](docs/screenshots/nioh.jpg)

| Bagian | Isi panduan |
| --- | --- |
| Cerita | 19 misi game dasar. Setiap langkah dilengkapi gambar rute. Ada 11 lembar peta untuk empat misi. |
| Ekspansi | 8 misi cerita dari tiga DLC dengan petunjuk teks dan tautan video. |
| Misi sampingan | 74 misi. Pilih **Rute detail** untuk melihat 10 misi dengan checklist langkah. Sisanya punya tips singkat. |
| Kodama | 150 lokasi di enam region game dasar. Progres di tab Kodama dan di walkthrough selalu sama untuk slot yang sedang dimainkan. |
| Build pemula | Pilih satu dari tujuh jenis senjata untuk melihat stat, skill dan cara bertarung. |

Gambar tersimpan lokal. Video dan tautan bertanda waktu memerlukan koneksi internet.

<details>
<summary><strong>Lihat tampilan Nioh di HP</strong></summary>

<p align="center">
  <img src="docs/screenshots/mobile.jpg" width="340" alt="Tampilan Nioh di layar HP dengan menu misi, DLC dan build" />
</p>

Gunakan menu pilihan misi untuk berpindah area. Gambar dapat diperbesar tanpa meninggalkan panduan.
</details>

## Menjalankan web di komputer sendiri

Untuk membuka panduan bawaan, gunakan Node.js 22.12+ yang kompatibel dengan Vite 8 dan npm. Jalankan dua perintah ini dari folder utama proyek.

```sh
npm ci
npm run dev
```

Buka [beranda lokal](http://127.0.0.1:5173/). Kalau port tersebut sedang dipakai, ikuti alamat yang muncul di terminal.

| Halaman lokal | Tautan setelah server aktif |
| --- | --- |
| Persona 5 Royal | [Kalender](http://127.0.0.1:5173/#/royal/0) |
| Phoenix Wright | [The First Turnabout](http://127.0.0.1:5173/#/wright/0) |
| Silver Palace | [Karakter dan build](http://127.0.0.1:5173/#/gacha/silver-palace) |

Untuk Nioh, buka [Isle of Demons](http://127.0.0.1:5173/#/nioh/2), [DLC](http://127.0.0.1:5173/#/nioh/20), [misi sampingan](http://127.0.0.1:5173/#/nioh/side), [Kodama](http://127.0.0.1:5173/#/nioh/kodama) atau [build pemula](http://127.0.0.1:5173/#/nioh/build).

**Baca panduan offline.** Jalankan `npm run offline`, lalu buka `dist/Guiding.html` di browser. File ini memuat panduan dan gambar bawaan. Video dan referensi eksternal tetap dibuka lewat internet.

**Simpan progres.** Tiga slot permainan tersedia di browser. Progres disimpan di `localStorage` dan terpisah untuk tiap alamat web serta file offline. Gunakan **Progres & cadangan → Ekspor progres** sebelum berpindah perangkat atau menghapus data browser. Impor kembali ke slot yang kamu pilih.

**Editor opsional.** Backend Laravel dengan Filament dan SQLite mengelola suntingan panduan berbasis teks dan masukan pengunjung. Nioh serta Silver Palace memakai berkas data lokal. Ikuti [petunjuk memasang editor](docs/maintenance.md#memasang-editor-di-proyek-baru) untuk instalasi pertama. Setelah editor siap, jalankan `npm start` untuk menyalakan pembaca dan backend bersamaan.

## Struktur proyek

| Folder atau berkas | Fungsi |
| --- | --- |
| [src/main.tsx](src/main.tsx) | Halaman utama, navigasi dan pencarian |
| [src/guest.ts](src/guest.ts) | Preferensi dan progres pemain |
| [src/data](src/data) | Konten panduan dalam bahasa Indonesia, dengan versi Inggris di `en/` |
| [src](src) | Pembaca panduan, kalender, investigasi, karakter Silver Palace dan alat bantu |
| [public/art](public/art) | Sampul game, gambar karakter, bukti dan peta |
| [backend](backend) | Laravel, Filament, API dan migrasi SQLite |
| [scripts](scripts) | Server lokal, cache offline dan pembuatan HTML mandiri |
| [tests](tests) | Pengujian tampilan, navigasi dan data dengan Playwright |
| [docs](docs) | Dokumentasi teknis dan screenshot README |

Fitur dikelompokkan di [src/features](src/features) dalam folder `library/`, `reader/`, `nioh/` dan `silver-palace/`.

## Pemeriksaan dan pemeliharaan

- `npm run build` memeriksa TypeScript dan membuat hasil build di `dist/`.
- `npm test` menguji pembaca dengan Playwright. Konfigurasi bawaan memakai Microsoft Edge dan port 5187.
- `npm run screenshots` memperbarui enam gambar di `docs/screenshots/` dari server lokal sementara pada port 5191. Proses ini memakai sesi browser baru dengan data bawaan.
- Jalankan `npm run offline` setelah pengujian jika perlu file mandiri. Setiap build membuat ulang isi `dist/`.

Baca [panduan pemeliharaan dan sumber materi](docs/maintenance.md) untuk format konten, perintah backend, batasan dan rujukan. Guiding adalah proyek panduan komunitas. Hak atas game dan gambar tetap pada pemilik masing-masing.
