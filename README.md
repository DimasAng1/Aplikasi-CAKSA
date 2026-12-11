# CAKSA — Cakap Kuasai Bahasa

Aplikasi mobile belajar bahasa untuk remaja dan dewasa, dibangun dengan **React Native + Expo (TypeScript)**.

Milestone pertama ini berisi layar inti CAKSA dengan data contoh lokal:

- Beranda dengan streak menonjol, kartu target hari ini, sesi Day 12, ringkasan perjalanan, dan misi harian.
- Perjalanan kalender Day 1–30 dalam 6 tahap. Setiap Day bisa diketuk untuk melihat topik dan komposisi soalnya.
- Sesi Day 12 yang bisa dimainkan: 13 soal pilihan ganda, mendengar, menyusun kalimat, memasangkan kata, dan latihan bicara.
- Kartu Kata yang bisa dibalik, lengkap dengan suara dan penilaian ulangan.
- Progres dengan box XP sesi terakhir yang bisa diketuk untuk melihat total XP dan grafik kumulatif.
- Profil dengan pengaturan dasar dan mode gelap.
- Progres tersimpan lokal di HP memakai AsyncStorage.

Aturan produk yang dipakai:

- Tanpa hati/nyawa dan tanpa permata.
- Salah jawab tidak mengurangi XP. Soal yang salah muncul kembali di akhir sesi dan XP diberikan penuh saat akhirnya benar.
- Satu hari berisi satu sesi 10–15 soal. Kesulitan naik antarhari.
- XP per soal: mudah 5, sedang 10, sulit 15, bicara 20. Total setiap Day tepat 100 XP.
- Streak aman bila sesi Day hari itu tuntas.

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
npm run typecheck
npm run validate:content
npm run export:android
```

- `typecheck` memeriksa TypeScript.
- `validate:content` memeriksa komposisi soal dan total 100 XP per tahap, termasuk Day 12.
- `export:android` membuktikan proyek bisa di-bundle untuk Android. Hasilnya masuk folder `dist-android` dan tidak perlu di-commit.

## Data contoh dan cara mengulang demo

Data awal sengaja dibuat seperti mockup yang sudah disetujui:

- Day 12 sedang berjalan.
- 7 dari 13 soal sudah selesai.
- XP hari ini 35/100.
- Streak 12 hari.
- Total XP 1.135.

Untuk kembali ke data awal, buka **Profil → Atur ulang data contoh**.

## Struktur proyek

```text
App.tsx                    Navigasi utama, penyimpanan lokal, dan lembar rincian
src/data.ts                Topik Day 1–30, komposisi XP, soal Day 12, kartu kata
src/theme.ts               Warna dan font
src/types.ts               Tipe data TypeScript
src/components/ui.tsx      Komponen bersama dan navigasi bawah
src/screens/               Beranda, Perjalanan, Kartu Kata, Progres, Profil, Sesi
scripts/validate-content.mjs
assets/                    Ikon aplikasi dan splash
```

## Catatan milestone ini

- Bahasa pertama yang dipakai pada materi contoh adalah Inggris; antarmuka memakai Bahasa Indonesia yang santai.
- Day selain Day 12 baru berisi topik dan komposisi soal. Soal asli 375 soal belum ditulis.
- Latihan bicara memakai contoh suara, penilaian sendiri, dan pilihan ketik dengan XP setara. Pengenalan suara otomatis belum aktif di Expo Go.
- Belum ada backend, akun, pembayaran, notifikasi terjadwal, atau build toko aplikasi.
- Git lokal sudah disiapkan. Remote GitHub ditambahkan setelah alamat repo tersedia:

```bash
git remote add origin <alamat-repo-github>
git push -u origin main
```
