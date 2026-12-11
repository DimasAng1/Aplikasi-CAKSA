import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

// Memuat data asli aplikasi (src/data.ts + src/exercises.ts) dengan
// mentranspilasikannya sebentar, supaya yang diperiksa adalah objek
// yang benar-benar dipakai aplikasi, bukan tebakan dari teks file.
async function loadAppData() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'caksa-validate-'));
  const transpile = (file) => {
    const source = fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
    return ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText;
  };
  fs.writeFileSync(path.join(dir, 'exercises.mjs'), transpile('exercises.ts'));
  const dataJs = transpile('data.ts').replace("from './exercises'", "from './exercises.mjs'");
  fs.writeFileSync(path.join(dir, 'data.mjs'), dataJs);
  return import(pathToFileURL(path.join(dir, 'data.mjs')).href);
}

const {
  DAY_TOPICS,
  FLASHCARDS,
  PLACEMENT_QUESTIONS,
  dayPlan,
  exercisesForDay,
  hasExercises,
  placementStartDay,
} = await loadAppData();

const XP_BY_DIFFICULTY = { Mudah: 5, Sedang: 10, Sulit: 15, Bicara: 20 };
const errors = [];
const check = (ok, message) => {
  if (!ok) errors.push(message);
};

// Komposisi tiap tahap harus berjumlah tepat 100 XP.
for (let stage = 0; stage < 6; stage += 1) {
  const plan = dayPlan(stage * 5 + 1);
  check(
    plan.easy + plan.medium + plan.hard + plan.speak === plan.total,
    `Tahap ${plan.stage}: jumlah soal tidak cocok dengan total ${plan.total}`,
  );
  const xp = plan.easy * 5 + plan.medium * 10 + plan.hard * 15 + plan.speak * 20;
  check(xp === 100, `Tahap ${plan.stage}: total XP ${xp}, harusnya 100`);
}

const seenIds = new Set();
const playableDays = [];
for (let day = 1; day <= 30; day += 1) {
  if (hasExercises(day)) playableDays.push(day);
}
// Day 1–30 wajib lengkap: seluruh program 375 soal.
for (let day = 1; day <= 30; day += 1) {
  check(hasExercises(day), `Day ${day} (${DAY_TOPICS[day - 1]}) belum punya soal`);
}

let totalExercises = 0;
for (const day of playableDays) {
  const plan = dayPlan(day);
  const exercises = exercisesForDay(day);
  totalExercises += exercises.length;
  const label = `Day ${day} (${DAY_TOPICS[day - 1]})`;

  check(
    exercises.length === plan.total,
    `${label}: ${exercises.length} soal, harusnya ${plan.total}`,
  );
  const counts = { Mudah: 0, Sedang: 0, Sulit: 0, Bicara: 0 };
  let xpTotal = 0;
  exercises.forEach((exercise, index) => {
    counts[exercise.difficulty] += 1;
    xpTotal += exercise.xp;
    const at = `${label} soal ${index + 1} (${exercise.id})`;

    check(!seenIds.has(exercise.id), `${at}: id soal dobel`);
    seenIds.add(exercise.id);
    check(
      exercise.id.startsWith(`d${String(day).padStart(2, '0')}-`),
      `${at}: id tidak sesuai nomor Day`,
    );
    check(
      exercise.xp === XP_BY_DIFFICULTY[exercise.difficulty],
      `${at}: XP ${exercise.xp} tidak cocok dengan tingkat ${exercise.difficulty}`,
    );
    if (index > 0) {
      check(
        exercise.xp >= exercises[index - 1].xp,
        `${at}: urutan soal harus mudah ke sulit`,
      );
    }
    check(Boolean(exercise.explain?.trim()), `${at}: penjelasan kosong`);
    check(!/\blagi\b/i.test(JSON.stringify(exercise)), `${at}: ada kata "lagi" yang dihindari`);

    if (exercise.type === 'choice' || exercise.type === 'listen') {
      check(Array.isArray(exercise.options) && exercise.options.length >= 3, `${at}: pilihan jawaban kurang`);
      check(
        new Set(exercise.options).size === exercise.options.length,
        `${at}: pilihan jawaban ada yang dobel`,
      );
      check(
        Number.isInteger(exercise.answerIndex) &&
          exercise.answerIndex >= 0 &&
          exercise.answerIndex < exercise.options.length,
        `${at}: kunci jawaban di luar pilihan`,
      );
      check(Boolean(exercise.say?.trim()), `${at}: teks suara kosong`);
    }
    if (exercise.type === 'build') {
      const bank = [...(exercise.words ?? [])];
      for (const token of exercise.answerTokens ?? []) {
        const found = bank.indexOf(token);
        check(found >= 0, `${at}: kata jawaban "${token}" tidak ada di bank kata`);
        if (found >= 0) bank.splice(found, 1);
      }
      check((exercise.answerTokens ?? []).length >= 3, `${at}: kalimat jawaban terlalu pendek`);
    }
    if (exercise.type === 'match') {
      const pairs = exercise.pairs ?? [];
      check(pairs.length >= 4, `${at}: pasangan kata kurang dari 4`);
      check(new Set(pairs.map(([left]) => left)).size === pairs.length, `${at}: kata kiri ada yang dobel`);
      check(new Set(pairs.map(([, right]) => right)).size === pairs.length, `${at}: kata kanan ada yang dobel`);
    }
    if (exercise.type === 'speak') {
      check(exercise.difficulty === 'Bicara', `${at}: soal bicara harus tingkat Bicara`);
      check(Boolean(exercise.phrase?.trim() && exercise.sub?.trim()), `${at}: kalimat bicara atau artinya kosong`);
      check(
        index >= exercises.length - plan.speak,
        `${at}: soal bicara harus berada di bagian akhir sesi`,
      );
    }
  });

  check(counts.Mudah === plan.easy, `${label}: soal mudah ${counts.Mudah}, harusnya ${plan.easy}`);
  check(counts.Sedang === plan.medium, `${label}: soal sedang ${counts.Sedang}, harusnya ${plan.medium}`);
  check(counts.Sulit === plan.hard, `${label}: soal sulit ${counts.Sulit}, harusnya ${plan.hard}`);
  check(counts.Bicara === plan.speak, `${label}: soal bicara ${counts.Bicara}, harusnya ${plan.speak}`);
  check(xpTotal === 100, `${label}: total XP ${xpTotal}, harusnya tepat 100`);
}

check(playableDays.length === 30, `Day yang bisa dimainkan ${playableDays.length}, harusnya 30`);
check(totalExercises === 375, `Total soal ${totalExercises}, harusnya tepat 375`);

// Tes penempatan: 10 soal campuran dari materi yang sudah ada.
check(PLACEMENT_QUESTIONS.length === 10, `Tes penempatan berisi ${PLACEMENT_QUESTIONS.length} soal, harusnya 10`);
const placementIds = new Set(PLACEMENT_QUESTIONS.map(({ exercise }) => exercise.id));
check(placementIds.size === PLACEMENT_QUESTIONS.length, 'Tes penempatan punya soal dobel');
const placementCounts = { Mudah: 0, Sedang: 0, Sulit: 0, Bicara: 0 };
for (const { sourceDay, exercise } of PLACEMENT_QUESTIONS) {
  placementCounts[exercise.difficulty] += 1;
  check(
    exercisesForDay(sourceDay).some((item) => item.id === exercise.id),
    `Soal tes ${exercise.id} tidak ditemukan di Day ${sourceDay}`,
  );
  check(!/\blagi\b/i.test(JSON.stringify(exercise)), `Soal tes ${exercise.id}: ada kata "lagi" yang dihindari`);
}
check(placementCounts.Mudah === 3, `Tes penempatan soal mudah ${placementCounts.Mudah}, harusnya 3`);
check(placementCounts.Sedang === 3, `Tes penempatan soal sedang ${placementCounts.Sedang}, harusnya 3`);
check(placementCounts.Sulit === 4, `Tes penempatan soal sulit ${placementCounts.Sulit}, harusnya 4`);
check(placementCounts.Bicara === 0, 'Tes penempatan tidak memakai soal bicara nilai-sendiri');
const expectedStarts = [1, 1, 1, 1, 6, 6, 11, 11, 16, 16, 21];
expectedStarts.forEach((expected, score) => {
  check(
    placementStartDay(score) === expected,
    `Skor tes ${score} mulai Day ${placementStartDay(score)}, harusnya Day ${expected}`,
  );
});

// Kartu kata: semua kolom terisi dan tidak ada kata dobel.
const seenWords = new Set();
for (const card of FLASHCARDS) {
  for (const field of ['word', 'phonetic', 'meaning', 'example', 'exampleId']) {
    check(Boolean(card[field]?.trim()), `Kartu kata "${card.word}": kolom ${field} kosong`);
  }
  const key = card.word.toLowerCase();
  check(!seenWords.has(key), `Kartu kata "${card.word}" dobel`);
  seenWords.add(key);
  check(!/\blagi\b/i.test(JSON.stringify(card)), `Kartu kata "${card.word}": ada kata "lagi" yang dihindari`);
}

check(FLASHCARDS.length === 102, `Jumlah kartu kata ${FLASHCARDS.length}, harusnya 102`);

if (errors.length > 0) {
  console.error(`Validasi konten GAGAL (${errors.length} masalah):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const perDay = playableDays
  .map((day) => `Day ${day}: ${exercisesForDay(day).length} soal`)
  .join(', ');
console.log(
  `Validasi konten lolos: 6 tahap total 100 XP/hari; ${totalExercises} soal siap dimainkan (${perDay}), ` +
    `semua Day total tepat 100 XP; ${FLASHCARDS.length} kartu kata terisi lengkap, dan tes penempatan ${PLACEMENT_QUESTIONS.length} soal siap dipakai.`,
);
