# CAKSA — Cakap Kuasai Bahasa

Aplikasi mobile belajar bahasa untuk remaja dan dewasa, dibangun dengan **React Native + Expo (TypeScript)**.

Keadaan proyek saat ini:

- Pengguna baru masuk layar sambutan CAKSA, memilih tujuan, jam belajar, dan tingkat awal.
- Pengguna boleh mengikuti tes penempatan 10 soal atau langsung mulai Day 1.
- Program Day 1–30 lengkap dengan 375 soal dan 102 kartu kata.
- Beranda, Perjalanan, Kartu Kata, Progres, dan Profil memakai progres nyata pengguna.
- Streak, XP harian, dan pembukaan Day berikutnya mengikuti tanggal lokal di HP.
- Progres tersimpan lokal memakai AsyncStorage.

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
3. Pengguna memilih jam belajar pagi, siang, atau malam. Pilihan jam disimpan, tetapi notifikasi terjadwal sungguhan belum dibuat.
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
- Bila satu tanggal penuh lewat tanpa sesi tuntas, streak kembali 0. Aplikasi menampilkan pesan penyemangat, bukan pesan menyalahkan.
- “Day” tetap urutan belajar, bukan tanggal. Hari terlewat tidak membuat lubang; sesi berikutnya tetap Day selanjutnya yang belum tuntas.
- Bila sesi belum tuntas saat tanggal berganti, Day, soal yang sudah beres, dan XP sesi tetap tersimpan. XP kalender hari baru mulai 0, jadi XP yang masuk pada tanggal penyelesaian bisa kurang dari 100 walaupun total sesi tetap 100 XP.
- Sesudah Day 30 tuntas, program ditandai selesai dan semua Day tetap terbuka buat ulangan. Day 31–60 belum dibuat.

## Data lama dan atur ulang

Versi contoh sebelumnya menyimpan keadaan Day 12, 35/100 XP, dan streak 12 hari. Angka itu bukan pencapaian pengguna, jadi tidak dibawa ke versi baru.

Saat aplikasi menemukan data lama `caksa-progress-v1` dan belum ada data `caksa-progress-v2`:

- progres belajar dibersihkan dan pengguna kembali ke layar sambutan;
- pilihan mode gelap, suara, dan pengingat dipertahankan;
- data lama dihapus sesudah data baru tersimpan.

Tombol **Profil → Atur ulang progres dan sambutan** menghapus progres belajar, XP, streak, riwayat sesi, dan kartu kata, lalu mengembalikan pengguna ke layar sambutan. Mode gelap, suara, dan pengingat tetap dipertahankan. Tindakan ini meminta konfirmasi dulu.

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

## Pemeriksaan proyek

```bash
npm run validate:content
npm run validate:progress
npm run typecheck
npx expo lint
npm run export:android
```

- `validate:content` memeriksa 375 soal, komposisi dan total 100 XP tiap Day, 102 kartu kata, serta 10 soal tes penempatan dan pemetaan Day mulainya.
- `validate:progress` memeriksa pengguna baru, hasil tes, streak, pergantian tanggal, sesi belum tuntas, dan migrasi data contoh lama.
- `typecheck` memeriksa TypeScript.
- `expo lint` memeriksa aturan kode proyek.
- `export:android` membuktikan proyek bisa di-bundle untuk Android. Hasilnya masuk folder `dist-android` dan tidak perlu di-commit.

## Struktur proyek

```text
App.tsx                         Navigasi utama, penyimpanan lokal, dan lembar rincian
src/data.ts                     Topik Day 1–30, komposisi XP, soal Day 12, kartu kata, tes penempatan
src/exercises.ts                Soal Day 1–30 selain Day 12
src/progress.ts                 Onboarding, migrasi, tanggal, streak, dan penyelesaian sesi
src/theme.ts                    Warna dan font
src/types.ts                    Tipe data TypeScript
src/components/ui.tsx           Komponen bersama dan navigasi bawah
src/screens/                    Sambutan, Beranda, Perjalanan, Kartu Kata, Progres, Profil, Sesi
scripts/validate-content.mjs    Pemeriksa konten
scripts/validate-progress.mjs   Pemeriksa alur progres dan tanggal
assets/                         Ikon aplikasi dan splash
```

## Belum termasuk

- Backend dan akun pengguna.
- Pembayaran Premium.
- Pengenalan suara otomatis. Latihan bicara memakai contoh suara, penilaian sendiri, dan pilihan ketik dengan XP setara.
- Notifikasi terjadwal sungguhan.
- Build dan pengiriman ke Play Store/App Store.
- Day 31–60.
- AI guru/teman belajar, yang direncanakan sesudah pengguna cukup banyak.
