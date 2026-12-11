import { EXERCISES_BY_DAY } from './exercises';
import type { DayPlan, Exercise, Flashcard, ProgressState } from './types';

export const DAY_TOPICS = [
  'Halo & sapaan',
  'Perkenalkan nama',
  'Asal & tempat tinggal',
  'Angka 1–20',
  'Hari & waktu',
  'Keluarga saya',
  'Rumah & ruangan',
  'Makanan favorit',
  'Minuman & pesan sederhana',
  'Warna & benda di sekitar',
  'Aktivitas harian',
  'Di kafe: memesan makanan',
  'Belanja & harga',
  'Arah & tempat umum',
  'Transportasi',
  'Cuaca & musim',
  'Hobi & kesukaan',
  'Pekerjaan & cita-cita',
  'Rutinitas & jam',
  'Rencana besok',
  'Pengalaman kemarin',
  'Liburan & perjalanan',
  'Kesehatan & perasaan',
  'Telepon & janji temu',
  'Minta tolong & izin',
  'Menyampaikan opini',
  'Cerita pendek: hariku',
  'Ngobrol santai',
  'Simulasi percakapan',
  'Ujian akhir & perayaan',
];

export const DAY_STAGES = [
  'Fondasi',
  'Sehari-hari',
  'Berani keluar',
  'Rencana & cerita',
  'Makin lancar',
  'Siap ngobrol',
];

const PLAN_TABLE: Record<number, [number, number, number, number, number]> = {
  0: [15, 12, 2, 0, 1],
  1: [14, 11, 1, 1, 1],
  2: [13, 9, 2, 1, 1],
  3: [12, 7, 3, 1, 1],
  4: [11, 6, 2, 2, 1],
  5: [10, 5, 2, 1, 2],
};

export function dayPlan(day: number): DayPlan {
  const stageIndex = Math.min(5, Math.max(0, Math.floor((day - 1) / 5)));
  const [total, easy, medium, hard, speak] = PLAN_TABLE[stageIndex];
  return { total, easy, medium, hard, speak, stage: DAY_STAGES[stageIndex] };
}

/**
 * Perkiraan waktu satu sesi mengikuti jumlah soalnya. Rentangnya
 * tetap di kisaran 5–8 menit sesuai PRD; sesi 15 soal terasa
 * sedikit lebih panjang daripada sesi 10 soal.
 */
export function sessionEstimateLabel(day: number): string {
  const total = dayPlan(day).total;
  if (total >= 15) return 'sekitar 7–8 menit';
  if (total === 14) return 'sekitar 6–8 menit';
  if (total === 13) return 'sekitar 6–7 menit';
  if (total === 12) return 'sekitar 5–7 menit';
  return 'sekitar 5–6 menit';
}

export const initialProgress: ProgressState = {
  version: 2,
  onboardingComplete: false,
  goal: null,
  studyTime: null,
  selfLevel: null,
  placementScore: null,
  startDay: 1,
  currentDay: 1,
  completedDays: 0,
  completedDayList: [],
  skippedDays: [],
  questionsDone: 0,
  sessionXp: 0,
  xpToday: 0,
  xpTotal: 0,
  streak: 0,
  longestStreak: 0,
  achievements: [],
  studySecondsByDate: {},
  freezeUsedDates: [],
  freezeNoticeDate: null,
  todayDone: false,
  programComplete: false,
  lastActiveDate: null,
  lastCompletedDate: null,
  streakResetNoticeDate: null,
  sessionHistory: [],
  cardIndex: 0,
  cardsDone: 0,
  cardRatings: {},
  cardSchedule: {},
  darkMode: false,
  reminder: true,
  reminderAsked: false,
  sound: true,
};

/**
 * Sesi penuh Day 12: 13 soal dengan komposisi 9 mudah, 2 sedang,
 * 1 sulit, dan 1 bicara. Totalnya tepat 100 XP.
 */
export const DAY_12_EXERCISES: Exercise[] = [
  {
    id: 'd12-01',
    type: 'choice',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Yuk, tebak artinya',
    title: 'Kata ini artinya apa, ya?',
    phrase: 'Table',
    sub: 'Ketuk speaker buat dengar bunyinya',
    say: 'Table',
    options: ['Meja', 'Kursi', 'Piring', 'Gelas'],
    answerIndex: 0,
    explain: '“Table” artinya meja. Di kafe, kamu bisa minta meja untuk dua orang.',
  },
  {
    id: 'd12-02',
    type: 'listen',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Latihan dengar',
    title: 'Kamu dengar apa barusan?',
    say: 'A table for two, please.',
    options: [
      'A table for two, please.',
      'A table for ten, please.',
      'Two tables, please.',
      'Where is the table?',
    ],
    answerIndex: 0,
    explain: '“A table for two, please” artinya “Meja untuk dua orang, ya.”',
  },
  {
    id: 'd12-03',
    type: 'choice',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Yuk, tebak artinya',
    title: 'Kata ini artinya apa, ya?',
    phrase: 'Hungry',
    sub: 'Ketuk speaker buat dengar bunyinya',
    say: 'Hungry',
    options: ['Lapar', 'Haus', 'Lelah', 'Senang'],
    answerIndex: 0,
    explain: '“Hungry” artinya lapar. Contohnya: “I am hungry” — saya lapar.',
  },
  {
    id: 'd12-04',
    type: 'listen',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Latihan dengar',
    title: 'Kamu dengar apa barusan?',
    say: 'I would like some water, please.',
    options: [
      'I would like some water, please.',
      'I would like some coffee, please.',
      'Where is the water?',
      'I like water.',
    ],
    answerIndex: 0,
    explain: '“I would like some water, please” artinya “Saya mau air putih, ya.”',
  },
  {
    id: 'd12-05',
    type: 'choice',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Yuk, tebak artinya',
    title: 'Kata ini artinya apa, ya?',
    phrase: 'Delicious',
    sub: 'Ketuk speaker buat dengar bunyinya',
    say: 'Delicious',
    options: ['Lezat', 'Pahit', 'Asam', 'Panas'],
    answerIndex: 0,
    explain: '“Delicious” artinya lezat atau enak sekali. Pujian yang aman untuk makanan.',
  },
  {
    id: 'd12-06',
    type: 'match',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Pasangkan katanya',
    title: 'Cari pasangan yang cocok, yuk',
    pairs: [
      ['Waiter', 'Pelayan'],
      ['Chair', 'Kursi'],
      ['Menu', 'Daftar makanan'],
      ['Table', 'Meja'],
    ],
    explain: 'Semua pasangannya benar. Kata-kata di kafe mulai terasa akrab, ya.',
  },
  {
    id: 'd12-07',
    type: 'choice',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Yuk, tebak artinya',
    title: 'Frasa ini artinya apa, ya?',
    phrase: 'Near the window',
    sub: 'Ketuk speaker buat dengar bunyinya',
    say: 'Near the window',
    options: ['Dekat jendela', 'Dekat pintu', 'Di luar kafe', 'Di belakang kasir'],
    answerIndex: 0,
    explain: '“Near the window” artinya dekat jendela. “Near” berarti dekat.',
  },
  {
    id: 'd12-08',
    type: 'choice',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Yuk, tebak artinya',
    title: 'Kata ini artinya apa, ya?',
    phrase: 'A cup of coffee',
    sub: 'Ketuk speaker buat dengar bunyinya',
    say: 'A cup of coffee',
    options: ['Secangkir kopi', 'Segelas teh', 'Sepotong kue', 'Semangkuk sup'],
    answerIndex: 0,
    explain: '“A cup of coffee” artinya “secangkir kopi”. “Cup” itu cangkir, ya.',
  },
  {
    id: 'd12-09',
    type: 'listen',
    difficulty: 'Mudah',
    xp: 5,
    kind: 'Latihan dengar',
    title: 'Kamu dengar apa barusan?',
    say: 'Can I have the menu, please?',
    options: [
      'Can I have the menu, please?',
      'Can I have the bill, please?',
      'Where is the menu?',
      'I like the menu.',
    ],
    answerIndex: 0,
    explain: '“Can I have the menu, please?” artinya “Boleh saya minta menunya?” — sopan dan gampang diingat.',
  },
  {
    id: 'd12-10',
    type: 'build',
    difficulty: 'Sedang',
    xp: 10,
    kind: 'Susun kalimatnya',
    title: 'Yuk, susun jadi kalimat yang pas',
    sub: 'Artinya: “Saya mau roti lapis.”',
    words: ['I', 'would', 'like', 'a', 'sandwich', 'you', 'want', 'coffee'],
    answerTokens: ['I', 'would', 'like', 'a', 'sandwich'],
    explain: '“I would like …” itu cara sopan buat memesan. Tinggal tambahkan nama makanannya.',
  },
  {
    id: 'd12-11',
    type: 'match',
    difficulty: 'Sedang',
    xp: 10,
    kind: 'Pasangkan katanya',
    title: 'Cari pasangan yang cocok, yuk',
    pairs: [
      ['Coffee', 'Kopi'],
      ['Tea', 'Teh'],
      ['Cake', 'Kue'],
      ['Water', 'Air'],
      ['Bill', 'Tagihan'],
    ],
    explain: 'Semua pasangannya benar. Kosakata kafe kamu makin kuat, nih!',
  },
  {
    id: 'd12-12',
    type: 'build',
    difficulty: 'Sulit',
    xp: 15,
    kind: 'Susun kalimatnya',
    title: 'Kalimatnya lebih panjang — kamu pasti bisa',
    sub: 'Artinya: “Bolehkah kami duduk dekat jendela?”',
    words: ['Could', 'we', 'sit', 'near', 'the', 'window', 'please', 'you', 'table', 'door'],
    answerTokens: ['Could', 'we', 'sit', 'near', 'the', 'window', 'please'],
    explain: '“Could we … please?” itu permintaan yang sangat sopan. “Near the window” artinya dekat jendela.',
  },
  {
    id: 'd12-13',
    type: 'speak',
    difficulty: 'Bicara',
    xp: 20,
    kind: 'Giliran kamu bicara',
    title: 'Coba ucapkan pesananmu',
    phrase: 'I would like a cup of coffee, please',
    sub: 'Saya mau secangkir kopi',
    say: 'I would like a cup of coffee, please',
    explain: 'Kamu sudah berani memesan pakai bahasa Inggris. Itu langkah besar!',
  },
];

/** Soal lengkap untuk satu Day, atau array kosong bila materinya belum ditulis. */
export function exercisesForDay(day: number): Exercise[] {
  if (day === 12) return DAY_12_EXERCISES;
  return EXERCISES_BY_DAY[day] ?? [];
}

export function hasExercises(day: number): boolean {
  return exercisesForDay(day).length > 0;
}

export interface PlacementQuestion {
  sourceDay: number;
  exercise: Exercise;
}

/**
 * Tes penempatan memakai 10 soal yang sudah ada di kurikulum.
 * Urutannya naik dari materi fondasi ke materi tahap akhir:
 * 3 mudah, 3 sedang, dan 4 sulit. Tes ini tidak memberi XP
 * dan tidak mengubah streak.
 */
const PLACEMENT_REFS: { day: number; id: string }[] = [
  { day: 1, id: 'd01-06' },
  { day: 3, id: 'd03-07' },
  { day: 6, id: 'd06-10' },
  { day: 6, id: 'd06-12' },
  { day: 11, id: 'd11-10' },
  { day: 11, id: 'd11-12' },
  { day: 16, id: 'd16-08' },
  { day: 16, id: 'd16-11' },
  { day: 21, id: 'd21-09' },
  { day: 26, id: 'd26-08' },
];

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = PLACEMENT_REFS.flatMap((ref) => {
  const exercise = exercisesForDay(ref.day).find((item) => item.id === ref.id);
  return exercise ? [{ sourceDay: ref.day, exercise }] : [];
});

/**
 * Pemetaan hasil tes ke Day mulai. Titik mulai selalu awal tahap
 * supaya pengguna masuk ke materi dengan urutan yang rapi.
 * Skor 10 tetap mulai Day 21, bukan Day 26, karena 10 soal saja
 * belum cukup buat melewati tahap Makin lancar seluruhnya.
 */
export function placementStartDay(score: number): number {
  if (score >= 10) return 21;
  if (score >= 8) return 16;
  if (score >= 6) return 11;
  if (score >= 4) return 6;
  return 1;
}

export const FLASHCARDS: Flashcard[] = [
  { word: 'Coffee', phonetic: '/ˈkɔːfi/', meaning: 'Kopi', example: 'I would like a cup of coffee.', exampleId: 'Saya mau secangkir kopi.' },
  { word: 'Menu', phonetic: '/ˈmenjuː/', meaning: 'Menu / daftar makanan', example: 'Can I have the menu, please?', exampleId: 'Boleh saya minta menunya?' },
  { word: 'Delicious', phonetic: '/dɪˈlɪʃəs/', meaning: 'Lezat / enak sekali', example: 'This cake is delicious!', exampleId: 'Kue ini lezat sekali!' },
  { word: 'Bill', phonetic: '/bɪl/', meaning: 'Tagihan', example: 'Can I have the bill, please?', exampleId: 'Boleh saya minta tagihannya?' },
  { word: 'Window', phonetic: '/ˈwɪndoʊ/', meaning: 'Jendela', example: 'We sit near the window.', exampleId: 'Kami duduk dekat jendela.' },
  { word: 'Table', phonetic: '/ˈteɪbəl/', meaning: 'Meja', example: 'A table for two, please.', exampleId: 'Meja untuk dua orang, ya.' },
  { word: 'Water', phonetic: '/ˈwɔːtər/', meaning: 'Air', example: 'I would like some water.', exampleId: 'Saya mau air putih.' },
  { word: 'Sandwich', phonetic: '/ˈsænwɪtʃ/', meaning: 'Roti lapis', example: 'I would like a sandwich.', exampleId: 'Saya mau roti lapis.' },
  { word: 'Hungry', phonetic: '/ˈhʌŋɡri/', meaning: 'Lapar', example: 'I am hungry.', exampleId: 'Saya lapar.' },
  { word: 'Waiter', phonetic: '/ˈweɪtər/', meaning: 'Pelayan', example: 'The waiter is friendly.', exampleId: 'Pelayannya ramah.' },
  { word: 'Chair', phonetic: '/tʃer/', meaning: 'Kursi', example: 'This chair is empty.', exampleId: 'Kursi ini kosong.' },
  { word: 'Please', phonetic: '/pliːz/', meaning: 'Tolong / silakan', example: 'Coffee, please.', exampleId: 'Kopi, ya.' },
  // Kartu kata Day 1–10: kata dan frasa kunci tiap Day.
  { word: 'Hello', phonetic: '/həˈloʊ/', meaning: 'Halo', example: 'Hello, how are you?', exampleId: 'Halo, apa kabar?' },
  { word: 'Good morning', phonetic: '/ɡʊd ˈmɔːrnɪŋ/', meaning: 'Selamat pagi', example: 'Good morning, teacher!', exampleId: 'Selamat pagi, Bu Guru!' },
  { word: 'Thank you', phonetic: '/ˈθæŋk juː/', meaning: 'Terima kasih', example: 'Thank you very much.', exampleId: 'Terima kasih banyak.' },
  { word: 'My name is', phonetic: '/maɪ neɪm ɪz/', meaning: 'Nama saya', example: 'My name is Dimas.', exampleId: 'Nama saya Dimas.' },
  { word: 'Friend', phonetic: '/frend/', meaning: 'Teman', example: 'This is my friend.', exampleId: 'Ini teman saya.' },
  { word: 'Teacher', phonetic: '/ˈtiːtʃər/', meaning: 'Guru', example: 'She is my teacher.', exampleId: 'Dia guru saya.' },
  { word: 'From', phonetic: '/frʌm/', meaning: 'Dari / berasal dari', example: 'I am from Indonesia.', exampleId: 'Saya berasal dari Indonesia.' },
  { word: 'Live', phonetic: '/lɪv/', meaning: 'Tinggal', example: 'I live in Jakarta.', exampleId: 'Saya tinggal di Jakarta.' },
  { word: 'City', phonetic: '/ˈsɪti/', meaning: 'Kota', example: 'Jakarta is a big city.', exampleId: 'Jakarta kota yang besar.' },
  { word: 'Twelve', phonetic: '/twelv/', meaning: 'Dua belas', example: 'I have twelve books.', exampleId: 'Saya punya dua belas buku.' },
  { word: 'Twenty', phonetic: '/ˈtwenti/', meaning: 'Dua puluh', example: 'I am twenty years old.', exampleId: 'Umur saya dua puluh tahun.' },
  { word: 'How many', phonetic: '/haʊ ˈmeni/', meaning: 'Berapa banyak', example: 'How many books do you have?', exampleId: 'Berapa banyak bukumu?' },
  { word: 'Monday', phonetic: '/ˈmʌndeɪ/', meaning: 'Senin', example: 'Today is Monday.', exampleId: 'Hari ini hari Senin.' },
  { word: 'Tomorrow', phonetic: '/təˈmɑːroʊ/', meaning: 'Besok', example: 'See you tomorrow.', exampleId: 'Sampai jumpa besok.' },
  { word: 'Yesterday', phonetic: '/ˈjestərdeɪ/', meaning: 'Kemarin', example: 'Yesterday was Sunday.', exampleId: 'Kemarin hari Minggu.' },
  { word: 'Mother', phonetic: '/ˈmʌðər/', meaning: 'Ibu', example: 'This is my mother.', exampleId: 'Ini ibu saya.' },
  { word: 'Sister', phonetic: '/ˈsɪstər/', meaning: 'Saudara perempuan', example: 'I have one sister.', exampleId: 'Saya punya satu saudara perempuan.' },
  { word: 'Family', phonetic: '/ˈfæməli/', meaning: 'Keluarga', example: 'I love my family.', exampleId: 'Saya sayang keluarga saya.' },
  { word: 'Kitchen', phonetic: '/ˈkɪtʃɪn/', meaning: 'Dapur', example: 'The kitchen is big.', exampleId: 'Dapurnya besar.' },
  { word: 'Bedroom', phonetic: '/ˈbedruːm/', meaning: 'Kamar tidur', example: 'My bedroom is clean.', exampleId: 'Kamar tidur saya bersih.' },
  { word: 'Door', phonetic: '/dɔːr/', meaning: 'Pintu', example: 'Open the door, please.', exampleId: 'Tolong buka pintunya.' },
  { word: 'Rice', phonetic: '/raɪs/', meaning: 'Nasi / beras', example: 'I like fried rice.', exampleId: 'Saya suka nasi goreng.' },
  { word: 'Chicken', phonetic: '/ˈtʃɪkɪn/', meaning: 'Ayam', example: 'Fried chicken is delicious.', exampleId: 'Ayam goreng itu lezat.' },
  { word: 'Favorite', phonetic: '/ˈfeɪvərɪt/', meaning: 'Kesukaan / favorit', example: 'My favorite food is fried rice.', exampleId: 'Makanan favorit saya nasi goreng.' },
  { word: 'Milk', phonetic: '/mɪlk/', meaning: 'Susu', example: 'I drink milk every morning.', exampleId: 'Saya minum susu setiap pagi.' },
  { word: 'Juice', phonetic: '/dʒuːs/', meaning: 'Jus', example: 'Orange juice is fresh.', exampleId: 'Jus jeruk itu segar.' },
  { word: 'Thirsty', phonetic: '/ˈθɜːrsti/', meaning: 'Haus', example: 'I am thirsty.', exampleId: 'Saya haus.' },
  { word: 'Red', phonetic: '/red/', meaning: 'Merah', example: 'The bag is red.', exampleId: 'Tas itu merah.' },
  { word: 'Blue', phonetic: '/bluː/', meaning: 'Biru', example: 'My favorite color is blue.', exampleId: 'Warna favorit saya biru.' },
  { word: 'Bag', phonetic: '/bæɡ/', meaning: 'Tas', example: 'My bag is black.', exampleId: 'Tas saya hitam.' },
  // Kartu kata Day 11–20: kata dan frasa kunci tiap Day.
  { word: 'Wake up', phonetic: '/weɪk ʌp/', meaning: 'Bangun tidur', example: 'I wake up at six every day.', exampleId: 'Saya bangun pukul enam setiap hari.' },
  { word: 'Breakfast', phonetic: '/ˈbrekfəst/', meaning: 'Sarapan', example: 'I have breakfast with my family.', exampleId: 'Saya sarapan bersama keluarga.' },
  { word: 'Every day', phonetic: '/ˈevri deɪ/', meaning: 'Setiap hari', example: 'I study English every day.', exampleId: 'Saya belajar bahasa Inggris setiap hari.' },
  { word: 'Order', phonetic: '/ˈɔːrdər/', meaning: 'Memesan / pesanan', example: 'I want to order fried rice.', exampleId: 'Saya mau memesan nasi goreng.' },
  { word: 'Cup', phonetic: '/kʌp/', meaning: 'Cangkir', example: 'A cup of tea, please.', exampleId: 'Secangkir teh, ya.' },
  { word: 'Cake', phonetic: '/keɪk/', meaning: 'Kue', example: 'This cake is delicious.', exampleId: 'Kue ini lezat.' },
  { word: 'How much', phonetic: '/haʊ mʌtʃ/', meaning: 'Berapa harganya', example: 'How much is this shirt?', exampleId: 'Berapa harga baju ini?' },
  { word: 'Cheap', phonetic: '/tʃiːp/', meaning: 'Murah', example: 'This bag is cheap.', exampleId: 'Tas ini murah.' },
  { word: 'Expensive', phonetic: '/ɪkˈspensɪv/', meaning: 'Mahal', example: 'That watch is expensive.', exampleId: 'Jam tangan itu mahal.' },
  { word: 'Turn left', phonetic: '/tɜːrn left/', meaning: 'Belok kiri', example: 'Turn left at the bank.', exampleId: 'Belok kiri di bank.' },
  { word: 'Go straight', phonetic: '/ɡoʊ streɪt/', meaning: 'Jalan lurus', example: 'Go straight and you will see the market.', exampleId: 'Jalan lurus dan kamu akan melihat pasar.' },
  { word: 'Near', phonetic: '/nɪr/', meaning: 'Dekat', example: 'The school is near my house.', exampleId: 'Sekolah itu dekat rumah saya.' },
  { word: 'Bus', phonetic: '/bʌs/', meaning: 'Bus', example: 'I take the bus to school.', exampleId: 'Saya naik bus ke sekolah.' },
  { word: 'Train', phonetic: '/treɪn/', meaning: 'Kereta', example: 'The train leaves at seven.', exampleId: 'Kereta berangkat pukul tujuh.' },
  { word: 'Ticket', phonetic: '/ˈtɪkɪt/', meaning: 'Tiket', example: 'Can I buy a ticket, please?', exampleId: 'Boleh saya beli tiket?' },
  { word: 'Rainy', phonetic: '/ˈreɪni/', meaning: 'Hujan (cuaca)', example: 'It is rainy today.', exampleId: 'Hari ini hujan.' },
  { word: 'Sunny', phonetic: '/ˈsʌni/', meaning: 'Cerah', example: 'Tomorrow will be sunny.', exampleId: 'Besok akan cerah.' },
  { word: 'Weather', phonetic: '/ˈweðər/', meaning: 'Cuaca', example: 'I like this weather.', exampleId: 'Saya suka cuaca ini.' },
  { word: 'Hobby', phonetic: '/ˈhɑːbi/', meaning: 'Hobi', example: 'My hobby is drawing.', exampleId: 'Hobi saya menggambar.' },
  { word: 'Music', phonetic: '/ˈmjuːzɪk/', meaning: 'Musik', example: 'I listen to music every day.', exampleId: 'Saya mendengarkan musik setiap hari.' },
  { word: 'Reading', phonetic: '/ˈriːdɪŋ/', meaning: 'Membaca', example: 'Reading books is fun.', exampleId: 'Membaca buku itu menyenangkan.' },
  { word: 'Job', phonetic: '/dʒɑːb/', meaning: 'Pekerjaan', example: 'My father has a new job.', exampleId: 'Ayah saya punya pekerjaan baru.' },
  { word: 'Doctor', phonetic: '/ˈdɑːktər/', meaning: 'Dokter', example: 'She wants to be a doctor.', exampleId: 'Dia ingin menjadi dokter.' },
  { word: 'Dream', phonetic: '/driːm/', meaning: 'Cita-cita', example: 'My dream is to be a teacher.', exampleId: 'Cita-cita saya menjadi guru.' },
  { word: "O'clock", phonetic: '/əˈklɑːk/', meaning: 'Tepat (jam)', example: "It is seven o'clock.", exampleId: 'Sekarang pukul tujuh tepat.' },
  { word: 'Usually', phonetic: '/ˈjuːʒuəli/', meaning: 'Biasanya', example: 'I usually wake up at five.', exampleId: 'Saya biasanya bangun pukul lima.' },
  { word: 'Always', phonetic: '/ˈɔːlweɪz/', meaning: 'Selalu', example: 'She always comes on time.', exampleId: 'Dia selalu datang tepat waktu.' },
  { word: 'Plan', phonetic: '/plæn/', meaning: 'Rencana', example: 'We have a plan for tomorrow.', exampleId: 'Kami punya rencana buat besok.' },
  { word: 'Weekend', phonetic: '/ˈwiːkend/', meaning: 'Akhir pekan', example: 'I visit my friend on the weekend.', exampleId: 'Saya mengunjungi teman di akhir pekan.' },
  { word: 'Visit', phonetic: '/ˈvɪzɪt/', meaning: 'Mengunjungi', example: 'I will visit my grandmother tomorrow.', exampleId: 'Besok saya akan mengunjungi nenek.' },
  // Kartu kata Day 21–30: kata dan frasa kunci tiap Day.
  { word: 'Last night', phonetic: '/læst naɪt/', meaning: 'Semalam', example: 'Last night, I watched a movie with my family.', exampleId: 'Semalam, saya menonton film bersama keluarga.' },
  { word: 'Went', phonetic: '/went/', meaning: 'Pergi (sudah terjadi)', example: 'Yesterday, I went to the market.', exampleId: 'Kemarin, saya pergi ke pasar.' },
  { word: 'Watched', phonetic: '/wɑːtʃt/', meaning: 'Menonton (sudah terjadi)', example: 'We watched a funny movie.', exampleId: 'Kami menonton film yang lucu.' },
  { word: 'Beach', phonetic: '/biːtʃ/', meaning: 'Pantai', example: 'We swam at the beach.', exampleId: 'Kami berenang di pantai.' },
  { word: 'Hotel', phonetic: '/hoʊˈtel/', meaning: 'Penginapan', example: 'Our hotel is near the beach.', exampleId: 'Penginapan kami dekat pantai.' },
  { word: 'Suitcase', phonetic: '/ˈsuːtkeɪs/', meaning: 'Koper', example: 'My suitcase is ready for the trip.', exampleId: 'Koper saya siap buat perjalanan.' },
  { word: 'Headache', phonetic: '/ˈhedeɪk/', meaning: 'Sakit kepala', example: 'I have a headache today.', exampleId: 'Saya sakit kepala hari ini.' },
  { word: 'Healthy', phonetic: '/ˈhelθi/', meaning: 'Sehat', example: 'Vegetables are healthy food.', exampleId: 'Sayuran adalah makanan sehat.' },
  { word: 'Medicine', phonetic: '/ˈmedɪsɪn/', meaning: 'Obat', example: 'Take this medicine after lunch.', exampleId: 'Minum obat ini setelah makan siang.' },
  { word: 'Appointment', phonetic: '/əˈpɔɪntmənt/', meaning: 'Janji temu', example: 'I have an appointment with my teacher.', exampleId: 'Saya punya janji temu dengan guru saya.' },
  { word: 'Message', phonetic: '/ˈmesɪdʒ/', meaning: 'Pesan', example: 'Please send me a message.', exampleId: 'Tolong kirim pesan kepada saya.' },
  { word: 'Call back', phonetic: '/kɔːl bæk/', meaning: 'Menelepon kembali', example: 'Can I call you back later?', exampleId: 'Bisakah saya meneleponmu kembali nanti?' },
  { word: 'Permission', phonetic: '/pərˈmɪʃən/', meaning: 'Izin', example: 'May I ask for permission to leave early?', exampleId: 'Bolehkah saya meminta izin pulang lebih awal?' },
  { word: 'Borrow', phonetic: '/ˈbɑːroʊ/', meaning: 'Meminjam', example: 'May I borrow your pencil?', exampleId: 'Bolehkah saya meminjam pensilmu?' },
  { word: 'Of course', phonetic: '/əv kɔːrs/', meaning: 'Tentu saja', example: 'Of course, you may sit here.', exampleId: 'Tentu saja, kamu boleh duduk di sini.' },
  { word: 'Opinion', phonetic: '/əˈpɪnjən/', meaning: 'Pendapat', example: 'In my opinion, practice is important.', exampleId: 'Menurut saya, latihan itu penting.' },
  { word: 'Agree', phonetic: '/əˈɡriː/', meaning: 'Setuju', example: 'I agree with you.', exampleId: 'Saya setuju denganmu.' },
  { word: 'Useful', phonetic: '/ˈjuːsfəl/', meaning: 'Berguna', example: 'English is useful for work.', exampleId: 'Bahasa Inggris berguna buat pekerjaan.' },
  { word: 'Finally', phonetic: '/ˈfaɪnəli/', meaning: 'Akhirnya', example: 'Finally, I finished my homework.', exampleId: 'Akhirnya, saya menyelesaikan PR saya.' },
  { word: 'After that', phonetic: '/ˈæftər ðæt/', meaning: 'Setelah itu', example: 'After that, we went home.', exampleId: 'Setelah itu, kami pulang.' },
  { word: 'Tiring', phonetic: '/ˈtaɪərɪŋ/', meaning: 'Melelahkan', example: 'It was a tiring but happy day.', exampleId: 'Hari itu melelahkan tetapi menyenangkan.' },
  { word: 'By the way', phonetic: '/baɪ ðə weɪ/', meaning: 'Ngomong-ngomong', example: 'By the way, how was your weekend?', exampleId: 'Ngomong-ngomong, bagaimana akhir pekanmu?' },
  { word: 'Sounds fun', phonetic: '/saʊndz fʌn/', meaning: 'Kedengarannya seru', example: 'A picnic sounds fun.', exampleId: 'Piknik kedengarannya seru.' },
  { word: 'Take care', phonetic: '/teɪk ker/', meaning: 'Jaga diri', example: 'Take care and see you soon.', exampleId: 'Jaga diri dan sampai jumpa.' },
  { word: 'Conversation', phonetic: '/ˌkɑːnvərˈseɪʃən/', meaning: 'Percakapan', example: 'We had a friendly conversation.', exampleId: 'Kami mengobrol dengan ramah.' },
  { word: 'Looking for', phonetic: '/ˈlʊkɪŋ fɔːr/', meaning: 'Mencari', example: 'I am looking for the station.', exampleId: 'Saya mencari stasiun.' },
  { word: 'How to get to', phonetic: '/haʊ tə ɡet tuː/', meaning: 'Cara pergi ke', example: 'Could you tell me how to get to the market?', exampleId: 'Bisakah kamu memberi tahu cara pergi ke pasar?' },
  { word: 'Progress', phonetic: '/ˈprɑːɡres/', meaning: 'Kemajuan', example: 'I am proud of my progress.', exampleId: 'Saya bangga dengan kemajuan saya.' },
  { word: 'Confident', phonetic: '/ˈkɑːnfɪdənt/', meaning: 'Percaya diri', example: 'Practice makes me confident.', exampleId: 'Latihan membuat saya percaya diri.' },
  { word: 'Celebrate', phonetic: '/ˈselɪbreɪt/', meaning: 'Merayakan', example: 'Let us celebrate your progress.', exampleId: 'Mari merayakan kemajuanmu.' },
];
