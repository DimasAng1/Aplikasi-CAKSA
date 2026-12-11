# Kebijakan Privasi CAKSA

> **Draf — belum final.** Draf ini disusun 11 Desember 2026 sesuai
> keadaan aplikasi saat ini dan perlu dibaca ulang Dimas sebelum
> diterbitkan di URL publik. Placeholder ditandai kurung siku.

Terakhir diperbarui: [ISI TANGGAL BERLAKU]

CAKSA — Cakap Kuasai Bahasa ("CAKSA", "aplikasi") adalah aplikasi
belajar bahasa Inggris dengan program 30 hari. Kebijakan ini
menjelaskan data apa yang diproses aplikasi dan pilihan yang kamu
punya.

## Ringkasan singkat

- CAKSA tidak meminta kamu membuat akun.
- Progres belajarmu tersimpan **lokal di perangkatmu sendiri**,
  bukan di server kami.
- CAKSA tidak menampilkan iklan dan tidak memakai alat pelacakan
  atau analitik pihak ketiga.
- CAKSA tidak menjual atau membagikan data pribadimu ke pihak mana
  pun, karena data itu memang tidak pernah sampai ke kami.

## Data yang tersimpan di perangkatmu

Agar program belajar bisa berjalan, aplikasi menyimpan data berikut
di penyimpanan lokal perangkat (AsyncStorage):

- progres program 30 hari: Day yang tuntas, XP, streak, rekor
  streak, pencapaian, dan riwayat sesi;
- hasil tes penempatan dan titik mulai belajarmu;
- penilaian serta jadwal ulangan kartu kata;
- waktu belajar yang tercatat di aplikasi;
- pilihanmu: tujuan belajar, jam belajar/pengingat, mode gelap,
  dan suara.

Data ini tidak dikirim ke server kami dan tidak bisa kami lihat.
Bila kamu mengganti HP, data ini tidak ikut berpindah, karena memang
tidak ada akun atau sinkronisasi pada versi ini.

## Izin yang diminta aplikasi

- **Notifikasi** — dipakai hanya untuk pengingat belajar lokal,
  maksimal sekali sehari pada jam pilihanmu. Pengingat dibuat dan
  dijadwalkan di perangkatmu sendiri; CAKSA tidak memakai
  notifikasi jarak jauh (push). Izin ini boleh ditolak dan bisa
  diubah kapan pun dari Profil atau pengaturan HP.
- **Mikrofon** — CAKSA **tidak** meminta izin mikrofon. Latihan
  bicara memakai contoh suara dari perangkat, penilaian sendiri,
  dan pilihan mengetik. Suaramu tidak direkam dan tidak dikirim ke
  mana pun.
- Suara contoh pada soal mendengar dan kartu kata dihasilkan oleh
  fitur text-to-speech bawaan perangkatmu.

## Iklan, analitik, dan pihak ketiga

Versi ini tidak memuat SDK iklan, SDK analitik, atau alat pelacakan
pihak ketiga. Aplikasi bisa dipakai tanpa internet untuk sesi soal
dan kartu kata.

## Anak-anak

CAKSA dibuat untuk remaja dan dewasa. Aplikasi ini tidak
mengumpulkan data pribadi dari siapa pun, termasuk anak-anak,
karena tidak ada akun dan tidak ada pengiriman data ke server.

## Menghapus datamu

Kamu memegang kendali penuh atas data lokalmu:

- buka **Profil → Atur ulang progres dan sambutan** di aplikasi
  untuk menghapus progres belajar, XP, streak, pencapaian, riwayat
  sesi, dan jadwal kartu kata; atau
- hapus aplikasi dari perangkatmu, dan seluruh data lokalnya ikut
  terhapus.

Karena data tidak pernah sampai ke server kami, tidak ada salinan
yang perlu kamu minta hapus ke kami.

## Perubahan kebijakan ini

Bila kelak CAKSA menambah akun pengguna, sinkronisasi, pembayaran,
fitur AI, analitik, atau pengenalan suara, kebijakan ini akan
diperbarui **sebelum** fitur itu dirilis, dan tanggal berlaku di
atas akan diganti. Perubahan besar akan diumumkan di dalam aplikasi
atau di halaman listing toko.

## Kontak

Pertanyaan soal kebijakan privasi ini bisa dikirim ke pengembang:

[ISI EMAIL DIMAS]

---

## Catatan penyusunan (hapus sebelum diterbitkan)

- Keadaan yang jadi dasar draf ini (diperiksa 11 Desember 2026):
  `package.json` tidak memuat SDK analitik/iklan; progres memakai
  AsyncStorage lokal; `expo-notifications` diatur
  `enableRemoteNotifications: false`; soal bicara memakai
  `expo-speech` (text-to-speech perangkat), penilaian sendiri, dan
  ketik — tidak ada perekaman suara dan tidak ada izin mikrofon.
- Draf ini **wajib ditinjau ulang** bila backend/akun, pembayaran,
  AI guru/teman belajar, analitik, atau pengenalan suara otomatis
  ditambahkan, karena jawaban di atas berubah.
- Sebelum rilis: isi email kontak dan tanggal berlaku, terbitkan
  teks final di URL publik yang bisa dibuka tanpa login (syarat
  Google Play dan App Store), lalu hapus bagian catatan ini.
