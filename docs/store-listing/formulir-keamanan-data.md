# Draf Formulir Keamanan Data — CAKSA

Jawaban draf untuk **Google Play Data safety** dan **label privasi
Apple (App Privacy)**, berdasarkan keadaan aplikasi saat ini
(diperiksa 11 Desember 2026, Milestone 1–8). Ini bahan isian,
bukan pengiriman: formulir aslinya diisi di Play Console dan App
Store Connect saat rilis, dan jawabannya perlu dicek ulang terhadap
build final.

Keadaan dasarnya: tidak ada akun, tidak ada backend, progres
tersimpan lokal di perangkat (AsyncStorage), tidak ada SDK iklan
atau analitik, notifikasi hanya pengingat lokal, tidak ada izin
mikrofon, tidak ada pembayaran.

## Jawaban per jenis data

| Jenis data | Dikumpulkan? | Dibagikan? | Keperluan | Bisa dihapus pengguna? |
| --- | --- | --- | --- | --- |
| Nama, email, nomor telepon, alamat | Tidak | Tidak | — | — |
| ID pengguna / ID perangkat / ID iklan | Tidak | Tidak | — | — |
| Lokasi (kasar maupun presisi) | Tidak | Tidak | — | — |
| Kontak, foto, berkas, kalender | Tidak | Tidak | — | — |
| Rekaman suara / audio | Tidak — mikrofon tidak dipakai | Tidak | — | — |
| Riwayat penjelajahan / pencarian | Tidak | Tidak | — | — |
| Aktivitas dalam aplikasi (progres, XP, streak, jawaban soal) | Tersimpan lokal di perangkat saja, tidak dikirim ke pengembang | Tidak | Menjalankan program belajar di perangkat itu sendiri | Ya — Profil → Atur ulang progres, atau hapus aplikasi |
| Info pembayaran | Tidak — belum ada pembayaran | Tidak | — | — |
| Kesehatan, keuangan, pesan, data sensitif lain | Tidak | Tidak | — | — |
| Crash log dan diagnostik | Tidak dikirim ke pengembang pada versi ini | Tidak | — | — |

Catatan soal "dikumpulkan": Google mendefinisikan data terkumpul
sebagai data yang dikirim keluar perangkat ke pengembang atau pihak
ketiga. Data CAKSA tidak pernah keluar perangkat, jadi jawaban
resminya "tidak mengumpulkan data". Baris aktivitas di atas dicatat
di sini supaya jujur soal data lokalnya, bukan buat diisikan sebagai
data terkumpul.

## Google Play Data safety — jawaban ringkas

- Apakah aplikasi mengumpulkan atau membagikan data pengguna yang
  wajib dinyatakan? **Tidak.**
- Apakah semua data pengguna terenkripsi saat transit? Tidak
  berlaku — tidak ada data yang dikirim.
- Apakah pengguna bisa meminta penghapusan data? Tidak berlaku
  untuk data server (tidak ada); data lokal bisa dihapus sendiri
  lewat atur ulang di Profil atau menghapus aplikasi. Bila formulir
  tetap meminta tautan penghapusan, arahkan ke kebijakan privasi.
- Praktik keamanan lain: tidak ada akun, jadi tidak ada kata sandi
  yang disimpan di mana pun.

## Apple App Privacy — jawaban ringkas

- **Data Used to Track You:** tidak ada.
- **Data Linked to You:** tidak ada.
- **Data Not Linked to You:** tidak ada yang dikumpulkan dari
  perangkat.
- Hasil label yang diharapkan: **"Data Not Collected"**.

## Jawaban yang berubah bila fitur berikutnya ditambahkan

Tandai ini sebelum mengisi formulir untuk versi mana pun sesudah
versi pertama:

- **Akun/backend/sinkronisasi** → email/nama dan progres belajar
  menjadi data terkumpul (dan terhubung ke identitas di Apple);
  perlu jalur hapus akun dan tautan penghapusan data.
- **Pembayaran Premium** → riwayat pembelian menjadi data
  terkumpul lewat toko aplikasi; nyatakan sesuai panduan Google
  dan Apple saat itu.
- **AI guru/teman belajar** → teks percakapan (dan suara, bila ada)
  dikirim ke layanan AI; menjadi data terkumpul dan mungkin
  dibagikan ke penyedia AI. Kebijakan privasi wajib menyebutnya.
- **Pengenalan suara otomatis** → audio menjadi data terkumpul
  bila diproses di server; izin mikrofon dan penjelasan tujuannya
  wajib ditambahkan.
- **Analitik/crash reporting** → aktivitas aplikasi dan diagnostik
  menjadi data terkumpul; sebutkan SDK-nya di kebijakan privasi.
- **Notifikasi jarak jauh (push)** → token perangkat menjadi data
  terkumpul. Saat ini `enableRemoteNotifications: false`.

## Pengingat sebelum mengisi formulir asli

1. Cocokkan jawaban dengan build final yang benar-benar dikirim,
   termasuk SDK yang ikut terbawa build produksi.
2. Pastikan URL kebijakan privasi sudah publik dan isinya sama
   dengan jawaban formulir ini.
3. Bila ragu pada satu baris, pilih jawaban yang lebih jujur dan
   lebih banyak menyatakan, bukan yang lebih sedikit.
