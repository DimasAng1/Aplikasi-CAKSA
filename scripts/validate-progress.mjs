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
  completeCurrentDay,
  finishOnboarding,
  freezeRemainingThisWeek,
  initialProgress,
  migrateLegacyProgress,
  normalizeProgressForDate,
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
    'dan data contoh lama dimigrasi dengan aman.',
);
