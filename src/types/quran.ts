export type NavModule = 'home' | 'learn' | 'read' | 'memorize' | 'reflect';

export interface IqraProgress {
  completedLevels: number[];
  practicedLetters: number[];
  quizBestScores: Record<number, number>;
  lastLevelId: number;
}

export type ThemeMode = 'light' | 'dark';

export type ReciterId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.minshawi'
  | 'ar.mahermuaiqly'
  | 'ar.hudhaify';

export type SearchScope = 'en' | 'ms' | 'ar';

export interface QuranSearchMatch {
  surahNumber: number;
  ayahNumber: number;
  globalNumber: number;
  text: string;
  scope: SearchScope;
}

export type TranslationMode = 'en' | 'ms' | 'both';

export type ArabicFontFamily = 'amiri' | 'scheherazade';

export type HifzStatus = 'new' | 'practicing' | 'mastered';

export type RecallStage = 1 | 2 | 3;

export interface SurahMeta {
  number: number;
  name: string; // Arabic name
  englishName: string;
  englishMeaning: string;
  malayMeaning: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  juz: number;
}

export interface AyahData {
  numberInSurah: number;
  globalNumber: number;
  textUthmani: string;
  textTajweed: string;
  transliteration: string;
  translationEn: string;
  translationMs: string;
  juz: number;
  page?: number;
}

export interface SurahBundle {
  surahNumber: number;
  ayahs: AyahData[];
  source: 'alquran.cloud' | 'fawazahmed0-cdn';
  cachedAt: number;
}

export interface WordItem {
  position: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  isEndMarker?: boolean;
}

export interface TafsirData {
  surahNumber: number;
  ayahNumber: number;
  ibnKathirEn?: string;
  maarifAlQuranEn?: string;
  cachedAt: number;
}

export interface SurahInfoSection {
  heading?: string;
  paragraphs: string[];
}

export interface SurahInfoData {
  surahNumber: number;
  shortText: string;
  sections: SurahInfoSection[];
  source: string;
  cachedAt: number;
}

export interface ReadingProgress {
  surahNumber: number;
  ayahNumber: number;
  juz: number;
  updatedAt: number;
}

export interface ReaderSettings {
  arabicFontSize: number; // 22 - 42
  arabicFont: ArabicFontFamily;
  tajweedEnabled: boolean;
  showTransliteration: boolean;
  mushafMode: boolean;
  translationMode: TranslationMode;
  reciter: ReciterId;
  playbackSpeed: 0.75 | 1 | 1.25;
}

export interface HabitData {
  activeDates: string[]; // YYYY-MM-DD strings
  todayAyahsRead: number;
  lastActiveDate: string;
}

export interface TadabburEntry {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  coreMessage: string;
  divineAttribute: string;
  dailyAction: string;
  freeNotes: string;
  themes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CuratedAyah {
  surahNumber: number;
  ayahNumber: number;
  globalNumber: number;
  arabic: string;
  transliteration: string;
  translationEn: string;
  translationMs: string;
  theme: string;
}
