# Menjalankan dan merawat Guiding

[Kembali ke README](../README.md) · [Panduan pemasangan](#memasang-editor-di-proyek-baru)

Panduan game dalam bahasa Indonesia dan Inggris. Halaman pembaca memakai React, TypeScript dan Vite. Editor memakai Laravel 12, Filament 5, PHP dan SQLite.

## Buka web di komputer ini

- [Panduan pemain](http://127.0.0.1:5173/) memuat koleksi game, kalender, kasus, dan panduan karakter.
- [Panel Filament](http://127.0.0.1:8000/admin/guides) menyediakan pencarian, filter, dan form sunting untuk panduan dalam dua bahasa. Pilih filter Bahasa untuk menyunting ID atau EN. Suntingan pada satu bahasa tidak menimpa versi lainnya.
- Kalau kedua server sudah berhenti, buka terminal VS Code pada folder utama lalu jalankan `npm start`. Hentikan dengan Ctrl+C. Perintah ini memakai PHP di PATH jika `.runtime/php/php.exe` tidak tersedia.
- Setelah mengedit di Filament, pilih Simpan perubahan lalu muat ulang kalender atau kasus di browser. Teks yang diubah akan menggantikan data bawaan. Kalau backend sedang mati, web pembaca masih bisa membuka konten bawaan.

## Memakai panduan

Pilih ID atau EN di sebelah pencarian untuk mengganti bahasa seluruh panduan, termasuk kalender, dialog, strategi, petunjuk dan jawaban. Pencarian mengikuti bahasa aktif. Pilihan bahasa tersimpan di browser. Progres, rank dan bookmark tetap sama saat berganti bahasa.

### Persona 5 Royal

Pilih bulan dan tanggal. Baca slot Daytime / After School sebelum Evening. Beberapa hari dengan alur otomatis atau kegiatan serupa dikelompokkan. Pilih Social Stats untuk mencatat rank. Klik Dialog Confidant kalau jadwalmu bergeser. Angka pada jawaban dihitung dari atas, termasuk telepon bila ada. Opsi Bebas memberi keleluasaan memilih. Pertemanan dan romansa ditampilkan berdampingan untuk 10 karakter.

Pilih **Lompat ke misi** untuk tanggal Palace, keputusan true ending, atau fusion si kembar. Gambar Persona bisa diklik. Buka peta, pilih lantai, lalu perbesar. Nama lokasi di menu mengikuti pilihan bahasa. Tulisan pada gambar peta asli berbahasa Jepang. Ikuti huruf pintu untuk berpindah bagian. Tab Build Persona membahas tujuh contoh peran Joker.

### Phoenix Wright

Pilih langsung kartu Ace Attorney, Justice for All, atau Trials and Tribulations di beranda. Tiap game punya bookmark, progres dan posisi baca sendiri. Bookmark trilogi lama akan muncul sebagai tiga bookmark terpisah. Nomor kasus dimulai lagi dari 1 untuk tiap game. Menu lompat bisa mencari tahap, lokasi atau nama kesaksian. Matikan Petunjuk dulu untuk membuka semua solusi. Hitung ulang nomor baris setelah Press menambah kesaksian. Gunakan petunjuk isi kalimat untuk memastikan posisi.

Tekan `/` atau `Ctrl+K` untuk mencari tanggal, nama, skill, barang bukti atau judul kasus. Centang langkah untuk menyimpan progres dan buka lagi game dari beranda untuk melanjutkan. Progres pemain disimpan dalam localStorage per browser dan alamat. Versi offline, port 5173 dan port 8000 memiliki progres terpisah.

## Gacha dan Silver Palace

Buka [Gacha](http://127.0.0.1:5173/#/gacha) atau [build Cinderella](http://127.0.0.1:5173/#/gacha/silver-palace/cinderella). Cari karakter berdasarkan nama, peran atau Motive. Di Best Teams, pilih Ganti pada anggota tim untuk mencoba komposisi lain. Label Hemat mencakup Motive bintang empat. Hadiah dari misi atau event punya label F2P tersendiri.

Data versi 1.0 mencakup 20 karakter. Stat dasar memakai titik level yang tersedia sebelum dan sesudah Potential Break. Efek skill aktif bisa dibandingkan dari level 1 sampai 10. Kalkulator menghitung biaya karakter, skill dan node yang dipilih. Tandai node yang sudah dibuka dan isi stok untuk menghitung sisanya. Stok dibagi antar karakter dalam satu slot permainan. Motive, gear dan Psyche dihitung terpisah dari biaya karakter.

Data tersimpan di `src/features/silver-palace/silver.json`, rekomendasi dan perhitungan di `src/features/silver-palace/silver.ts`, gambar di `public/art/silver-palace/`. Jalankan `npm test` setelah memperbarui data. Halaman Gacha memakai data lokal versi tetap di luar editor Filament.

- [Silver Palace Build](https://www.silverpalacebuild.com/characters/cinderella/build) untuk urutan Motive, prioritas skill, gear, gambar dan komposisi tim.
- [Tooltip.GG](https://tooltip.gg/silver-palace/characters/cinderella/) untuk tier, gambar, statistik, bahan dan biaya. Lihat juga [daftar Motive](https://tooltip.gg/silver-palace/motives/) dan [level planner](https://tooltip.gg/silver-palace/level-planner/).
- [Clashiverse](https://clashiverse.com/silver-palace-characters-guide/) untuk stat dasar, [Silver Palace Archive](https://silverpalacearchive.com/characters/cinderella) untuk pengali skill dan [The Games Wiki](https://thegameswiki.com/silver-palace/wiki/potential-break-materials) untuk tahapan Potential Break.

## Memasang editor di proyek baru

Gunakan Node.js 22.12+ atau versi kompatibel dengan Vite 8, PHP 8.4, Composer 2, dan ekstensi PHP curl, fileinfo, intl, mbstring, openssl, pdo_sqlite, sqlite3, zip serta sodium. Dari terminal PowerShell pada folder utama, jalankan sekali untuk proyek baru.

```powershell
npm ci
npm run local
Set-Location backend
Copy-Item .env.example .env
composer install
php artisan key:generate
New-Item -ItemType File database/database.sqlite
php artisan migrate
php artisan guides:sync
php artisan guides:admin
Set-Location ..
npm start
```

Perintah terakhir membuka layanan lokal di komputer ini. Untuk memakai backend saja setelah build, jalankan `php artisan serve` dari folder backend lalu buka [halaman pembaca Laravel](http://127.0.0.1:8000/). Arahkan web server hanya ke backend/public. Proyek ini disiapkan untuk pemakaian lokal.

## Build dan pengujian

| Perintah dari folder utama | Hasil |
|---|---|
| `npm run dev` | Vite saja |
| `npm run local` | Build pembaca ke dist dan salin aset ke backend/public |
| `npm run offline` | Buat dist/Guiding.html dari teks bawaan, tanpa editor |
| `node scripts/standalone.mjs --admin` | Gunakan hasil build yang ada dan ambil perubahan dari Laravel aktif di port 8000 untuk versi offline |
| `npm test` | Build dan pengujian Playwright di port 5187 dengan Edge |
| `php artisan test` dari backend | Uji akses, impor SQLite, perlindungan struktur dan API |

Jalankan langkah offline setelah pengujian karena build membersihkan dist. Gunakan `BROWSER_CHANNEL` untuk mengubah browser uji jika perlu.

## Struktur konten

- `src/data/royal.txt` memuat bulan dan tanggal dengan kolom kegiatan siang, malam, jawaban kelas, pertemuan siang, pertemuan malam dan catatan rute. Nomor setelah nama karakter menunjukkan target rank.
- `contacts.txt`, `strength.txt`, `extra.txt` dan `builds.txt` menyimpan dialog, bahan fusion, panduan misi, statistik dan build.
- `wright.txt`, `justice.txt` dan `trials.txt` memuat judul kasus setelah # dan tahap setelah @. Kolom pertama dan kedua adalah nama langkah dan petunjuk. Kolom selanjutnya merupakan urutan aksi. Awali catatan dengan ! dan apit teks penting dengan tanda *.
- File di `src/data/en/` memuat versi Inggris dengan nama file, urutan baris dan susunan kolom yang sama seperti `src/data/`. Untuk menambah langkah baru, perbarui keduanya. Editor memakai awalan `en-` untuk kunci teks Inggris dan tetap memakai kunci lama untuk bahasa Indonesia.
- Pemisah kolom adalah |. Jangan mengubah urutan baris tanpa migrasi karena nomor baris dipakai untuk suntingan admin dan urutan langkah untuk progres. Setelah mengubah teks bawaan gunakan `php artisan guides:sync` dari backend. Entri yang diedit di Filament dipertahankan. Untuk salinan Laravel jalankan lagi `npm run local`.
- `src/library.ts` menyimpan judul dan ringkasan dua bahasa untuk empat kartu. `src/catalog.ts` mengatur rujukan, pemetaan misi dan penggabungan perubahan editor. `src/features/reader/calendar.tsx` menampilkan isi khusus Persona dan `src/main.tsx` mengatur pembaca, pencarian dan progres.

## Nioh

Berkas `src/features/nioh/nioh.json` menyimpan misi utama dan ekspansi. Urutan misi, langkah, dan penanda Kodama menjadi kunci progres lokal. Pertahankan indeks lama ketika menambahkan isi. Setiap baris `steps` berisi sepasang judul dan sepasang petunjuk dalam urutan ID lalu EN. Objek `more` menambahkan petunjuk arah, jalan pintas dan foto per langkah. Berkas `side.json` berisi ringkasan misi sampingan. Isi `steps` untuk menambahkan checklist dan `url` untuk rujukan. Urutan langkah menentukan kunci progres. Untuk perubahan rute ekspansi, periksa juga pengelompokan region di `progress.ts`.

Buka [indeks Kodama](http://127.0.0.1:5173/#/nioh/kodama) untuk melihat total di enam region. `Kodama.tsx` membaca `spots` dan `times` dari kedua berkas misi. Setiap lokasi memiliki petunjuk Indonesia dan Inggris. Gunakan string kosong pada `pic` jika foto belum tersedia. Daftar waktu video ditampilkan terpisah dari daftar lokasi karena rute videonya bisa berbeda. Centang untuk lokasi dan status misi disimpan secara terpisah.

- Data dan petunjuk mengacu ke [Samurai Gamers](https://jp.samurai-gamers.com/nioh/), [daftar sub mission Nioh Wiki](https://nioh.wiki.fextralife.com/Sub_Missions), [FuzionByte](https://www.fuzionbyte.com/nioh-dlc-pack-3-bloodsheds-end-bringer-of-peace-trophy-guide/) dan [RPG Site](https://www.rpgsite.net/feature/5267-nioh-stats-leveling-up-guide-what-stats-do-and-which-to-improve).
- Gambar adegan baru mengacu pada [prolog London](https://www.18183.com/gonglue/202212/4321433.html) dan [indeks walkthrough 18183](https://www.18183.com/gonglue/202212/4321442.html). Sumber adegan lain dan foto Kodama berasal dari [panduan PGR](https://pgr.hatenablog.com/archive/category/仁王-NIOH). Peta berasal dari [Nioh Wiki](https://nioh.wiki.fextralife.com/Isle_of_Demons). Sampul berasal dari [Steam](https://store.steampowered.com/app/485510/). Tautan rute dan thumbnail mengarah ke video YouTube masing-masing.
- Petunjuk lokasi tambahan merujuk pada [BrowseGames](https://browsegames.net/niou/%E4%BB%81%E7%8E%8B-%E6%9C%A8%E9%9C%8A%E3%81%AE%E5%A0%B4%E6%89%80.html), [Gamers Heroes](https://www.gamersheroes.com/game-guides/nioh-guide-kodama-location-guide/) dan [Samurai Gamers](https://jp.samurai-gamers.com/nioh/story-edonosiro/). Lihat juga [The Trail of the Master](https://jp.samurai-gamers.com/nioh/sub-to4/) untuk urutan ubin dan pemicu pertarungan di pemandian.
- Panduan [lokasi Kodama](https://www.powerpyx.com/nioh-all-kodama-locations/) dan [strategi bos](https://www.powerpyx.com/nioh-boss-guide/) mengacu ke PowerPyx. Urutan foto dan waktu video bisa berbeda. Gunakan patokan lingkungan di dalam game.
- Aset ada di `public/art/nioh/`. Jalankan `npm test` untuk memeriksa referensi berkas dan navigasi. Pengujian otomatis tidak memverifikasi setiap langkah di dalam game.

## Materi panduan

Kalender disusun dengan merujuk pada [Steam Community](https://steamcommunity.com/sharedfiles/filedetails/?id=2907130546), [BAI Gaming](https://bai-gaming.com/guides/persona5royal/), [RPG Site](https://www.rpgsite.net/feature/9612-persona-5-royal-endings-guide-interrogation-answers-how-to-get-the-true-ending) dan [aqiu384](https://github.com/aqiu384/p5r-walkthrough/blob/master/src/confidants.md). Rute menargetkan ending Royal dan lima Social Stats. Rank Confidant bisa bergeser sesuai pilihan, Persona di stok, dan kegiatan pemain. Beberapa resep dapat berubah karena DLC dan level Treasure Demon. Periksa hasil dan pewarisan skill sebelum konfirmasi.

Langkah Ace Attorney dirangkum dari StrategyWiki dan RPG Site untuk [game pertama](https://www.rpgsite.net/feature/8392-phoenix-wright-ace-attorney-walkthrough-spoiler-free-guide), [Justice for All](https://www.rpgsite.net/feature/10277-phoenix-wright-justice-for-all-walkthrough-spoiler-free-ace-attorney-2-case-guide) dan [Trials and Tribulations](https://www.rpgsite.net/feature/11548-phoenix-wright-trials-tribulations-walkthrough-complete-spoiler-free-ace-attorney-3-guide). Nama tombol dan bukti dipertahankan dalam bahasa Inggris. Rute belum diuji lewat permainan penuh.

Menu Info & sumber memuat tautan lain. Gambar Palace merujuk ke [Benikikyonomori](https://benikikyonomori.com/p5r/palace01/) dan [Sharbit](https://jusgameguide.wordpress.com/2020/05/11/p5r-marukis-laboratory/), peta dari [Progmemo](https://progmemo.com/category/games/pr5r/p5r-map/), ilustrasi Persona dari [AstraVoy](https://astravoy.net/persona5/personas/jack-frost). Cover dari Steam milik ATLUS / SEGA dan CAPCOM. Sampul DS dari [Ace Attorney Wiki](https://aceattorney.fandom.com/wiki/Phoenix_Wright%3A_Ace_Attorney), [VideoGamesNewYork](https://videogamesnewyork.com/phoenix-wright-ace-attorney-justice-for-all-nintendo-ds/) dan [Shopville](https://myshopville.com/products/phoenix-wright-ace-attorney-trials-and-tribulations-nintendo-ds-dsi). Semua hak gambar tetap pada pemiliknya. Pastikan izin penggunaan sebelum publikasi. Font Inter dan Plus Jakarta Sans menggunakan SIL Open Font License. Ikon dari Lucide.

## Main tanpa akun
Pengunjung langsung bisa baca, pakai Play Mode, sembunyikan spoiler, dan catat progres. Ada tiga slot lokal termasuk New Game+. Ekspor progres dari beranda sebelum membersihkan data browser atau pindah alamat. Impor mengganti slot yang dipilih setelah konfirmasi. Bookmark berlaku untuk semua slot di browser yang sama.

Versi server lokal di http://127.0.0.1:8000/ menyimpan aset pembaca setelah pemasangan service worker selesai. Saat offline, pembaca memakai konten bawaan. Perubahan admin terbaru dan pengiriman masukan butuh server. Versi HTML mandiri menyertakan perubahan saat dibuat dengan node scripts/standalone.mjs --admin. Admin Filament tetap privat. Hindari menulis data pribadi dalam laporan.

## Perawatan

Di folder backend jalankan php artisan guides:backup untuk mencadangkan SQLite atau php artisan guides:export untuk JSON panduan. php artisan guides:import dengan argumen lokasi berkas JSON mengimpor panduan. Simpan cadangan di luar folder publik. Sesudah pembaruan konten bawaan jalankan php artisan guides:sync lalu dari root jalankan npm run build dan node scripts/publish-local.mjs.

## Cakupan dan sumber tambahan
Tujuh judul tambahan berisi rute utama, checklist tindakan dan tautan bacaan. Kedalaman petunjuk berbeda antarbagian. Beberapa puzzle masih berupa petunjuk awal dengan tautan ke solusi lengkap. Belum ada verifikasi dengan memainkan seluruh game dari awal sampai akhir. Kalkulator belum mencakup pasangan Treasure Demon. Court Record adalah indeks bukti dari panduan, dengan ikon kategori jika diperlukan. Rujukan lanjutan tersedia di masing-masing panduan.
- [Data fusion Royal](https://github.com/aqiu384/megaten-fusion-tool/tree/master/src/app/p5/data)
- [Confidant dan gambar karakter](https://www.rpgsite.net/feature/5479-persona-5-royal-confidant-guide-conversation-choices-answers-romance-options-gifts-skill-unlocks)
- [Ikon bukti Attorney Offline](https://test.attorneyoffline.de/base/evidence/)
- Gambar sampul tambahan dari Steam. Periksa izin penggunaan aset sebelum publikasi.

## Navigasi panduan
- Foto di langkah investigasi bisa dibuka untuk melihat detail. Urutan beberapa gambar mengikuti rute, termasuk penanda kembali. Gambar menunjukkan acuan lokasi dan bisa berbeda dengan versi remaster, sudut kamera atau waktu dalam cerita.
- Berkas `src/data/{reload,golden,metaphor,apollo,great,dangan,zero}.txt` dan pasangan `src/data/en/` menggunakan header # untuk bulan atau bab. Isi baris berupa judul, tindakan, daftar ID lokasi dan URL rujukan opsional dipisah dengan |. Pemisah ~ membuat langkah dengan centang sendiri. Simbol ☀ dan ☾ menandai slot waktu. Pertahankan urutan yang sama di kedua bahasa. Hindari mengubah urutan baris lama yang menjadi kunci suntingan.
- Progres di browser menyimpan posisi terakhir dan checklist. Nama menu, cuplikan kesaksian dan bukti memakai label game Inggris. Sinkronkan isi bawaan ke panel dengan `php artisan guides:sync` setelah cadangan.
- Gambar lokasi mengacu ke [Court Records DS](https://www.court-records.net/places.htm), [Court Records AJ](https://www.court-records.net/places4.htm) dan [Attorney Offline](https://test.attorneyoffline.de/base/background/). Hak atas gambar game tetap pada pemiliknya.
- Referensi kalender [P3R](https://www.powerpyx.com/persona-3-reload-100-walkthrough/), [P4G](https://steamcommunity.com/sharedfiles/filedetails/?id=2314361996), [Metaphor](https://www.powerpyx.com/metaphor-refantazio-100-walkthrough/). Rujukan sidang, investigasi, dan [Zero Escape](https://www.thonky.com/zero-escape/) juga tercantum di bawah tiap panduan.
