# Catatan Rilis Pertama — CAKSA

Draf teks "Yang baru" dan daftar periksa sebelum kirim ke toko.
Disusun 11 Desember 2026; belum ada yang dikirim ke toko mana pun.

## Teks "Yang baru" versi pertama

Buat kolom catatan rilis Google Play (maksimal 500 karakter) dan
"What's New" App Store. Versi pertama biasanya cukup perkenalan
singkat:

> Selamat datang di CAKSA — Cakap Kuasai Bahasa. Rilis pertama ini
> membawa program belajar bahasa Inggris 30 hari: 375 soal, 102
> kartu kata terjadwal, tes penempatan, streak dengan hari beku,
> dan pengingat belajar harian. Tanpa nyawa yang mengunci — salah
> jawab dapat penjelasan, lalu soalnya muncul kembali di akhir
> sesi. Selamat belajar, selesaikan Day 1 hari ini.

## Daftar periksa sebelum kirim ke toko

### Akun dan biaya (dilakukan Dimas atas nama pemilik produk)

- [ ] Akun Expo (gratis) di expo.dev, lalu `eas init` sekali dari
      folder proyek supaya proyek terhubung ke akun tersebut.
- [ ] Google Play Console: daftar akun developer, bayar **US$25
      sekali bayar**, selesaikan verifikasi identitas yang diminta
      Google. Prosesnya bisa beberapa hari — mulai lebih awal.
- [ ] Apple Developer Program: daftar dan bayar **US$99 per
      tahun** (harga dapat berubah atau dalam mata uang lokal).
      Wajib buat TestFlight dan App Store.
- [ ] Perhatikan syarat akun developer baru Google Play: akun
      pribadi baru umumnya wajib uji tertutup (closed testing)
      dengan sejumlah penguji selama masa tertentu sebelum rilis
      produksi. Cek syarat persisnya di Play Console saat daftar,
      karena ketentuannya bisa berubah.

### Keputusan yang harus dikunci sebelum build produksi

- [ ] Identitas paket **`com.caksa.app`** (Android package dan iOS
      bundle identifier di `app.json`). Sesudah terbit di Play
      Store, identitas ini tidak bisa diganti.
- [ ] Versi aplikasi naik dari 0.1.0 ke **1.0.0** untuk rilis
      pertama.
- [ ] `supportsTablet: true` dibiarkan atau dimatikan (PRD fokus
      HP). Bila dibiarkan, siapkan screenshot iPad.
- [ ] Bahasa pertama Inggris dikunci resmi sebagai keputusan
      (materi sudah seluruhnya Inggris).
- [ ] Email kontak pengembang buat listing dan kebijakan privasi:
      [ISI EMAIL DIMAS].

### Materi listing dan formulir

- [ ] Baca ulang dan setujui `deskripsi-play-store.md` (nama,
      deskripsi singkat, deskripsi lengkap, kategori Pendidikan).
- [ ] Delapan contoh screenshot 1080×1920 sudah dibuat
      14 Desember 2026 di folder `screenshot/` (empat pertama
      disetujui Dimas hari itu juga). Sebelum diunggah, cocokkan
      sekali dengan build yang benar-benar akan dirilis, karena
      gambarnya contoh desain mengikuti aplikasi, bukan tangkapan
      langsung dari HP.
- [ ] Ikon toko 512×512 dan gambar fitur 1024×500 sudah dibuat
      (13 Desember 2026); desainnya disetujui Dimas sebelum dipakai.
- [ ] Kebijakan privasi (`kebijakan-privasi.md`) diisi email dan
      tanggal berlakunya, lalu **dihosting di URL publik** yang
      bisa dibuka tanpa login. URL ini wajib buat Google Play dan
      App Store.
- [ ] Formulir Data safety Google Play dan label privasi Apple
      diisi mengikuti `formulir-keamanan-data.md`, dicocokkan
      dengan build final.
- [ ] Formulir rating konten dan target usia diisi apa adanya:
      remaja/dewasa, tanpa kekerasan, tanpa konten dewasa, tanpa
      pembelian dalam aplikasi pada versi pertama.
- [ ] Verifikasi ulang ketersediaan nama CAKSA di kedua toko tepat
      sebelum kirim.

### Uji sebelum kirim

- [ ] Build preview dipasang dan dicoba di HP fisik Android (dan
      iPhone bila ada): onboarding, tes penempatan, sesi soal,
      kartu kata, pengingat, mode gelap.
- [ ] Ketepatan jam pengingat dicek di HP fisik (Android bisa
      menggeser menit tampil demi hemat baterai).
- [ ] Ukuran unduhan awal dan kecepatan tampil Beranda di HP kelas
      menengah diukur (target PRD: unduhan < 50 MB, Beranda tampil
      < 3 detik).
- [ ] Jalur uji internal/tertutup Google Play dan TestFlight Apple
      dipakai lebih dulu sebelum rilis publik.
- [ ] Pemeriksaan proyek lolos: `npm run validate:content`,
      `npm run validate:progress`, `npm run typecheck`,
      `npx expo lint`.

### Sesudah rilis pertama (pengingat)

- Jawaban formulir keamanan data dan kebijakan privasi berubah
  bila akun/backend, pembayaran, AI, analitik, atau pengenalan
  suara ditambahkan — tinjau ulang sebelum fitur itu dirilis
  (rincian di `formulir-keamanan-data.md`).
