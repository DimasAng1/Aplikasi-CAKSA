# Daftar Periksa Mutu CAKSA

Pemeriksaan menyeluruh aplikasi terhadap prototype UI yang disetujui
(`ui-aplikasi-belajar-bahasa-android`) dan PRD CAKSA versi 0.9.
Dilakukan pada Milestone 7 (persiapan rilis), 11 Desember 2026.
Diperbarui pada Milestone 8: celah PRD yang tidak butuh keputusan
pemilik sudah ditutup dan dipindahkan ke bagian Sudah sesuai.
Diperbarui lagi pada penyempurnaan UI (backend ditunda atas
keputusan Dimas): audit layar per layar terhadap prototype,
perbaikan mode gelap, layar sempit, target ketuk, dan keadaan tepi;
panduan mencoba di HP ada di `docs/coba-di-hp.md`.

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
      Chip streak bisa diketuk untuk kalender minggu ini, rekor
      streak terpanjang, dan sisa hari beku.
- [x] Onboarding: sambutan maskot, pengenalan tombol tengah
      Kalender Berkilau, pilihan tujuan, jam belajar, tingkat awal,
      lalu tes penempatan 10 soal yang bisa dilewati. Hasil tes
      menentukan Day mulai di awal tahap.
- [x] Navigasi bawah 5 item: Beranda, Kartu Kata berlencana jumlah,
      tombol tengah bulat Kalender Berkilau tanpa label teks dan
      berlencana Day berjalan, Progres, Profil.
- [x] Beranda: kartu target 100 XP dengan lingkaran progres dan
      segmen soal, kartu sesi hari ini dengan perkiraan waktu
      mengikuti jumlah soal, tawaran ulangan kartu jatuh tempo,
      ringkasan perjalanan yang bisa diketuk, dan misi harian.
- [x] Perjalanan: peta Day 1–30 per tahap dengan status tuntas,
      dilewati lewat tes, hari ini, berikutnya, dan terkunci. Day
      bisa diketuk untuk rincian topik dan komposisi; mengulang Day
      lama tidak memberi XP harian dan tidak mengubah streak.
- [x] Progres: box XP sesi terakhir bisa diketuk membuka total XP
      terkumpul dan grafik kumulatif; label grafik dua baris
      ("Day" di atas, angka di bawah); statistik kata dikuasai,
      menit belajar minggu ini, dan rekor streak terpanjang;
      5 pencapaian sesuai PRD (Day 1 Selesai, 7 Hari Streak,
      100 Kata, Day 15, Day 30 Tuntas) tersimpan di progres.
- [x] Kartu Kata: 102 kartu bisa dibalik, ada pelafalan, suara
      contoh (TTS perangkat), arti, contoh kalimat, dan penilaian
      Ulang/Sulit/Bagus/Mudah dengan jadwal ulangan SRS
      1–3–7–14–30 hari. Kartu jatuh tempo diurutkan paling dulu,
      sesudah itu kartu baru; lencana navigasi menunjukkan jumlah
      jatuh tempo. Rincian Day juga menampilkan perkiraan waktu sesi.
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
- [ ] Materi listing toko: **draf siap, belum final** di
      `docs/store-listing/` (deskripsi toko, kebijakan privasi,
      formulir keamanan data, catatan rilis pertama). Masih perlu:
      persetujuan teks oleh Dimas, email kontak, kebijakan privasi
      dihosting di URL publik, pencocokan delapan contoh screenshot
      (`docs/store-listing/screenshot/`, dibuat 14 Desember 2026)
      dengan build rilis sebelum diunggah, dan
      pengisian formulir asli di Play Console / App Store Connect.
      Gambar fitur 1024×500 (`gambar-fitur-play-store.png`) dan ikon
      toko 512×512 (`ikon-play-store-512.png`) sudah dibuat
      13 Desember 2026 mengikuti ikon dan warna aplikasi; desainnya
      menunggu persetujuan Dimas sebelum dipakai.
- [ ] Analitik untuk metrik PRD Bab 12 (aktivasi, retensi, dan
      sebagainya).
- [ ] Akun Expo/EAS, Google Play Console, dan Apple Developer
      (langkahnya ada di README, bagian Persiapan rilis).
- [x] Semua tombol diperiksa end-to-end dengan pengujian otomatis
      (`npm test`, 26 alur) dan inventarisnya di `docs/cek-tombol.md`;
      5 bug ketukan diperbaiki (jawaban terhitung dua kali, sakelar
      suara tidak berfungsi, mikrofon tidak memutar contoh, ketukan
      cepat soal memasangkan, ketukan ganda penilaian kartu).
- [ ] Verifikasi di HP fisik: **sebagian sudah jalan** — 12 Desember
      2026 Dimas menjalankan CAKSA di HP sungguhan lewat Expo Go;
      halaman sambutan dibuat muat satu layar tanpa scroll dan tombol
      konfirmasi tes singkat yang tertutup di bawah sudah diperbaiki,
      lalu Dimas menyatakan halaman sambutan sudah bagus. Baris atas
      Beranda (bendera EN + chip streak, tanpa chip "1 beku") juga
      sudah disetujui Dimas di HP. Dua temuan suara pagi itu sudah
      diperbaiki dan ter-push, menunggu dengar ulang Dimas sesudah
      `git pull`: tombol speaker Kartu Kata yang malah membalik kartu,
      dan pelafalan yang beraksen Indonesia karena suara Inggris
      belum ditunjuk secara tegas. Yang masih belum terverifikasi
      di HP: sesi Day 1 sampai tuntas, ketepatan pengingat, mode
      gelap di semua layar, build preview, ukuran unduhan awal
      < 50 MB, dan Beranda tampil < 3 detik di HP kelas menengah.
- [ ] Uji tertutup Google Play: akun developer personal baru wajib
      melewati closed testing minimal 12 penguji terdaftar
      terus-menerus 14 hari sebelum boleh mengajukan rilis publik.
      Daftar periksa rekrutmen dan urutannya ada di
      `docs/uji-tertutup-google-play.md`; keputusan jenis akun
      (pribadi/organisasi) dan daftar 15 calon penguji masih
      menunggu Dimas.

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

## Penutupan celah pada Milestone 8

- Pencapaian dilengkapi menjadi 5 sesuai PRD dan tersimpan di
  progres; pencapaian yang sudah terbuka tidak dicabut.
- Statistik Progres memakai data nyata: kata dikuasai dari
  penilaian terakhir Bagus/Mudah, menit belajar minggu ini dari
  waktu sesi Day dan kartu kata, serta rekor streak terpanjang.
- Jadwal ulangan kartu SRS 1–3–7–14–30 hari berjalan; ulangan
  jatuh tempo ditawarkan di Beranda dan lencana navigasi
  menunjukkan jumlah jatuh tempo.
- Perkiraan waktu sesi tampil di kartu sesi Beranda dan rincian
  Day, mengikuti jumlah soal hari itu.

## Penyempurnaan UI terhadap prototype

Audit layar per layar (onboarding, Beranda, Kartu Kata, Perjalanan,
sesi pelajaran, Progres, Profil, mode gelap) terhadap prototype
yang disetujui. Yang diperbaiki:

- Mode gelap: latar umpan balik jawaban salah, pilihan salah, dan
  pasangan kata salah kini memakai warna gelap kemerahan (sebelumnya
  latar terang dengan teks terang, susah dibaca). Chip tingkat
  kesulitan punya varian gelap sesuai prototype. Label grafik hari
  berjalan memakai kuning di mode gelap. Label chip streak mengikuti
  warna api tema.
- Layar sempit: baris atas Beranda (bendera, chip streak, chip hari
  beku) tidak lagi berdesakan; kartu target menumpuk rapi di layar
  di bawah 380px; label sel Day, kata kartu, dan arti kartu
  mengecil otomatis bila panjang; baris jam pengingat di Profil
  membungkus rapi; kotak statistik dan lencana pencapaian tidak
  meluber.
- Target ketuk: chip streak, tombol bendera, tombol
  kembali onboarding, tombol keluar pelajaran, chip jam pengingat,
  dan tombol Yuk misi kini minimal sekitar 44px. Umpan balik ketuk
  ditambah di navigasi bawah dan baris pengaturan Profil. Navigasi
  aktif memakai pil hijau lembut di belakang ikon seperti prototype,
  dan tombol tengah berbingkai warna latar.
- Kesetiaan prototype: hero Perjalanan menjadi kartu hijau dengan
  teks putih, pil statistik tembus pandang, dan tombol putih seperti
  prototype; judul kartu target menjadi "Target Day N"; ikon ringkasan
  perjalanan berbentuk lingkaran; tombol penilaian kartu kata
  berwarna pekat; tombol speaker dan mikrofon mengikuti ukuran
  prototype; ikon umpan balik sesi berupa lingkaran putih; petunjuk
  "Lihat rincian" di Progres berbentuk pil; bilah kemajuan onboarding
  dan gelembung sambutan mengikuti prototype.
- Keadaan tepi: Profil tidak lagi menampilkan "Gabung sejak
  Desember 2026" dan "Level A1" yang mengeras — sekarang menampilkan
  Day dan tahap berjalan serta jumlah sesi tuntas. Subjudul Progres
  pengguna baru menyemangati, bukan "0 sesi sudah tuntas". Pemisah
  antar misi di Beranda tampil, dan tautan mati "Lihat lainnya"
  dibuang. Panel bawah menghormati area aman HP, dan teks umpan
  balik sesi yang panjang bisa digulir tanpa menutupi tombol lanjut.
- Panduan mencoba aplikasi untuk Dimas ditulis di
  `docs/coba-di-hp.md`, termasuk batasan Expo Go yang jujur
  (ikon aplikasi, pengingat lokal, pengenalan suara, progres lokal).

Yang tetap belum terverifikasi dari komputer ini: tampilan dan
sentuhan di HP fisik. Itu bagian Dimas lewat panduan tersebut.
