# Cek semua tombol CAKSA

Pemeriksaan end-to-end semua elemen yang bisa diketuk, dilakukan
11 Desember 2026 sesudah UI selesai, sebelum backend. Cara memeriksanya:
pengujian otomatis menekan tombol sungguhan di dalam aplikasi
(`npm test`, berkas `__tests__/alur-tombol.test.tsx`), ditambah membaca
kode tiap penangan ketuk untuk memastikan tujuannya ada.

Yang **tidak** bisa dibuktikan dari komputer: sentuhan jari sungguhan,
bunyi suara dari speaker HP, dan notifikasi pengingat yang benar-benar
muncul. Itu tetap perlu dibuktikan Dimas di HP lewat Expo Go
(panduan: `docs/coba-di-hp.md`). Di pengujian, suara dan notifikasi
diganti tiruan, jadi yang terbukti adalah tombolnya memanggil fungsi
yang benar, bukan bunyinya keluar.

## Hasil ringkas

- 26 pengujian alur, semuanya lolos.
- 5 bug ditemukan dan diperbaiki (rincian di bawah).
- Tidak ada tombol mati: setiap elemen yang bisa diketuk memberi
  tanggapan, entah berpindah layar, membuka panel, membuka penjelasan,
  atau mengubah pengaturan.

## Bug yang ditemukan dan diperbaiki

1. **Jawaban bisa terhitung dua kali.** Di soal menyusun kalimat dan
   soal bicara, menekan tombol cek dua kali mengirim jawaban dua kali,
   jadi XP bisa masuk dobel. Sekarang satu soal hanya dijawab sekali
   per giliran, dan tombol cek terkunci sesudah ditekan.
2. **Sakelar "Efek suara" di Profil tidak mengendalikan apa pun.**
   Sekarang sakelar itu mengatur suara contoh otomatis (soal dengar
   yang berbunyi sendiri, bunyi saat memilih dan menjawab benar).
   Tombol speaker manual tetap selalu bisa dipakai, dan keterangan
   sakelarnya ditulis jujur sesuai fungsinya.
3. **Tombol mikrofon tidak memutar contoh.** Teksnya bilang
   "dengarkan contohnya", tapi menekan mikrofon tidak membunyikan
   apa pun. Sekarang mikrofon memutar contoh kalimatnya.
4. **Ketukan cepat di soal memasangkan kata bisa mengacaukan pilihan.**
   Saat pasangan salah sedang ditampilkan sebentar, ketukan berikutnya
   kini ditahan sampai tampilannya bersih.
5. **Ketukan ganda penilaian kartu kata** bisa menilai kartu
   berikutnya tanpa sengaja. Sekarang ada jeda kunci setengah detik.
   Sekalian, penghitung waktu jawaban yang tertinggal saat pengguna
   keluar pelajaran di tengah jalan kini dibersihkan, jadi tidak ada
   jawaban yang terkirim sesudah layar ditinggalkan.

## Inventaris tombol dan hasil per alur

### Onboarding dan tes penempatan — lolos

- Tombol "Yuk, mulai" masuk ke pilihan tujuan.
- Semua pilihan tujuan (4), jam belajar (3), dan tingkat awal (3)
  bisa dipilih dan tandanya berpindah.
- Tombol "Lanjut" di tiap langkah; tombol kembali (panah) di langkah
  tujuan, jam, dan tingkat membawa ke langkah sebelumnya.
- "Coba tes singkat" masuk tes; "Langsung mulai Day 1 saja" melewati
  tes dan masuk Beranda Day 1.
- Tes penempatan: memilih jawaban, "Cek jawaban", umpan balik benar
  dan salah, "Soal berikutnya", "Lewati tes, mulai Day 1 saja" di
  tengah tes, dan sesudah 10 soal benar semua: layar hasil Day 21,
  tombol "Mulai dari Day 21" dan "Saya mau mulai Day 1 saja".
- Catatan: di layar tes dan layar hasil tidak ada tombol kembali,
  memang disengaja; jalan keluarnya lewat tombol lewati dan pilihan
  Day 1.

### Navigasi bawah — lolos

- Beranda, Kartu Kata (dengan lencana jumlah jatuh tempo), tombol
  tengah Kalender Berkilau tanpa label teks berlencana Day berjalan,
  Progres, dan Profil: semuanya berpindah layar yang benar.

### Beranda — lolos

- Chip bendera EN dan chip streak membuka penjelasan; sisa hari beku tampil di rincian streak (chip hari beku di baris atas sudah dihapus sesuai prototype).
- Tombol sesi: "Mulai Day N", "Lanjut belajar", "Intip Day berikutnya
  di perjalanan" sesudah sesi tuntas, dan "Ulang Day 30" sesudah
  program selesai.
- Kartu "Ulangan kartu hari ini" dan tombol "Yuk" misi masuk Kartu
  Kata; kartu ringkasan perjalanan masuk peta Perjalanan.

### Sesi pelajaran — lolos

- Tombol keluar (X): pilihan "Lanjut belajar aja" tetap di sesi,
  "Iya, keluar dulu" menyimpan progres dan kembali ke Beranda.
- Pilihan ganda dan mendengar: tombol speaker, tombol pelan, semua
  pilihan jawaban, "Cek jawaban" (terkunci sebelum memilih dan
  sesudah dicek).
- Menyusun kalimat: memilih kata dari bank kata, menghapus kata dari
  susunan, "Cek jawaban" hanya menjawab sekali.
- Memasangkan kata: memilih pasangan kiri-kanan, pasangan salah
  tercatat, semua pasangan benar menuntaskan soal.
- Bicara: mikrofon memutar contoh dan membuka tombol "Saya sudah
  mengucapkan", "Ketik aja" berpindah ke ketik, "Balik ke latihan
  bicara", "Cek jawaban" ketik, dan "Lewati dulu aja" memberi XP
  setara.
- Umpan balik: "Lanjut, yuk" dan "Lihat hasil sesi"; soal yang salah
  muncul kembali di akhir sesi dan XP-nya masuk penuh saat benar.
- Layar selesai: "Balik ke beranda" dan "Ulang kartu kata".
- Alur penuh Day 1 (15 soal, satu sengaja salah) dituntaskan oleh
  pengujian dari soal pertama sampai layar "Day 1 tuntas!".

### Kartu Kata — lolos

- Ketuk kartu membalik ke arti dan kembali ke depan.
- Tombol speaker di kartu membunyikan kata tanpa ikut membalik kartu.
- Penilaian Ulang, Sulit, Bagus, Mudah: lanjut ke kartu berikutnya
  dan jadwal ulangannya mengikuti jeda 1–3–7–14–30 hari.
- Keadaan semua kartu terjadwal menampilkan "Ulangan hari ini beres!".

### Perjalanan dan panel Day — lolos

- Tombol hero: mulai/lanjut sesi, "Intip Day berikutnya buat besok"
  membuka panel Day besok, "Ulang Day 30" sesudah program selesai.
- Ke-30 sel Day bisa diketuk dan membuka panel rincian yang benar:
  Day hari ini (tombol mulai/lanjut), Day selesai ("Ulangi materi"),
  Day dilewati tes ("Mainkan sebagai ulangan"), Day besok dan Day
  terkunci (tombol nonaktif "Mulai besok"/"Masih terkunci", bukan
  tombol mati tanpa keterangan).
- Panel ditutup lewat area gelap di luar panel.

### Progres dan rincian XP — lolos

- Box "XP sesi terakhir" membuka rincian total XP dan grafik.
- "Nanti saja" menutup panel, tombol mulai/lanjut masuk sesi, dan
  sesudah sesi tuntas tombolnya "Paham, makasih!" yang menutup panel.
- Pencapaian dan statistik bersifat tampilan, tidak ada tombol
  tersembunyi di sana.

### Profil dan pengaturan — lolos

- Tombol "Lihat rencana Premium" membuka penjelasan jujur bahwa
  Premium belum dijual.
- Sakelar pengingat: mati, nyala, dan alur mengaktifkan dari keadaan
  izin belum diberikan (penjelasan, tombol "Aktifkan", izin, sakelar
  menyala). Tombol "Buka pengaturan" muncul bila izin ditolak.
- Chip jam pengingat 07.00, 12.00, 19.00 bisa dipilih.
- Sakelar mode gelap dan sakelar suara benar-benar mengubah keadaan;
  sakelar suara terbukti menghentikan suara otomatis dan speaker
  manual tetap bunyi.
- Baris "Unduh buat offline", "Program 30 hari", "Ubah profil", dan
  "Privasi & data" membuka penjelasan. Dua yang terakhir memang
  menunggu akun/backend, dan teksnya menyatakan itu apa adanya.
- "Atur ulang progres dan sambutan": "Batal" tetap di Profil,
  "Atur ulang" menghapus progres dan kembali ke layar sambutan.

### Panel bawah — lolos

- Area gelap di luar panel menutup panel Day dan panel XP.
- Tombol di dalam kedua panel sudah diperiksa di bagian Perjalanan
  dan Progres di atas.

## Cara menjalankan ulang pemeriksaannya

```bash
npm test
```

Satu perintah itu menjalankan 26 pengujian alur tombol. Pengujian
memakai tiruan untuk penyimpanan lokal, suara, notifikasi, ikon, dan
font, jadi hasilnya membuktikan alur ketuk dan perpindahan layar,
bukan bunyi atau notifikasi di HP sungguhan.
