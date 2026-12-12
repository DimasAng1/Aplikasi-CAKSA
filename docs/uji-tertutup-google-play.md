# Daftar Periksa Uji Tertutup Google Play CAKSA

Dibuat 12 Desember 2026, supaya tahap ini tidak mengagetkan di akhir.
Sumber aturan: halaman bantuan resmi Google Play Console,
"App testing requirements for new personal developer accounts"
(https://support.google.com/googleplay/android-developer/answer/14151465).

## Aturannya, singkatnya

- Berlaku untuk **akun developer personal yang dibuat setelah
  13 November 2023**. Akun organisasi tidak kena aturan khusus ini.
- Sebelum boleh mengajukan rilis publik (production), aplikasi wajib
  melewati **uji tertutup (closed testing)** dengan minimal
  **12 penguji yang terdaftar terus-menerus selama minimal 14 hari**
  pada saat pengajuan diajukan.
- Penguji yang keluar sebelum 14 hari tidak dihitung; kalau masuk
  lagi, hitungan 14 harinya mulai dari awal.
- Sesudah syarat terpenuhi, kita mengajukan akses production lewat
  Play Console dan menjawab pertanyaan singkat soal uji cobanya.
  Peninjauan Google biasanya sampai sekitar 7 hari, bisa lebih lama.
- Uji internal (internal testing) **tidak** menggantikan uji tertutup
  ini, dan penguji internal tidak bisa sekaligus jadi penguji tertutup.

Jadi urutan waktunya: aplikasi siap uji → 14 hari uji tertutup →
pengajuan + peninjauan Google → baru rilis publik. Siapkan waktu
sekitar tiga minggu dari penguji pertama masuk sampai aplikasi tayang.

## Keputusan yang perlu diambil Dimas dulu

- [ ] Akun developer Google Play atas nama **pribadi atau organisasi**?
      Ini menentukan aturan 12 penguji ini berlaku penuh atau tidak.
      Akun personal biayanya US$25 sekali bayar.
- [ ] Rilis pertama **Android dulu**, iOS menyusul (Apple US$99/tahun).
      Usulan Muse; keputusan tetap di Dimas.

## Rekrutmen penguji (mulai kumpulkan dari sekarang)

Target aman: **15 orang**, di atas minimum 12, jaga-jaga ada yang
keluar di tengah jalan. Teman, keluarga, dan kenalan cukup — yang
penting mereka mau bertahan terdaftar 14 hari.

- [ ] Tulis daftar 15 calon penguji beserta alamat email Google
      yang mereka pakai di Play Store HP-nya. Emailnya harus sama
      persis dengan akun yang masuk di Play Store, kalau beda
      undangannya tidak bisa dipakai.
- [ ] Sampaikan sejak awal ke tiap penguji: pasang aplikasinya dari
      tautan undangan, coba pakai beberapa kali selama dua minggu,
      dan **jangan keluar dari program uji sebelum 14 hari lewat**,
      walaupun sudah selesai mencoba.
- [x] Kalimat undangan singkat siap salin untuk WhatsApp sudah
      disiapkan di bawah; tinggal ganti nama dan kirim saat jalur
      uji tertutupnya sudah dibuka.

### Kalimat undangan siap salin

> Halo [Nama], saya lagi menyiapkan aplikasi belajar bahasa Inggris
> namanya CAKSA — program 30 hari, satu sesi singkat per hari.
> Boleh minta tolong jadi penguji sebelum rilis resmi? Caranya
> gampang: saya kirim tautan undangannya, kamu pasang aplikasinya
> dari tautan itu, lalu coba pakai sebentar beberapa kali selama
> dua minggu. Satu hal penting: jangan keluar dari program
> ujinya sebelum 14 hari lewat, walaupun sudah selesai mencoba —
> Google mensyaratkan penguji tetap terdaftar selama itu. Kalau
> ada tampilan atau suara yang terasa janggal, kabari saya saja.
> Terima kasih banyak ya!

## Saat uji tertutup berjalan

- [ ] Buat jalur closed testing di Play Console dan unggah build
      rilis (AAB) dari EAS.
- [ ] Kirim tautan undangan ke 15 penguji; cek jumlah yang benar-benar
      sudah terdaftar (opted in) di Play Console, bukan cuma terkirim.
- [ ] Beri tugas coba yang ringan dan jelas, misalnya: selesaikan
      halaman sambutan, tuntaskan sesi Day 1, coba Kartu Kata, dan
      nyalakan mode gelap. Penguji yang benar-benar memakai aplikasi
      membuat pengajuan production lebih kuat.
- [ ] Catat masukan penguji dan perbaikan yang dilakukan — pertanyaan
      pengajuan production menanyakan hal ini.
- [ ] Di hari ke-14 atau sesudahnya, pastikan masih ada minimal
      12 penguji yang terdaftar terus-menerus, lalu ajukan akses
      production.

## Yang belum perlu dilakukan sekarang

Membeli akun Play, mengunggah build, dan mengundang penguji belum
perlu hari ini. Yang berguna dari sekarang hanya dua hal: memutuskan
jenis akun, dan mulai mengumpulkan 15 nama calon penguji supaya
14 harinya tidak tertunda urusan mencari orang.
