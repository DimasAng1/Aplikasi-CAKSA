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

export interface ProgressState {
  currentDay: number;
  completedDays: number;
  questionsDone: number;
  xpToday: number;
  xpTotal: number;
  streak: number;
  todayDone: boolean;
  cardIndex: number;
  cardsDone: number;
  cardRatings: Record<string, string>;
  darkMode: boolean;
  reminder: boolean;
  sound: boolean;
}

export type TabKey = 'home' | 'cards' | 'journey' | 'progress' | 'profile';
