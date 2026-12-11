import { FLASHCARDS, dayPlan, initialProgress } from './data';
import type {
  AchievementId,
  CardRating,
  CardSchedule,
  Flashcard,
  LearningGoal,
  ProgressState,
  SelfLevel,
  StudyTime,
} from './types';

export interface OnboardingChoices {
  goal: LearningGoal;
  studyTime: StudyTime;
  selfLevel: SelfLevel;
  startDay: number;
  placementScore: number | null;
}

/** Waktu sekarang dalam milidetik, buat mengukur durasi belajar. */
export function currentTimeMillis(): number {
  return Date.now();
}

/** Kunci tanggal lokal YYYY-MM-DD, mengikuti zona waktu HP pengguna. */
export function localDateKey(date = new Date()): string {  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return localDateKey(date);
}

function uniqueSortedDays(days: number[]): number[] {
  return [...new Set(days.filter((day) => day >= 1 && day <= 30))].sort((a, b) => a - b);
}

/** Tanggal Senin pada minggu kalender yang memuat dateKey. */
export function weekStartKey(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const sinceMonday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - sinceMonday);
  return localDateKey(date);
}

/**
 * Jatah hari beku: 1 per minggu kalender (Senin–Minggu), sesuai PRD.
 * Hari beku terpakai otomatis saat satu tanggal penuh lewat tanpa
 * sesi tuntas, jadi streak tidak putus. Sisa jatah minggu ini 1
 * bila belum ada hari beku terpakai pada minggu yang sama.
 */
export function freezeRemainingThisWeek(
  progress: ProgressState,
  todayKey = localDateKey(),
): number {
  const week = weekStartKey(todayKey);
  const usedThisWeek = (progress.freezeUsedDates ?? []).some(
    (dateKey) => weekStartKey(dateKey) === week,
  );
  return usedThisWeek ? 0 : 1;
}

export function reachedDayCount(progress: ProgressState): number {
  return uniqueSortedDays([...progress.completedDayList, ...progress.skippedDays]).length;
}

/** Tangga jeda ulangan kartu kata sesuai PRD: 1–3–7–14–30 hari. */
export const SRS_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

const CARD_RATINGS: CardRating[] = ['Ulang', 'Sulit', 'Bagus', 'Mudah'];
const ACHIEVEMENT_IDS: AchievementId[] = ['day-1', 'streak-7', 'words-100', 'day-15', 'day-30'];

export function isCardRating(value: string | undefined): value is CardRating {
  return CARD_RATINGS.includes(value as CardRating);
}

/**
 * Jeda berikutnya dari penilaian kartu:
 * - Ulang: kembali ke jeda terpendek, 1 hari.
 * - Sulit: jeda tetap seperti sekarang (kartu baru mulai 1 hari).
 * - Bagus: naik satu anak tangga.
 * - Mudah: naik dua anak tangga, mentok 30 hari.
 */
export function nextCardInterval(
  currentIntervalDays: number | undefined,
  rating: CardRating,
): number {
  const currentIndex = SRS_INTERVAL_DAYS.findIndex((days) => days === currentIntervalDays);
  if (rating === 'Ulang') return SRS_INTERVAL_DAYS[0];
  if (rating === 'Sulit') return currentIndex >= 0 ? SRS_INTERVAL_DAYS[currentIndex] : 1;
  const step = rating === 'Mudah' ? 2 : 1;
  const nextIndex = Math.min(SRS_INTERVAL_DAYS.length - 1, currentIndex + step);
  return SRS_INTERVAL_DAYS[Math.max(0, nextIndex)];
}

/**
 * Kata dikuasai dihitung dari penilaian terakhir tiap kartu:
 * Bagus atau Mudah berarti kata itu sudah dipegang pengguna.
 * Bila penilaian berikutnya Ulang atau Sulit, kata itu keluar
 * dari hitungan sampai dinilai Bagus/Mudah kembali.
 */
export function masteredWordCount(progress: ProgressState): number {
  return FLASHCARDS.filter((card) => {
    const rating = progress.cardSchedule?.[card.word]?.lastRating ?? progress.cardRatings?.[card.word];
    return rating === 'Bagus' || rating === 'Mudah';
  }).length;
}

function earnedAchievementIds(progress: ProgressState): AchievementId[] {
  const reached = new Set(uniqueSortedDays([...progress.completedDayList, ...progress.skippedDays]));
  const earned: AchievementId[] = [];
  if (reached.has(1)) earned.push('day-1');
  if (Math.max(progress.streak, progress.longestStreak ?? 0) >= 7) earned.push('streak-7');
  if (masteredWordCount(progress) >= 100) earned.push('words-100');
  if (reached.has(15)) earned.push('day-15');
  if (reached.has(30)) earned.push('day-30');
  return earned;
}

/**
 * Pencapaian yang sudah terbuka tersimpan dan tidak dicabut,
 * walaupun streak putus atau hitungan kata dikuasai turun.
 * Rekor streak terpanjang juga dijaga di sini.
 */
export function syncAchievements(progress: ProgressState): ProgressState {
  const unlocked = new Set<AchievementId>([
    ...(progress.achievements ?? []).filter((id) => ACHIEVEMENT_IDS.includes(id)),
    ...earnedAchievementIds(progress),
  ]);
  return {
    ...progress,
    longestStreak: Math.max(progress.longestStreak ?? 0, progress.streak),
    achievements: ACHIEVEMENT_IDS.filter((id) => unlocked.has(id)),
  };
}

/**
 * Data kartu dari versi sebelum SRS hanya menyimpan penilaian.
 * Kartu seperti itu dijadwalkan jatuh tempo hari ini, dengan jeda
 * awal mengikuti penilaiannya, supaya tidak ada yang hilang.
 */
export function ensureCardSchedule(
  progress: ProgressState,
  todayKey = localDateKey(),
): ProgressState {
  const cardSchedule: Record<string, CardSchedule> = { ...(progress.cardSchedule ?? {}) };
  let changed = false;
  for (const card of FLASHCARDS) {
    if (cardSchedule[card.word]) continue;
    const rating = progress.cardRatings?.[card.word];
    if (!isCardRating(rating)) continue;
    const intervalDays = nextCardInterval(undefined, rating);
    cardSchedule[card.word] = {
      intervalDays,
      dueDate: todayKey,
      lastReviewedDate: addDaysToDateKey(todayKey, -intervalDays),
      lastRating: rating,
      reviews: 1,
    };
    changed = true;
  }
  return changed ? { ...progress, cardSchedule } : progress;
}

function prepareProgress(progress: ProgressState, todayKey: string): ProgressState {
  return syncAchievements(ensureCardSchedule(progress, todayKey));
}

/**
 * Menambah waktu belajar nyata (sesi Day atau kartu kata) pada
 * tanggalnya. Satu duduk belajar dibatasi 30 menit supaya aplikasi
 * yang tertinggal terbuka tidak menggelembungkan statistik.
 * Catatan disimpan 12 minggu terakhir.
 */
export function addStudySeconds(
  progress: ProgressState,
  seconds: number,
  dateKey = localDateKey(),
): ProgressState {
  const added = Math.min(1800, Math.max(0, Math.floor(seconds)));
  if (added === 0) return progress;
  const pruneBefore = addDaysToDateKey(dateKey, -84);
  const studySecondsByDate = Object.fromEntries(
    Object.entries(progress.studySecondsByDate ?? {}).filter(([date]) => date >= pruneBefore),
  );
  studySecondsByDate[dateKey] = (studySecondsByDate[dateKey] ?? 0) + added;
  return { ...progress, studySecondsByDate };
}

export function studySecondsThisWeek(
  progress: ProgressState,
  todayKey = localDateKey(),
): number {
  const weekStart = weekStartKey(todayKey);
  const weekEnd = addDaysToDateKey(weekStart, 6);
  return Object.entries(progress.studySecondsByDate ?? {}).reduce(
    (sum, [date, seconds]) => (date >= weekStart && date <= weekEnd ? sum + seconds : sum),
    0,
  );
}

export function formatStudyMinutes(seconds: number): string {
  if (seconds <= 0) return '0 menit';
  if (seconds < 60) return '<1 menit';
  return `${Math.round(seconds / 60)} menit`;
}

/** Menilai satu kartu: jadwal SRS, hitungan ulangan, dan waktu belajar diperbarui. */
export function rateFlashcard(
  progress: ProgressState,
  word: string,
  rating: CardRating,
  todayKey = localDateKey(),
  studySeconds = 0,
): ProgressState {
  const prepared = prepareProgress(progress, todayKey);
  const previous = prepared.cardSchedule[word];
  const intervalDays = nextCardInterval(previous?.intervalDays, rating);
  const rated: ProgressState = {
    ...prepared,
    cardsDone: prepared.cardsDone + 1,
    cardRatings: { ...prepared.cardRatings, [word]: rating },
    cardSchedule: {
      ...prepared.cardSchedule,
      [word]: {
        intervalDays,
        dueDate: addDaysToDateKey(todayKey, intervalDays),
        lastReviewedDate: todayKey,
        lastRating: rating,
        reviews: (previous?.reviews ?? 0) + 1,
      },
    },
  };
  return syncAchievements(addStudySeconds(rated, studySeconds, todayKey));
}

/** Kartu yang jadwal ulangannya jatuh tempo hari ini atau sudah lewat. */
export function dueFlashcards(
  progress: ProgressState,
  todayKey = localDateKey(),
): Flashcard[] {
  const prepared = ensureCardSchedule(progress, todayKey);
  return FLASHCARDS.map((card, index) => ({ card, index, schedule: prepared.cardSchedule[card.word] }))
    .filter((item) => item.schedule && item.schedule.dueDate <= todayKey)
    .sort((a, b) =>
      a.schedule!.dueDate === b.schedule!.dueDate
        ? a.index - b.index
        : a.schedule!.dueDate < b.schedule!.dueDate
          ? -1
          : 1,
    )
    .map((item) => item.card);
}

export function newFlashcardCount(progress: ProgressState, todayKey = localDateKey()): number {
  const prepared = ensureCardSchedule(progress, todayKey);
  return FLASHCARDS.filter((card) => !prepared.cardSchedule[card.word]).length;
}

/**
 * Urutan antrean Kartu Kata: yang jatuh tempo paling dulu,
 * sesudah itu kartu baru, dan terakhir kartu terjadwal berikutnya.
 */
export function orderedFlashcards(
  progress: ProgressState,
  todayKey = localDateKey(),
): Flashcard[] {
  const prepared = ensureCardSchedule(progress, todayKey);
  const due = dueFlashcards(prepared, todayKey);
  const dueWords = new Set(due.map((card) => card.word));
  const fresh = FLASHCARDS.filter(
    (card) => !prepared.cardSchedule[card.word] && !dueWords.has(card.word),
  );
  const upcoming = FLASHCARDS.map((card, index) => ({
    card,
    index,
    schedule: prepared.cardSchedule[card.word],
  }))
    .filter((item) => item.schedule && item.schedule.dueDate > todayKey)
    .sort((a, b) =>
      a.schedule!.dueDate === b.schedule!.dueDate
        ? a.index - b.index
        : a.schedule!.dueDate < b.schedule!.dueDate
          ? -1
          : 1,
    )
    .map((item) => item.card);
  return [...due, ...fresh, ...upcoming];
}

export function nextCardDueDate(
  progress: ProgressState,
  todayKey = localDateKey(),
): string | null {
  const prepared = ensureCardSchedule(progress, todayKey);
  const dates = FLASHCARDS.map((card) => prepared.cardSchedule[card.word]?.dueDate)
    .filter((date): date is string => Boolean(date))
    .sort();
  return dates[0] ?? null;
}

/**
 * Data versi contoh lama sengaja tidak dibawa sebagai progres belajar,
 * karena Day 12, streak 12, dan XP contoh bukan pencapaian pengguna.
 * Pilihan tampilan, suara, dan pengingat tetap dipertahankan.
 */
export function migrateLegacyProgress(saved: Partial<ProgressState> | null): ProgressState {
  return {
    ...initialProgress,
    darkMode: saved?.darkMode ?? initialProgress.darkMode,
    reminder: saved?.reminder ?? initialProgress.reminder,
    reminderAsked: saved?.reminderAsked ?? initialProgress.reminderAsked,
    sound: saved?.sound ?? initialProgress.sound,
  };
}

export function finishOnboarding(
  current: ProgressState,
  choices: OnboardingChoices,
  todayKey = localDateKey(),
): ProgressState {
  const startDay = Math.min(30, Math.max(1, choices.startDay));
  return syncAchievements({
    ...initialProgress,
    darkMode: current.darkMode,
    reminder: current.reminder,
    reminderAsked: current.reminderAsked,
    sound: current.sound,
    onboardingComplete: true,
    goal: choices.goal,
    studyTime: choices.studyTime,
    selfLevel: choices.selfLevel,
    placementScore: choices.placementScore,
    startDay,
    currentDay: startDay,
    skippedDays: Array.from({ length: startDay - 1 }, (_, index) => index + 1),
    lastActiveDate: todayKey,
  });
}

/**
 * Menyesuaikan progres saat tanggal berganti.
 *
 * - Sesi yang tuntas kemarin membuka Day berikutnya hari ini.
 * - Sesi yang belum tuntas tetap Day yang sama; soal dan XP sesi
 *   yang sudah terkumpul tidak hilang, sedangkan XP kalender hari
 *   ini mulai dari 0.
 * - Bila tanggal penuh lewat tanpa sesi tuntas, jatah hari beku
 *   minggu kalender itu (1 per minggu) terpakai otomatis dan
 *   streak tetap jalan. Bila jatah minggu itu sudah habis dan
 *   masih ada tanggal terlewat yang tidak tertutup hari beku,
 *   streak kembali ke 0 dan aplikasi menampilkan pesan
 *   penyemangat. Urutan Day tidak berubah, jadi tidak ada lubang
 *   pada perjalanan belajar.
 */
export function normalizeProgressForDate(
  progress: ProgressState,
  todayKey = localDateKey(),
): ProgressState {
  if (!progress.onboardingComplete) return prepareProgress(progress, todayKey);
  if (progress.lastActiveDate && progress.lastActiveDate > todayKey) {
    return prepareProgress(progress, todayKey);
  }
  if (progress.lastActiveDate === todayKey) {
    return prepareProgress(
      {
        ...progress,
        todayDone: progress.lastCompletedDate === todayKey,
      },
      todayKey,
    );
  }

  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const completedToday = progress.lastCompletedDate === todayKey;
  let next: ProgressState = {
    ...progress,
    completedDayList: uniqueSortedDays(progress.completedDayList),
    skippedDays: uniqueSortedDays(progress.skippedDays),
    completedDays: uniqueSortedDays(progress.completedDayList).length,
    xpToday: completedToday ? progress.xpToday : 0,
    todayDone: completedToday,
    lastActiveDate: todayKey,
  };

  if (next.programComplete) {
    return prepareProgress(
      { ...next, todayDone: completedToday, xpToday: completedToday ? next.xpToday : 0 },
      todayKey,
    );
  }

  const currentWasCompleted = next.completedDayList.includes(next.currentDay);
  if (!completedToday && currentWasCompleted && next.currentDay < 30) {
    next = {
      ...next,
      currentDay: next.currentDay + 1,
      questionsDone: 0,
      sessionXp: 0,
    };
  }

  if (!completedToday && next.lastCompletedDate !== null && next.streak > 0) {
    // Tanggal yang sudah lewat penuh sejak sesi tuntas terakhir,
    // dari hari sesudahnya sampai kemarin. Hari ini belum dihitung
    // terlewat karena sesi hari ini masih bisa dituntaskan.
    let freezeUsedDates = [...new Set(next.freezeUsedDates ?? [])].sort();
    let newlyUsed = false;
    let uncovered = false;
    let missedKey = addDaysToDateKey(next.lastCompletedDate, 1);
    while (missedKey <= yesterdayKey) {
      if (!freezeUsedDates.includes(missedKey)) {
        const week = weekStartKey(missedKey);
        const weekAlreadyUsed = freezeUsedDates.some(
          (usedKey) => weekStartKey(usedKey) === week,
        );
        if (weekAlreadyUsed) {
          uncovered = true;
          break;
        }
        freezeUsedDates = [...freezeUsedDates, missedKey].sort();
        newlyUsed = true;
      }
      missedKey = addDaysToDateKey(missedKey, 1);
    }
    // Simpan catatan hari beku 12 minggu terakhir saja.
    const pruneBefore = addDaysToDateKey(todayKey, -84);
    freezeUsedDates = freezeUsedDates.filter((dateKey) => dateKey >= pruneBefore);
    if (uncovered) {
      next = {
        ...next,
        streak: 0,
        streakResetNoticeDate: todayKey,
        freezeUsedDates,
      };
    } else if (newlyUsed) {
      next = { ...next, freezeUsedDates, freezeNoticeDate: todayKey };
    } else {
      next = { ...next, freezeUsedDates };
    }
  }

  return prepareProgress(next, todayKey);
}

/**
 * Menandai sesi Day berjalan sebagai tuntas pada tanggal penyelesaian.
 * XP yang baru diperoleh pada duduk belajar terakhir ditambahkan ke
 * total; XP dari soal sebelumnya sudah masuk saat pengguna keluar
 * dari sesi dan menyimpannya.
 */
export function completeCurrentDay(
  progress: ProgressState,
  earnedThisSitting: number,
  todayKey = localDateKey(),
): ProgressState {
  const normalized = normalizeProgressForDate(progress, todayKey);
  if (normalized.todayDone || normalized.programComplete) return normalized;

  // Streak yang masih hidup sesudah penyesuaian tanggal berarti
  // kemarin tuntas atau tertutup hari beku, jadi sesi hari ini
  // menambahnya. Hari beku menjaga streak, bukan menambahnya.
  const streak = normalized.streak > 0 ? normalized.streak + 1 : 1;
  const completedDayList = uniqueSortedDays([
    ...normalized.completedDayList,
    normalized.currentDay,
  ]);
  const alreadyInHistory = normalized.sessionHistory.some(
    (entry) => entry.day === normalized.currentDay && entry.date === todayKey,
  );

  return syncAchievements({
    ...normalized,
    completedDays: completedDayList.length,
    completedDayList,
    questionsDone: dayPlan(normalized.currentDay).total,
    sessionXp: 100,
    xpToday: Math.min(100, normalized.xpToday + earnedThisSitting),
    xpTotal: normalized.xpTotal + earnedThisSitting,
    streak,
    longestStreak: Math.max(normalized.longestStreak ?? 0, streak),
    todayDone: true,
    programComplete: normalized.currentDay === 30,
    lastActiveDate: todayKey,
    lastCompletedDate: todayKey,
    streakResetNoticeDate: null,
    freezeNoticeDate: null,
    sessionHistory: alreadyInHistory
      ? normalized.sessionHistory
      : [
          ...normalized.sessionHistory,
          { day: normalized.currentDay, xp: 100, date: todayKey },
        ],
  });
}
