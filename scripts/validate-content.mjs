import fs from 'node:fs';

const data = fs.readFileSync(new URL('../src/data.ts', import.meta.url), 'utf8');
const plans = [
  [15, 12, 2, 0, 1],
  [14, 11, 1, 1, 1],
  [13, 9, 2, 1, 1],
  [12, 7, 3, 1, 1],
  [11, 6, 2, 2, 1],
  [10, 5, 2, 1, 2],
];
for (const [total, easy, medium, hard, speak] of plans) {
  if (easy + medium + hard + speak !== total) throw new Error(`Jumlah soal tidak cocok: ${total}`);
  const xp = easy * 5 + medium * 10 + hard * 15 + speak * 20;
  if (xp !== 100) throw new Error(`Total XP bukan 100: ${xp}`);
}
const exerciseBlock = data.split('export const DAY_12_EXERCISES')[1].split('export const FLASHCARDS')[0];
const xpValues = [...exerciseBlock.matchAll(/xp: (\d+)/g)].map((match) => Number(match[1]));
if (xpValues.length !== 13) throw new Error(`Day 12 harus 13 soal, ditemukan ${xpValues.length}`);
if (xpValues.reduce((sum, xp) => sum + xp, 0) !== 100) throw new Error('Total XP Day 12 bukan 100');
const counts = xpValues.reduce((acc, xp) => ({ ...acc, [xp]: (acc[xp] ?? 0) + 1 }), {});
if (counts[5] !== 9 || counts[10] !== 2 || counts[15] !== 1 || counts[20] !== 1) {
  throw new Error(`Komposisi Day 12 tidak cocok: ${JSON.stringify(counts)}`);
}
console.log('Validasi konten lolos: 6 tahap total 100 XP/hari; Day 12 berisi 13 soal (9/2/1/1) total 100 XP.');
