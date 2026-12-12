# CAKSA — Cakap Kuasai Bahasa

Aplikasi mobile belajar bahasa untuk remaja dan dewasa, dibangun dengan **React Native + Expo (TypeScript)**.

Keadaan proyek saat ini:

- Pengguna baru masuk layar sambutan CAKSA, memilih tujuan, jam belajar, dan tingkat awal.
- Pengguna boleh mengikuti tes penempatan 10 soal atau langsung mulai Day 1.
- Program Day 1–30 lengkap dengan 375 soal dan 102 kartu kata.
- Kartu kata memakai jadwal ulangan 1–3–7–14–30 hari; kartu jatuh tempo tampil paling dulu dan ditawarkan di Beranda.
- Progres menampilkan 5 pencapaian PRD, kata dikuasai, menit belajar minggu ini, dan rekor streak terpanjang.
- Beranda, Perjalanan, Kartu Kata, Progres, dan Profil memakai progres nyata pengguna.
- Streak, XP harian, dan pembukaan Day berikutnya mengikuti tanggal lokal di HP.
- Hari beku mingguan menjaga streak saat satu hari terlewat.
- Pengingat belajar lokal terjadwal 1 kali sehari pada jam pilihan pengguna.
- Progres tersimpan lokal memakai AsyncStorage.
- Ikon aplikasi, ikon adaptif Android, ikon notifikasi, dan splash screen bermerek CAKSA.
- Konfigurasi build EAS siap di `eas.json` (development/preview/production); build cloud belum dijalankan.

Aturan produk yang dipakai:

- Tanpa hati/nyawa dan tanpa permata.
- Salah jawab tidak mengurangi XP. Soal yang salah muncul kembali di akhir sesi dan XP diberikan penuh saat akhirnya benar.
- Satu hari berisi satu sesi 10–15 soal. Kesulitan naik antarhari.
- XP per soal: mudah 5, sedang 10, sulit 15, bicara 20. Total setiap Day tepat 100 XP.
- Streak aman bila sesi Day pada tanggal itu tuntas.
- Target harian tetap 100 XP. Tidak ada pilihan target menit.

## Onboarding dan tes penempatan

Alur pengguna baru:

1. Maskot memperkenalkan **CAKSA — Cakap Kuasai Bahasa**, program 30 hari, dan tombol tengah Kalender Berkilau. Tombol tengah itu perjalanan 30 hari pengguna; ikonnya tanpa label teks dan lencana Day menunjukkan posisi belajar.
2. Pengguna memilih tujuan: sekolah/kuliah, kerja, perjalanan, atau umum.
3. Pengguna memilih jam belajar pagi, siang, atau malam. Pilihan jam ini menjadi jam pengingat harian (07.00, 12.00, atau 19.00) dan bisa diubah dari Profil.
4. Pengguna memilih tingkat awal, lalu mencoba tes penempatan atau langsung mulai Day 1.

Tes penempatan berisi 10 soal dari materi yang sudah ada: 3 mudah, 3 sedang, dan 4 sulit. Tes tidak memberi XP, tidak mengubah streak, dan setiap jawaban mendapat penjelasan. Soal bicara nilai-sendiri tidak dipakai karena hasilnya tidak cukup kuat buat menentukan titik mulai.

Pemetaan skor ke Day mulai:

| Skor | Day mulai |
| ---: | ---: |
| 0–3 | Day 1 |
| 4–5 | Day 6 |
| 6–7 | Day 11 |
| 8–9 | Day 16 |
| 10 | Day 21 |

Titik mulai selalu awal tahap. Skor sempurna tetap mulai Day 21, bukan Day 26, karena 10 soal saja belum cukup buat melewati tahap Makin lancar seluruhnya. Pengguna juga tetap boleh memilih Day 1 sesudah melihat hasil tes.

Day sebelum titik mulai ditandai **dilewati lewat tes**, bukan sesi tuntas. Day itu tidak memberi XP dan tidak mengubah streak, tetapi tetap bisa dimainkan sebagai ulangan dari peta Perjalanan.

## Streak, XP, dan pergantian tanggal

- Pengguna baru mulai dengan streak 0, XP hari ini 0, dan sesi pada Day titik mulai.
- Menuntaskan sesi Day pada suatu tanggal menyalakan atau menambah streak.
- Pada tanggal berikutnya, Day sesudahnya terbuka, XP harian mulai 0, dan streak kemarin tetap tampil sebagai streak yang perlu dilanjutkan hari itu.
- Bila satu tanggal penuh lewat tanpa sesi tuntas, jatah **hari beku** minggu kalender itu terpakai otomatis dan streak tetap jalan. Jatahnya 1 hari beku per minggu (Senin–Minggu), segar kembali tiap Senin, sesuai PRD. Beranda menampilkan pesan saat hari beku terpakai, dan sisa jatah minggu ini bisa dilihat dari rincian streak (ketuk chip streak di baris atas).
- Bila jatah hari beku minggu itu sudah habis dan masih ada tanggal terlewat berikutnya, streak kembali 0. Aplikasi menampilkan pesan penyemangat, bukan pesan menyalahkan.
- Hari beku menjaga streak, bukan menambahnya. Sesi tuntas sesudah hari beku menambah streak seperti biasa.
- Hari beku hanya melindungi streak yang sudah menyala; pengguna yang belum pernah menuntaskan sesi tidak menghabiskan jatahnya.
- “Day” tetap urutan belajar, bukan tanggal. Hari terlewat tidak membuat lubang; sesi berikutnya tetap Day selanjutnya yang belum tuntas.
- Bila sesi belum tuntas saat tanggal berganti, Day, soal yang sudah beres, dan XP sesi tetap tersimpan. XP kalender hari baru mulai 0, jadi XP yang masuk pada tanggal penyelesaian bisa kurang dari 100 walaupun total sesi tetap 100 XP.
- Sesudah Day 30 tuntas, program ditandai selesai dan semua Day tetap terbuka buat ulangan. Day 31–60 belum dibuat.

## Kartu kata terjadwal, statistik, dan pencapaian

- Jadwal ulangan kartu mengikuti jeda **1–3–7–14–30 hari**. Penilaian **Ulang** mengembalikan jeda ke 1 hari, **Sulit** menjaga jeda yang sama, **Bagus** naik satu anak tangga, dan **Mudah** naik dua anak tangga sampai mentok 30 hari. Tombol penilaian menampilkan jeda berikutnya buat kartu itu.
- Antrean Kartu Kata mengurutkan kartu jatuh tempo paling dulu, sesudah itu kartu baru. Bila tidak ada kartu jatuh tempo dan tidak ada kartu baru, layar selesai menyebut tanggal ulangan berikutnya.
- Beranda menawarkan ulangan jatuh tempo sebagai tambahan, bukan pengganti sesi Day. **Lencana Kartu Kata di navigasi bawah menunjukkan jumlah kartu jatuh tempo hari ini**, bukan total kartu, supaya angkanya langsung bisa ditindaklanjuti.
- Penilaian kartu dari versi sebelum jadwal SRS berjalan dimigrasi menjadi jatuh tempo pada hari aplikasi dibuka, dengan jeda awal mengikuti penilaiannya.
- **Kata dikuasai** dihitung dari kartu yang penilaian terakhirnya Bagus atau Mudah. Bila kartu itu kemudian dinilai Ulang atau Sulit, kata tersebut keluar dari hitungan sampai dinilai Bagus/Mudah kembali.
- **Menit belajar minggu ini** mengakumulasi waktu duduk sesi Day (termasuk ulangan Day) dan waktu menilai kartu kata, dihitung Senin sampai Minggu berjalan. Satu duduk belajar dibatasi 30 menit dan satu kartu dibatasi 5 menit supaya aplikasi yang tertinggal terbuka tidak menggelembungkan angka.
- **Rekor streak terpanjang** dicatat terpisah dan tetap tampil sesudah streak putus. Chip streak di Beranda membuka kalender minggu ini, rekor terpanjang, dan sisa hari beku.
- Pencapaian mengikuti daftar PRD: **Day 1 Selesai, 7 Hari Streak, 100 Kata, Day 15, dan Day 30 Tuntas**. Day yang dilewati lewat tes penempatan dihitung terlewati buat pencapaian Day. Pencapaian yang sudah terbuka tersimpan di progres dan tidak dicabut.
- Kartu sesi Beranda dan rincian Day menampilkan perkiraan waktu mengikuti jumlah soal: 15 soal sekitar 7–8 menit, 14 soal sekitar 6–8 menit, 13 soal sekitar 6–7 menit, 12 soal sekitar 5–7 menit, dan 10–11 soal sekitar 5–6 menit.

## Pengingat belajar

- Pengingat adalah notifikasi lokal (bukan push jarak jauh), maksimal 1 kali sehari pada jam pilihan pengguna: pagi 07.00, siang 12.00, malam 19.00.
- Izin notifikasi diminta sesudah sesi pertama tuntas, dengan penjelasan manfaatnya dulu di aplikasi. Menolak izin tidak mengunci apa pun; pengingat bisa diaktifkan dari Profil kapan pun, termasuk membuka pengaturan HP bila izin pernah ditolak.
- Dari Profil pengguna bisa mematikan pengingat dan mengganti jamnya (07.00/12.00/19.00).
- Jadwal dibuat 7 hari ke depan dan disegarkan setiap aplikasi dibuka atau progres berubah, jadi teksnya menyebut Day sesi berikutnya dan topiknya dengan beberapa varian bergiliran. Pengingat hari ini dilewati bila sesi hari ini sudah tuntas, dan pengingat berhenti sesudah program 30 hari selesai.
- Batasan jujur: notifikasi lokal tetap tersedia di Expo Go; push jarak jauh tidak tersedia di Expo Go Android sejak SDK 53 dan CAKSA memang tidak memakainya. Di Android, jam tampil pengingat mengikuti kebijakan hemat baterai sistem, jadi bisa muncul tidak persis pada menit pilihan. Tampilan dan ketepatan pengingat di HP fisik belum diverifikasi dari komputer pengembangan.

## Data lama dan atur ulang

Versi contoh sebelumnya menyimpan keadaan Day 12, 35/100 XP, dan streak 12 hari. Angka itu bukan pencapaian pengguna, jadi tidak dibawa ke versi baru.

Saat aplikasi menemukan data lama `caksa-progress-v1` dan belum ada data `caksa-progress-v2`:

- progres belajar dibersihkan dan pengguna kembali ke layar sambutan;
- pilihan mode gelap, suara, dan pengingat dipertahankan;
- data lama dihapus sesudah data baru tersimpan.

Tombol **Profil → Atur ulang progres dan sambutan** menghapus progres belajar, XP, streak, rekor streak, pencapaian, waktu belajar, riwayat sesi, dan jadwal kartu kata, lalu mengembalikan pengguna ke layar sambutan. Mode gelap, suara, dan pengingat tetap dipertahankan. Tindakan ini meminta konfirmasi dulu.

## Cara menjalankan di Expo Go

Pastikan Node.js sudah terpasang, lalu dari folder proyek ini jalankan:

```bash
npm install
npx expo start
```

Setelah QR code muncul:

1. Pasang aplikasi **Expo Go** di HP Android atau iPhone.
2. Pastikan HP dan komputer berada di jaringan Wi-Fi yang sama.
3. Pindai QR code dari Expo Go (Android) atau aplikasi Kamera (iPhone).

Kalau jaringan kantor/sekolah memblokir koneksi lokal, gunakan tunnel:

```bash
npx expo start --tunnel
```

## Persiapan rilis (build dan akun toko)

Konfigurasi build ada di `eas.json` dengan tiga profil:

| Profil | Hasil | Buat apa |
| --- | --- | --- |
| `development` | APK Android / build iOS internal + alat pengembang | Pengembangan dengan development build. Perlu `npx expo install expo-dev-client` dulu sebelum profil ini dipakai. |
| `preview` | APK Android / build iOS internal | Dicoba di HP sungguhan dan dibagikan ke penguji awal, tanpa lewat toko. |
| `production` | AAB Android / IPA iOS | Dikirim ke Play Store dan App Store (termasuk jalur uji internal/closed testing dan TestFlight). Nomor build naik otomatis dari server EAS. |

Perintahnya (belum dijalankan; menunggu akun di bawah siap):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform android
```

Langkah yang nanti perlu dilakukan Dimas sendiri (akun atas nama pemilik produk, sesuai PRD):

1. **Akun Expo** (gratis) di expo.dev, lalu `eas init` sekali dari folder proyek ini supaya proyek terhubung ke akun tersebut.
2. **Google Play Console**: daftar akun developer, bayar **US$25 sekali bayar**. Siapkan identitas dan verifikasi yang diminta Google; prosesnya bisa beberapa hari, jadi lebih awal lebih baik.
3. **Apple Developer Program**: daftar dan bayar **US$99 per tahun** (harga dapat berubah atau dalam mata uang lokal). Wajib buat TestFlight dan App Store; build iOS tetap bisa dibuat di cloud EAS tanpa Mac.
4. Sebelum kirim ke toko: kebijakan privasi, formulir Data safety (Google Play), label privasi (App Store), screenshot dan deskripsi listing, serta keputusan versi 1.0.0 dan identitas paket `com.caksa.app` (lihat `docs/qc-checklist.md`).

Ikon dan splash dibuat programatis oleh `scripts/generate-icons.py` (kalender putih berpita kuning, titik hari hijau dengan satu titik koral, bintang berkilau kuning di sudut kanan bawah, di atas gradasi hijau tema). Jalankan `python3 scripts/generate-icons.py` untuk membuat ulang semua berkas di `assets/`.

## Pemeriksaan proyek

```bash
npm test
npm run validate:content
npm run validate:progress
npm run typecheck
npx expo lint
npm run export:android
```

- `npm test` menekan tombol sungguhan di dalam aplikasi: onboarding dan tes penempatan, semua tab navigasi, Beranda, sesi Day 1 dari awal sampai tuntas, kelima jenis soal, Kartu Kata, peta Perjalanan dan panel Day, rincian XP, serta pengaturan Profil termasuk atur ulang. Inventaris tombol dan hasil per alur ada di `docs/cek-tombol.md`. Suara dan notifikasi memakai tiruan di pengujian, jadi bunyi dan pengingat di HP sungguhan tetap perlu dibuktikan lewat Expo Go.
- `validate:content` memeriksa 375 soal, komposisi dan total 100 XP tiap Day, 102 kartu kata, serta 10 soal tes penempatan dan pemetaan Day mulainya.
- `validate:progress` memeriksa pengguna baru, hasil tes, streak, hari beku mingguan (bolos pertama tertutup, bolos berikutnya pada minggu yang sama memutus streak, pergantian minggu, bolos berurutan), pergantian tanggal, sesi belum tuntas, rekor streak, 5 pencapaian, jadwal SRS 1–3–7–14–30 beserta antrean jatuh tempo, kata dikuasai, menit belajar minggu ini, perkiraan waktu sesi, migrasi penilaian kartu lama, dan migrasi data contoh lama.
- `typecheck` memeriksa TypeScript.
- `expo lint` memeriksa aturan kode proyek.
- `export:android` membuktikan proyek bisa di-bundle untuk Android. Hasilnya masuk folder `dist-android` dan tidak perlu di-commit.

## Struktur proyek

```text
App.tsx                         Navigasi utama, penyimpanan lokal, dan lembar rincian
src/data.ts                     Topik Day 1–30, komposisi XP, soal Day 12, kartu kata, tes penempatan
src/exercises.ts                Soal Day 1–30 selain Day 12
src/progress.ts                 Onboarding, migrasi, tanggal, streak, hari beku, SRS, statistik, pencapaian
src/reminders.ts                Pengingat belajar lokal terjadwal
src/theme.ts                    Warna dan font
src/types.ts                    Tipe data TypeScript
src/components/ui.tsx           Komponen bersama dan navigasi bawah
src/screens/                    Sambutan, Beranda, Perjalanan, Kartu Kata, Progres, Profil, Sesi
scripts/validate-content.mjs    Pemeriksa konten
scripts/validate-progress.mjs   Pemeriksa alur progres dan tanggal
scripts/generate-icons.py       Pembuat ikon dan splash CAKSA
eas.json                        Konfigurasi build EAS (development/preview/production)
docs/qc-checklist.md            Daftar periksa mutu terhadap prototype dan PRD
assets/                         Ikon aplikasi, ikon adaptif, ikon notifikasi, splash
```

## Belum termasuk

- Backend dan akun pengguna.
- Pembayaran Premium.
- Pengenalan suara otomatis. Latihan bicara memakai contoh suara, penilaian sendiri, dan pilihan ketik dengan XP setara.
- Build cloud dan pengiriman ke Play Store/App Store (konfigurasinya sudah siap di `eas.json`, menunggu akun Expo dan akun developer toko).
- Day 31–60.
- AI guru/teman belajar, yang direncanakan sesudah pengguna cukup banyak.
