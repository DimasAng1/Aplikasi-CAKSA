import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

// Memuat logika progres asli aplikasi dengan mentranspilasikannya
// sebentar, sama seperti pemeriksa konten.
async function loadProgressLogic() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'caksa-progress-'));
  const transpile = (file) => {
    const source = fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
    return ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText;
  };
  fs.writeFileSync(path.join(dir, 'exercises.mjs'), transpile('exercises.ts'));
  fs.writeFileSync(
    path.join(dir, 'data.mjs'),
    transpile('data.ts').replace("from './exercises'", "from './exercises.mjs'"),
  );
  fs.writeFileSync(
    path.join(dir, 'progress.mjs'),
    transpile('progress.ts').replace("from './data'", "from './data.mjs'"),
  );
  const data = await import(pathToFileURL(path.join(dir, 'data.mjs')).href);
  const progress = await import(pathToFileURL(path.join(dir, 'progress.mjs')).href);
  return { ...data, ...progress };
}

const {
  FLASHCARDS,
  addStudySeconds,
  completeCurrentDay,
  dueFlashcards,
  finishOnboarding,
  formatStudyMinutes,
  freezeRemainingThisWeek,
  initialProgress,
  masteredWordCount,
  migrateLegacyProgress,
  nextCardInterval,
  normalizeProgressForDate,
  orderedFlashcards,
  rateFlashcard,
  sessionEstimateLabel,
  studySecondsThisWeek,
  syncAchievements,
  weekStartKey,
} = await loadProgressLogic();

const errors = [];
const check = (ok, message) => {
  if (!ok) errors.push(message);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Pengguna baru mulai bersih dan masuk sambutan.
check(initialProgress.onboardingComplete === false, 'Pengguna baru harus masuk sambutan');
check(initialProgress.currentDay === 1, 'Pengguna baru harus disiapkan di Day 1');
check(initialProgress.streak === 0, 'Streak pengguna baru harus 0');
check(initialProgress.xpToday === 0, 'XP hari ini pengguna baru harus 0');
check(initialProgress.xpTotal === 0, 'Total XP pengguna baru harus 0');
check(initialProgress.longestStreak === 0, 'Rekor streak pengguna baru harus 0');
check(same(initialProgress.achievements, []), 'Pencapaian pengguna baru harus kosong');
check(same(initialProgress.studySecondsByDate, {}), 'Waktu belajar pengguna baru harus kosong');
check(same(initialProgress.cardSchedule, {}), 'Jadwal kartu pengguna baru harus kosong');

// Hasil tes Day 11: Day 1-10 dilewati, belum ada XP atau streak.
const placed = finishOnboarding(
  initialProgress,
  {
    goal: 'kerja',
    studyTime: '19.00',
    selfLevel: 'sudah-lumayan',
    startDay: 11,
    placementScore: 7,
  },
  '2026-12-11',
);
check(placed.currentDay === 11, 'Hasil tes harus membuka Day 11');
check(same(placed.skippedDays, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 'Day 1-10 harus ditandai dilewati');
check(placed.completedDays === 0, 'Day dilewati tidak boleh dihitung sesi tuntas');
check(placed.streak === 0 && placed.xpToday === 0 && placed.xpTotal === 0, 'Tes tidak boleh memberi streak atau XP');

// Menuntaskan sesi pertama menyalakan streak.
const firstDone = completeCurrentDay(placed, 100, '2026-12-11');
check(firstDone.todayDone === true, 'Sesi pertama harus ditandai tuntas hari ini');
check(firstDone.streak === 1, 'Streak sesudah sesi pertama harus 1');
check(firstDone.sessionXp === 100 && firstDone.xpToday === 100, 'XP sesi dan XP hari ini harus 100');
check(same(firstDone.completedDayList, [11]), 'Day 11 harus masuk daftar sesi tuntas');
check(firstDone.sessionHistory.length === 1, 'Riwayat sesi harus berisi satu sesi');

// Hari berikutnya membuka Day 12, XP harian mulai 0, streak bertahan.
const nextDay = normalizeProgressForDate(firstDone, '2026-12-12');
check(nextDay.currentDay === 12, 'Hari berikutnya harus membuka Day 12');
check(nextDay.todayDone === false, 'Hari berikutnya belum tuntas');
check(nextDay.xpToday === 0 && nextDay.sessionXp === 0, 'XP hari dan sesi berikutnya harus mulai 0');
check(nextDay.streak === 1, 'Streak kemarin harus bertahan pada pagi berikutnya');

// Sesi Day 12 tuntas keesokan harinya menaikkan streak menjadi 2.
const secondDone = completeCurrentDay(nextDay, 100, '2026-12-12');
check(secondDone.streak === 2, 'Dua hari beruntun harus membuat streak 2');

// Melewati satu tanggal penuh memakai hari beku minggu itu dan
// streak tetap jalan. Sesi tuntas terakhir Sabtu 12 Des 2026,
// Minggu 13 Des terlewat, pengguna kembali Senin 14 Des.
check(weekStartKey('2026-12-13') === '2026-12-07', 'Minggu kalender harus mulai Senin');
check(weekStartKey('2026-12-14') === '2026-12-14', 'Senin adalah awal minggunya sendiri');
const afterMissedDay = normalizeProgressForDate(secondDone, '2026-12-14');
check(afterMissedDay.currentDay === 13, 'Day berikutnya tetap Day 13 sesudah satu hari terlewat');
check(afterMissedDay.streak === 2, 'Hari beku harus menjaga streak tetap 2');
check(same(afterMissedDay.freezeUsedDates, ['2026-12-13']), 'Hari beku harus tercatat terpakai pada Minggu 13 Des');
check(afterMissedDay.freezeNoticeDate === '2026-12-14', 'Pesan hari beku harus muncul pada hari pengguna kembali');
check(
  freezeRemainingThisWeek(afterMissedDay, '2026-12-14') === 1,
  'Minggu baru mulai Senin, jadi jatah hari beku segar kembali',
);
// Menyesuaikan tanggal yang sama berulang kali tidak memakai
// hari beku dua kali.
const afterMissedAgain = normalizeProgressForDate(afterMissedDay, '2026-12-14');
check(same(afterMissedAgain.freezeUsedDates, ['2026-12-13']), 'Hari beku tidak boleh terpakai dobel');
check(afterMissedAgain.streak === 2, 'Streak harus tetap 2 pada penyesuaian berulang');

// Sesi tuntas sesudah hari beku menambah streak seperti biasa.
const mondayDone = completeCurrentDay(afterMissedDay, 100, '2026-12-14');
check(mondayDone.streak === 3, 'Sesi tuntas sesudah hari beku harus membuat streak 3');
check(mondayDone.freezeNoticeDate === null, 'Pesan hari beku hilang sesudah sesi tuntas');

// Bolos Selasa 15 Des memakai jatah minggu berjalan; bolos Rabu
// 16 Des pada minggu yang sama tidak tertutup, streak kembali 0.
const wednesdayReturn = normalizeProgressForDate(mondayDone, '2026-12-16');
check(wednesdayReturn.streak === 3, 'Bolos pertama minggu ini harus tertutup hari beku');
check(
  same(wednesdayReturn.freezeUsedDates, ['2026-12-13', '2026-12-15']),
  'Hari beku Selasa harus tercatat',
);
check(freezeRemainingThisWeek(wednesdayReturn, '2026-12-16') === 0, 'Jatah minggu ini harus habis');
const thursdayReturn = normalizeProgressForDate(wednesdayReturn, '2026-12-17');
check(thursdayReturn.streak === 0, 'Bolos kedua pada minggu yang sama membuat streak kembali 0');
check(
  thursdayReturn.streakResetNoticeDate === '2026-12-17',
  'Pesan penyemangat streak harus muncul pada hari pengguna kembali',
);

// Bolos dua hari berurutan pada minggu yang sama: hari pertama
// tertutup hari beku, hari kedua tidak, streak kembali 0.
const fridayDone = completeCurrentDay(placed, 100, '2026-12-11');
const tuesdayReturn = normalizeProgressForDate(fridayDone, '2026-12-15');
check(tuesdayReturn.streak === 0, 'Bolos Sabtu dan Minggu pada minggu yang sama harus memutus streak');
check(
  same(tuesdayReturn.freezeUsedDates, ['2026-12-12']),
  'Hari beku hanya menutup satu hari bolos pertama',
);

// Pergantian minggu menyelamatkan streak dua kali berturut-turut:
// tuntas Minggu, bolos Senin (jatah minggu baru), tuntas Selasa,
// bolos Rabu pada minggu yang sama tetap memutus streak.
const sundayPlaced = finishOnboarding(
  initialProgress,
  { goal: 'umum', studyTime: '07.00', selfLevel: 'baru-mulai', startDay: 1, placementScore: null },
  '2026-12-13',
);
const sundayDone = completeCurrentDay(sundayPlaced, 100, '2026-12-13');
const tuesdayAfterFreeze = normalizeProgressForDate(sundayDone, '2026-12-15');
check(tuesdayAfterFreeze.streak === 1, 'Bolos Senin harus tertutup jatah minggu baru');
check(same(tuesdayAfterFreeze.freezeUsedDates, ['2026-12-14']), 'Hari beku Senin harus tercatat');
const tuesdayDone = completeCurrentDay(tuesdayAfterFreeze, 100, '2026-12-15');
check(tuesdayDone.streak === 2, 'Sesi Selasa sesudah hari beku harus membuat streak 2');
const thursdayAfterSecondMiss = normalizeProgressForDate(tuesdayDone, '2026-12-17');
check(thursdayAfterSecondMiss.streak === 0, 'Bolos Rabu pada minggu yang sama harus memutus streak');

// Streak yang belum menyala tidak menghabiskan hari beku.
const idleNewUser = normalizeProgressForDate(placed, '2026-12-15');
check(idleNewUser.streak === 0, 'Pengguna yang belum mulai tetap streak 0');
check(same(idleNewUser.freezeUsedDates, []), 'Hari beku tidak terpakai sebelum streak menyala');

// Sesi belum tuntas menyeberang tanggal: Day dan soal tetap, XP harian reset.
const partial = {
  ...placed,
  questionsDone: 7,
  sessionXp: 35,
  xpToday: 35,
  xpTotal: 35,
  lastActiveDate: '2026-12-11',
};
const partialNextDate = normalizeProgressForDate(partial, '2026-12-12');
check(partialNextDate.currentDay === 11, 'Sesi belum tuntas harus tetap Day yang sama');
check(partialNextDate.questionsDone === 7, 'Soal yang sudah beres tidak boleh hilang saat tanggal berganti');
check(partialNextDate.sessionXp === 35, 'XP sesi yang sudah terkumpul tidak boleh hilang');
check(partialNextDate.xpToday === 0, 'XP kalender hari ini harus mulai 0 pada tanggal baru');
const partialDone = completeCurrentDay(partialNextDate, 65, '2026-12-12');
check(partialDone.sessionXp === 100, 'Total XP sesi yang dilanjutkan harus 100');
check(partialDone.xpToday === 65, 'XP yang masuk pada tanggal penyelesaian harus 65');
check(partialDone.xpTotal === 100, 'Total XP tidak boleh dobel saat sesi dilanjutkan');
check(partialDone.streak === 1, 'Menyelesaikan sesi pada tanggal baru harus menyalakan streak');

// Rekor streak terpanjang tidak ikut hilang saat streak putus.
check(secondDone.longestStreak === 2, 'Rekor streak harus mengikuti streak tertinggi');
check(thursdayReturn.longestStreak === 3, 'Rekor streak harus tetap 3 sesudah streak kembali 0');
const streakSeven = syncAchievements({ ...placed, streak: 7, longestStreak: 0 });
check(streakSeven.longestStreak === 7, 'Streak 7 harus tercatat sebagai rekor');
check(streakSeven.achievements.includes('streak-7'), 'Pencapaian 7 hari streak harus terbuka');
check(
  syncAchievements({ ...streakSeven, streak: 0 }).achievements.includes('streak-7'),
  'Pencapaian streak tidak boleh dicabut saat streak putus',
);
check(placed.achievements.includes('day-1'), 'Day yang dilewati lewat tes harus membuka pencapaian Day 1');
check(!placed.achievements.includes('day-15'), 'Pencapaian Day 15 belum terbuka pada Day 11');

// Tangga SRS 1-3-7-14-30 dan aturan tiap penilaian.
check(nextCardInterval(undefined, 'Ulang') === 1, 'Ulang pada kartu baru harus jeda 1 hari');
check(nextCardInterval(14, 'Ulang') === 1, 'Ulang harus kembali ke jeda 1 hari');
check(nextCardInterval(undefined, 'Sulit') === 1, 'Sulit pada kartu baru harus jeda 1 hari');
check(nextCardInterval(7, 'Sulit') === 7, 'Sulit harus menjaga jeda yang sama');
check(nextCardInterval(undefined, 'Bagus') === 1, 'Bagus pada kartu baru harus jeda 1 hari');
check(nextCardInterval(1, 'Bagus') === 3, 'Bagus harus naik dari 1 ke 3 hari');
check(nextCardInterval(3, 'Bagus') === 7, 'Bagus harus naik dari 3 ke 7 hari');
check(nextCardInterval(7, 'Bagus') === 14, 'Bagus harus naik dari 7 ke 14 hari');
check(nextCardInterval(14, 'Bagus') === 30, 'Bagus harus naik dari 14 ke 30 hari');
check(nextCardInterval(30, 'Bagus') === 30, 'Bagus mentok pada jeda 30 hari');
check(nextCardInterval(undefined, 'Mudah') === 3, 'Mudah pada kartu baru harus jeda 3 hari');
check(nextCardInterval(1, 'Mudah') === 7, 'Mudah harus naik dua tangga dari 1 ke 7 hari');
check(nextCardInterval(7, 'Mudah') === 30, 'Mudah harus naik dua tangga dari 7 ke 30 hari');
check(nextCardInterval(30, 'Mudah') === 30, 'Mudah mentok pada jeda 30 hari');

// Menilai kartu membuat jadwal, hitungan kata dikuasai, dan waktu belajar.
const cardRated = rateFlashcard(placed, 'Coffee', 'Bagus', '2026-12-11', 90);
check(cardRated.cardSchedule.Coffee.intervalDays === 1, 'Jadwal Coffee harus jeda 1 hari');
check(cardRated.cardSchedule.Coffee.dueDate === '2026-12-12', 'Coffee harus jatuh tempo besok');
check(cardRated.cardsDone === 1, 'Satu penilaian harus terhitung satu ulangan');
check(masteredWordCount(cardRated) === 1, 'Kartu Bagus harus terhitung kata dikuasai');
check(studySecondsThisWeek(cardRated, '2026-12-11') === 90, 'Waktu kartu harus masuk statistik minggu ini');
check(dueFlashcards(cardRated, '2026-12-11').length === 0, 'Kartu besok belum jatuh tempo hari ini');
check(dueFlashcards(cardRated, '2026-12-12')[0]?.word === 'Coffee', 'Coffee harus jatuh tempo pada tanggal jadwalnya');
const helloRated = rateFlashcard(cardRated, 'Hello', 'Bagus', '2026-12-11', 30);
check(
  orderedFlashcards(helloRated, '2026-12-12')[0]?.word === 'Coffee',
  'Kartu jatuh tempo harus tampil sebelum kartu baru',
);
const coffeeEasy = rateFlashcard(helloRated, 'Coffee', 'Mudah', '2026-12-12', 45);
check(coffeeEasy.cardSchedule.Coffee.intervalDays === 7, 'Mudah sesudah jeda 1 harus menjadi 7 hari');
check(coffeeEasy.cardSchedule.Coffee.dueDate === '2026-12-19', 'Jadwal Mudah harus tujuh hari kemudian');
const coffeeForgot = rateFlashcard(coffeeEasy, 'Coffee', 'Ulang', '2026-12-19', 20);
check(coffeeForgot.cardSchedule.Coffee.intervalDays === 1, 'Ulang harus mengembalikan jeda ke 1 hari');
check(masteredWordCount(coffeeForgot) === 1, 'Kata Ulang keluar dari hitungan dikuasai, Hello tetap terhitung');

// Penilaian lama tanpa jadwal dimigrasi menjadi jatuh tempo hari ini.
const legacyCards = normalizeProgressForDate(
  { ...placed, cardRatings: { Coffee: 'Mudah' }, cardSchedule: {}, lastActiveDate: '2026-12-11' },
  '2026-12-11',
);
check(legacyCards.cardSchedule.Coffee.dueDate === '2026-12-11', 'Penilaian lama harus jatuh tempo hari ini');
check(legacyCards.cardSchedule.Coffee.intervalDays === 3, 'Penilaian lama Mudah harus jeda awal 3 hari');

// Pencapaian 100 kata terbuka dari penilaian Bagus/Mudah dan tersimpan.
const hundredWords = syncAchievements({
  ...placed,
  cardRatings: Object.fromEntries(FLASHCARDS.slice(0, 100).map((card) => [card.word, 'Bagus'])),
});
check(masteredWordCount(hundredWords) === 100, 'Seratus kartu Bagus harus terhitung 100 kata dikuasai');
check(hundredWords.achievements.includes('words-100'), 'Pencapaian 100 kata harus terbuka');
const hundredForgotten = syncAchievements({
  ...hundredWords,
  cardRatings: Object.fromEntries(FLASHCARDS.slice(0, 100).map((card) => [card.word, 'Ulang'])),
});
check(masteredWordCount(hundredForgotten) === 0, 'Hitungan kata dikuasai mengikuti penilaian terakhir');
check(
  hundredForgotten.achievements.includes('words-100'),
  'Pencapaian 100 kata tidak boleh dicabut sesudah terbuka',
);

// Menit belajar minggu ini hanya menghitung Senin sampai Minggu berjalan,
// dan satu duduk belajar dibatasi 30 menit.
let study = addStudySeconds(placed, 600, '2026-12-07');
study = addStudySeconds(study, 300, '2026-12-13');
study = addStudySeconds(study, 900, '2026-12-14');
check(studySecondsThisWeek(study, '2026-12-11') === 900, 'Menit minggu ini harus menjumlah Senin sampai Minggu');
check(formatStudyMinutes(900) === '15 menit', '900 detik harus tampil 15 menit');
check(formatStudyMinutes(30) === '<1 menit', '30 detik harus tampil kurang dari 1 menit');
const cappedStudy = addStudySeconds(placed, 999999, '2026-12-11');
check(studySecondsThisWeek(cappedStudy, '2026-12-11') === 1800, 'Satu duduk belajar dibatasi 30 menit');

// Perkiraan waktu sesi mengikuti jumlah soal dan tetap di kisaran PRD.
check(sessionEstimateLabel(1) === 'sekitar 7–8 menit', 'Sesi 15 soal harus sekitar 7-8 menit');
check(sessionEstimateLabel(12) === 'sekitar 6–7 menit', 'Sesi 13 soal harus sekitar 6-7 menit');
check(sessionEstimateLabel(30) === 'sekitar 5–6 menit', 'Sesi 10 soal harus sekitar 5-6 menit');


// Data contoh lama tidak dibawa sebagai pencapaian; pengaturan tetap disimpan.
const migrated = migrateLegacyProgress({
  currentDay: 12,
  completedDays: 11,
  xpToday: 35,
  xpTotal: 1135,
  streak: 12,
  darkMode: true,
  reminder: false,
  sound: false,
});
check(migrated.onboardingComplete === false, 'Data contoh lama harus kembali ke sambutan');
check(migrated.currentDay === 1 && migrated.streak === 0 && migrated.xpTotal === 0, 'Angka contoh lama tidak boleh terbawa');
check(migrated.darkMode === true && migrated.reminder === false && migrated.sound === false, 'Pengaturan lama harus dipertahankan');

if (errors.length > 0) {
  console.error(`Validasi progres GAGAL (${errors.length} masalah):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  'Validasi progres lolos: pengguna baru mulai bersih, tes penempatan menandai Day dilewati tanpa XP, ' +
    'streak dan XP harian mengikuti tanggal, hari beku mingguan menjaga streak pada bolos pertama ' +
    'dan streak kembali 0 bila jatah minggu itu habis, sesi belum tuntas tetap bisa dilanjutkan, ' +
    'rekor streak dan pencapaian tersimpan, jadwal kartu SRS 1-3-7-14-30 berjalan dengan antrean ' +
    'jatuh tempo paling dulu, kata dikuasai dan menit belajar minggu ini terhitung dari aktivitas nyata, ' +
    'perkiraan waktu sesi mengikuti jumlah soal, dan data contoh lama dimigrasi dengan aman.',
);
