# Daftar Periksa Mutu CAKSA

Pemeriksaan menyeluruh aplikasi terhadap prototype UI yang disetujui
(`ui-aplikasi-belajar-bahasa-android`) dan PRD CAKSA versi 0.9.
Dilakukan pada Milestone 7 (persiapan rilis), 11 Desember 2026.

Cara membaca: **Sudah sesuai** berarti cocok dengan prototype/PRD.
**Berbeda** berarti ada selisih yang perlu keputusan Dimas sebelum
diubah. **Belum ada** berarti memang belum dibangun.

## Sudah sesuai

- [x] Nama **CAKSA — Cakap Kuasai Bahasa** tampil di layar sambutan,
      Profil, splash screen, dan ikon aplikasi.
- [x] Tanpa hati/nyawa dan tanpa permata di mana pun. Header Beranda
      hanya memuat bahasa aktif (EN) dan chip streak yang menonjol.
- [x] Program Day 1–30 lengkap: 375 soal, 6 tahap (Fondasi,
      Sehari-hari, Berani keluar, Rencana & cerita, Makin lancar,
      Siap ngobrol), kesulitan naik antarhari.
- [x] Komposisi soal per tahap sesuai keputusan: 15/14/13/12/11/10
      soal, XP per soal mudah 5, sedang 10, sulit 15, bicara 20,
      total tiap Day tepat 100 XP. Soal bicara di akhir sesi, soal
      sulit mulai Day 6.
- [x] Salah jawab tidak mengurangi XP; ada penjelasan, soal muncul
      kembali di akhir sesi, XP masuk penuh saat akhirnya benar.
- [x] Streak aman bila sesi Day hari itu tuntas; 1 hari beku per
      minggu kalender; pesan saat streak putus bersifat menyemangati.
      Chip streak bisa diketuk untuk rincian dan sisa hari beku.
- [x] Onboarding: sambutan maskot, pengenalan tombol tengah
      Kalender Berkilau, pilihan tujuan, jam belajar, tingkat awal,
      lalu tes penempatan 10 soal yang bisa dilewati. Hasil tes
      menentukan Day mulai di awal tahap.
- [x] Navigasi bawah 5 item: Beranda, Kartu Kata berlencana jumlah,
      tombol tengah bulat Kalender Berkilau tanpa label teks dan
      berlencana Day berjalan, Progres, Profil.
- [x] Beranda: kartu target 100 XP dengan lingkaran progres dan
      segmen soal, kartu sesi hari ini, ringkasan perjalanan yang
      bisa diketuk, dan misi harian.
- [x] Perjalanan: peta Day 1–30 per tahap dengan status tuntas,
      dilewati lewat tes, hari ini, berikutnya, dan terkunci. Day
      bisa diketuk untuk rincian topik dan komposisi; mengulang Day
      lama tidak memberi XP harian dan tidak mengubah streak.
- [x] Progres: box XP sesi terakhir bisa diketuk membuka total XP
      terkumpul dan grafik kumulatif; label grafik dua baris
      ("Day" di atas, angka di bawah); ada pencapaian.
- [x] Kartu Kata: 102 kartu bisa dibalik, ada pelafalan, suara
      contoh (TTS perangkat), arti, contoh kalimat, dan penilaian
      Ulang/Sulit/Bagus/Mudah.
- [x] Soal bicara sejak Day 1 dengan contoh suara, penilaian
      sendiri, dan pilihan ketik ber-XP setara.
- [x] Pengingat belajar lokal maksimal 1 kali sehari pada jam
      pilihan; izin diminta sesudah sesi pertama tuntas; bisa
      dimatikan dan diganti jamnya dari Profil.
- [x] Mode gelap berfungsi penuh (di PRD masih kandidat berikutnya,
      jadi ini lebih cepat dari rencana).
- [x] Semua data tersimpan lokal di HP, jadi sesi dan kartu tetap
      bisa dipakai tanpa internet.
- [x] Warna dan font mengikuti prototype: hijau utama, kuning
      aksen, koral, Plus Jakarta Sans. Teks antarmuka friendly
      Bahasa Indonesia; kata "lagi" nol kemunculan.
- [x] Kartu CAKSA Premium di Profil jujur menyatakan Premium belum
      dijual pada tahap ini.
- [x] Ikon aplikasi, ikon adaptif Android (termasuk monokrom),
      ikon notifikasi, favicon, dan splash screen bermerek CAKSA
      (Milestone 7, dibuat `scripts/generate-icons.py`).
- [x] Konfigurasi build EAS (`eas.json`): development, preview
      (APK buat dicoba), production (AAB buat Play Store).

## Berbeda — perlu keputusan Dimas

- [ ] **Pencapaian:** aplikasi punya 4 (7 Hari Beruntun, Day 10
      Tuntas, Berani Bicara, Day 30 Tuntas); PRD Bab 10 menyebut 5
      (Day 1 selesai, 7 hari streak, 100 kata, Day 15, Day 30).
      Mau disamakan ke daftar PRD atau pertahankan yang sekarang?
- [ ] **Statistik Progres:** PRD Bab 6 menyebut "kata dikuasai" dan
      "menit belajar minggu ini". Yang tampil sekarang: streak,
      total XP, kartu diulang, sesi tuntas. Menit belajar butuh
      pencatatan durasi sesi dulu.
- [ ] **Rincian streak:** PRD Bab 10 menyebut kalender minggu ini
      dan rekor streak terpanjang saat chip diketuk. Sekarang yang
      tampil pesan rincian dan sisa hari beku; rekor terpanjang
      belum dicatat aplikasi.
- [ ] **Jadwal ulangan kartu (SRS):** penilaian kartu tersimpan,
      tetapi jadwal pengulangan 1–3–7–14–30 hari (PRD Bab 6,
      prioritas Wajib) belum berjalan; urutan kartu masih tetap dan
      lencana Kartu Kata menunjukkan total kartu, bukan yang jatuh
      tempo. Ini pekerjaan fitur berikutnya yang paling jelas.
- [ ] **Ulangan jatuh tempo di Beranda:** PRD Bab 7–8 menyebut
      ulangan ditawarkan di Beranda. Belum ada, menunggu SRS di
      atas. (Kalender mini di Beranda memang sengaja diganti
      ringkasan perjalanan sesuai keputusan prototype.)
- [ ] **Perkiraan waktu sesi** (±5–8 menit, PRD Bab 7) belum
      ditampilkan di kartu sesi Beranda; jumlah soal sudah tampil.
- [ ] **Bahasa pertama Inggris** sudah dipakai di seluruh materi,
      mengikuti rekomendasi PRD; keputusan terbuka #1 di PRD belum
      dikunci resmi oleh Dimas.
- [ ] **Versi aplikasi masih 0.1.0.** Naik ke 1.0.0 lazimnya saat
      rilis toko pertama; keputusan pemilik.
- [ ] **Identitas paket `com.caksa.app`** (Android package dan iOS
      bundle identifier) perlu dipastikan sebelum rilis pertama,
      karena sesudah terbit di Play Store tidak bisa diganti.
- [ ] **`supportsTablet: true`** di app.json: PRD fokus HP dan
      tablet khusus di luar rencana. iPad tetap bisa menjalankan
      aplikasi; mau dimatikan atau dibiarkan?
- [ ] **Topik per unit** di aplikasi lebih rinci per Day daripada
      tabel unit PRD Bab 9, mengikuti keputusan komposisi soal.
      Dicatat saja, tidak ada yang keliru.

## Belum ada

- [ ] Backend dan akun pengguna (email/Google), sinkronisasi antar
      perangkat, dan fitur hapus akun.
- [ ] Pembayaran Premium lewat pembelian dalam aplikasi.
- [ ] Pengenalan suara otomatis dan izin mikrofon; latihan bicara
      saat ini memakai contoh suara, penilaian sendiri, dan ketik.
- [ ] Musim berikutnya Day 31–60.
- [ ] AI guru/teman belajar (fase berikutnya setelah pengguna
      cukup banyak, keputusan Dimas 11 Desember 2026).
- [ ] Kebijakan privasi, formulir Data safety Google Play, label
      privasi App Store, dan materi listing toko (screenshot,
      deskripsi, ikon toko 512×512 bisa diturunkan dari ikon yang
      ada).
- [ ] Analitik untuk metrik PRD Bab 12 (aktivasi, retensi, dan
      sebagainya).
- [ ] Akun Expo/EAS, Google Play Console, dan Apple Developer
      (langkahnya ada di README, bagian Persiapan rilis).
- [ ] Verifikasi di HP fisik: tampilan dan sentuhan lewat Expo Go
      maupun build preview, ketepatan pengingat, ukuran unduhan
      awal < 50 MB, dan Beranda tampil < 3 detik di HP kelas
      menengah belum diukur di perangkat sungguhan.

## Perbaikan kecil pada Milestone 7

- Teks onboarding yang menyebut pengingat "menyusul pada tahap
  berikutnya" diperbarui, karena pengingat terjadwal sudah jalan
  sejak Milestone 6.
- Teks selesai Kartu Kata yang menjanjikan kartu sulit tampil lebih
  cepat dilunakkan menjadi jujur, karena jadwal SRS belum berjalan.
- Teks Perjalanan dan Progres soal musim berikutnya diubah dari
  "terbuka" menjadi "sedang disiapkan", karena Day 31–60 belum ada.
- Warna latar ikon adaptif Android diselaraskan ke hijau tema
  (#0a7d5f) dan ikon notifikasi dipasang di konfigurasi plugin.
