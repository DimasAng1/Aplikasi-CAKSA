import { dayPlan, initialProgress } from './data';
import type { LearningGoal, ProgressState, SelfLevel, StudyTime } from './types';

export interface OnboardingChoices {
  goal: LearningGoal;
  studyTime: StudyTime;
  selfLevel: SelfLevel;
  startDay: number;
  placementScore: number | null;
}

/** Kunci tanggal lokal YYYY-MM-DD, mengikuti zona waktu HP pengguna. */
export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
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
  return {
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
  };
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
  if (!progress.onboardingComplete) return progress;
  if (progress.lastActiveDate && progress.lastActiveDate > todayKey) return progress;
  if (progress.lastActiveDate === todayKey) {
    return {
      ...progress,
      todayDone: progress.lastCompletedDate === todayKey,
    };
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
    return { ...next, todayDone: completedToday, xpToday: completedToday ? next.xpToday : 0 };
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

  return next;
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

  return {
    ...normalized,
    completedDays: completedDayList.length,
    completedDayList,
    questionsDone: dayPlan(normalized.currentDay).total,
    sessionXp: 100,
    xpToday: Math.min(100, normalized.xpToday + earnedThisSitting),
    xpTotal: normalized.xpTotal + earnedThisSitting,
    streak,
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
  };
}
