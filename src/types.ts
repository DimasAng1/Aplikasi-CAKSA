export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit' | 'Bicara';

export type ExerciseType = 'choice' | 'listen' | 'build' | 'match' | 'speak';

export interface Exercise {
  id: string;
  type: ExerciseType;
  difficulty: Difficulty;
  xp: number;
  kind: string;
  title: string;
  explain: string;
  phrase?: string;
  sub?: string;
  say?: string;
  options?: string[];
  answerIndex?: number;
  words?: string[];
  answerTokens?: string[];
  pairs?: [string, string][];
}

export interface DayPlan {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  speak: number;
  stage: string;
}

export interface Flashcard {
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  exampleId: string;
}

export type LearningGoal = 'sekolah' | 'kerja' | 'perjalanan' | 'umum';
export type StudyTime = '07.00' | '12.00' | '19.00';
export type SelfLevel = 'baru-mulai' | 'sedikit-sedikit' | 'sudah-lumayan';

export interface SessionHistoryEntry {
  day: number;
  xp: number;
  date: string;
}

export interface ProgressState {
  version: 2;
  onboardingComplete: boolean;
  goal: LearningGoal | null;
  studyTime: StudyTime | null;
  selfLevel: SelfLevel | null;
  placementScore: number | null;
  startDay: number;
  currentDay: number;
  completedDays: number;
  completedDayList: number[];
  skippedDays: number[];
  questionsDone: number;
  sessionXp: number;
  xpToday: number;
  xpTotal: number;
  streak: number;
  freezeUsedDates: string[];
  freezeNoticeDate: string | null;
  todayDone: boolean;
  programComplete: boolean;
  lastActiveDate: string | null;
  lastCompletedDate: string | null;
  streakResetNoticeDate: string | null;
  sessionHistory: SessionHistoryEntry[];
  cardIndex: number;
  cardsDone: number;
  cardRatings: Record<string, string>;
  darkMode: boolean;
  reminder: boolean;
  reminderAsked: boolean;
  sound: boolean;
}

export type TabKey = 'home' | 'cards' | 'journey' | 'progress' | 'profile';
