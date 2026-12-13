# Panduan Mencoba CAKSA di HP

Panduan ini buat Dimas mencoba aplikasi CAKSA langsung di HP sendiri,
sebelum backend dan akun toko disiapkan. Cara ini memakai **Expo Go**,
aplikasi gratis buat menjalankan aplikasi yang sedang dibangun.

## Yang perlu disiapkan

- HP Android atau iPhone.
- Komputer yang berisi folder proyek `caksa-app`.
- Koneksi internet buat mengunduh Expo Go dan paket proyek pertama kali.

## Langkahnya

1. **Pasang Expo Go di HP.**
   Android: cari "Expo Go" di Play Store, lalu pasang.
   iPhone: cari "Expo Go" di App Store, lalu pasang.

2. **Jalankan proyek dari komputer.**
   Buka terminal di folder `caksa-app`, lalu jalankan dua perintah ini:

   ```bash
   npm install
   npx expo start
   ```

   Perintah pertama cukup dijalankan sekali (atau sesudah ada paket
   baru). Perintah kedua menampilkan kode QR di terminal dan harus
   tetap berjalan selama kamu mencoba aplikasinya.

3. **Pindai kode QR.**
   - Android: buka Expo Go, ketuk "Scan QR code", arahkan kamera ke
     kode QR di terminal.
   - iPhone: buka aplikasi Kamera bawaan, arahkan ke kode QR, lalu
     ketuk pemberitahuan yang muncul.

   Cara ini paling lancar bila HP dan komputer memakai Wi-Fi yang
   sama.

4. **Kalau Wi-Fi-nya berbeda atau kode QR tidak mau tersambung,**
   hentikan perintah di terminal (Ctrl+C), lalu jalankan:

   ```bash
   npx expo start --tunnel
   ```

   Pindai kode QR yang baru. Jalur tunnel memang sedikit lebih
   lambat membuka aplikasi pertama kali, tapi bisa dipakai dari
   jaringan mana pun.

5. **Mulai dari layar sambutan.**
   Pengguna baru disambut maskot CAKSA, memilih tujuan dan jam
   belajar, lalu bisa mencoba tes penempatan 10 soal atau langsung
   mulai Day 1. Progres tersimpan di HP itu sendiri, jadi menutup
   dan membuka aplikasi tidak menghapus streak atau XP.

## Cek ulang perbaikan 12 Desember 2026 (sekitar 5 menit)

Dua perbaikan suara sudah ter-push dan menunggu dengar ulang di HP.
Cukup satu kali ambil kode terbaru, lalu cek tiga hal ini berurutan:

1. Di komputer: `git pull`, lalu jalankan ulang `npx expo start`
   dan buka lagi aplikasinya di HP.
2. **Speaker Kartu Kata:** buka Kartu Kata, ketuk tombol speaker di
   sisi depan kartu. Lulus kalau suara kata bahasa Inggrisnya keluar
   **dan kartunya tidak ikut berbalik**. Ketuk badan kartu untuk
   membaliknya seperti biasa.
3. **Aksen pelafalan:** dengarkan kata yang sama di Kartu Kata, lalu
   satu contoh suara di sesi pelajaran. Lulus kalau bunyinya aksen
   bahasa Inggris (bukan dibaca dengan aksen Indonesia) dan temponya
   sedikit lebih pelan. Kalau masih beraksen Indonesia, buka Profil —
   di sana ada panduan memasang data suara bahasa Inggris di HP;
   itu tanda HP-nya belum punya suara Inggris, bukan aplikasinya
   yang salah pilih.
4. **Pengingat (opsional):** di Profil, nyalakan Pengingat harian
   dan pilih jam **19.00**. Kalau dinyalakan sebelum jam 19.00 dan
   sesi hari ini belum tuntas, pengingat pertama muncul **malam ini
   juga** sekitar jam 19.00. Kalau sesi hari ini sudah tuntas atau
   jam 19.00 sudah lewat, pengingat pertama muncul besok sekitar
   jam 19.00. Di Android jam tampilnya bisa bergeser sedikit karena
   hemat baterai.

Laporan baliknya cukup satu baris, misalnya: "speaker oke, aksen
oke" — atau sebutkan yang masih janggal beserta layarnya. Sesudah
dua-duanya oke, bagian suara ini bisa ditutup dan kita lanjut ke
tahap berikutnya.

## Yang perlu diperhatikan dan dilaporkan balik

Coba jalani alur ini, lalu kabari bagian yang terasa janggal:

- **Layar sambutan dan tes penempatan:** teksnya enak dibaca?
  Tombol pilihannya gampang diketuk? Hasil titik mulainya masuk akal?
- **Beranda:** chip streak di atas terbaca jelas dan tidak terpotong?
  Kartu target 100 XP rapi? Tombol mulai sesi gampang ditemukan?
- **Sesi pelajaran:** soal pilihan ganda, mendengar, menyusun kata,
  memasangkan kata, dan bicara. Ada teks yang terpotong, tombol yang
  susah diketuk, atau suara contoh yang tidak keluar?
- **Tombol tengah Kalender Berkilau:** membuka peta Day 1–30 dengan
  benar? Lencana Day-nya terbaca?
- **Kartu Kata:** kartu berputar dengan halus saat diketuk?
  Tombol penilaian Ulang/Sulit/Bagus/Mudah cukup besar?
- **Progres:** grafik XP dan label Day-nya jelas? Box XP bisa
  diketuk dan rinciannya terbaca?
- **Profil dan mode gelap:** nyalakan mode gelap, lalu kelilingi
  semua layar. Ada teks yang susah dibaca atau warna yang bertabrakan?
- **Pengingat:** sesudah sesi pertama tuntas, aplikasi menawarkan
  pengingat harian. Coba terima dan juga coba tolak (lewat atur ulang
  progres di Profil), lalu lihat apakah tampilannya tetap ramah.

Kalau menemukan yang janggal, catat tiga hal: **di layar apa, apa yang
terjadi, dan kalau bisa tangkapan layarnya**. Itu cukup buat saya
memperbaikinya dengan tepat.

## Batasan Expo Go yang perlu diketahui

- **Ikon aplikasi belum tampil sebagai ikon di layar HP.** Di Expo Go,
  CAKSA berjalan di dalam aplikasi Expo Go, jadi ikon kalender
  berkilau dan splash screen CAKSA baru terlihat pada build
  tersendiri nanti.
- **Pengingat belajar adalah notifikasi lokal** dari HP itu sendiri,
  maksimal 1 kali sehari sekitar jam pilihanmu. Di Android, jam
  tampilnya bisa bergeser sedikit karena kebijakan hemat baterai
  sistem. Notifikasi jarak jauh tidak dipakai CAKSA.
- **Pengenalan suara otomatis belum aktif.** Soal bicara memakai
  contoh suara, penilaian sendiri, dan pilihan ketik ber-XP setara.
  Mikrofon tidak dipakai dan tidak ada suara yang direkam.
- **Progres tersimpan lokal di HP.** Belum ada akun dan sinkronisasi,
  sesuai keputusan: backend menyusul sesudah UI selesai. Menghapus
  Expo Go atau datanya ikut menghapus progres percobaan ini.
- Kecepatan membuka pertama kali lewat tunnel bisa lebih lambat
  daripada aplikasi jadi; itu wajar pada tahap percobaan.
