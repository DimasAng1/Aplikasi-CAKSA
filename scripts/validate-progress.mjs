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
  initialProgress,
  migrateLegacyProgress,
  normalizeProgressForDate,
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

// Melewati satu tanggal penuh membuat streak kembali 0, Day tetap lanjut.
const afterMissedDay = normalizeProgressForDate(secondDone, '2026-12-14');
check(afterMissedDay.currentDay === 13, 'Day berikutnya tetap Day 13 sesudah satu hari terlewat');
check(afterMissedDay.streak === 0, 'Streak harus kembali 0 sesudah satu hari tanpa sesi tuntas');
check(
  afterMissedDay.streakResetNoticeDate === '2026-12-14',
  'Pesan penyemangat streak harus muncul pada hari pengguna kembali',
);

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
    'streak dan XP harian mengikuti tanggal, sesi belum tuntas tetap bisa dilanjutkan, dan data contoh lama dimigrasi dengan aman.',
);
