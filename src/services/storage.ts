import { isValidReciterId } from '../data/reciters';
import {
  HabitData,
  HifzStatus,
  IqraProgress,
  ReaderSettings,
  ReadingProgress,
  SurahBundle,
  SurahInfoData,
  TadabburEntry,
  TafsirData,
  WordItem,
} from '../types/quran';

const DB_NAME = 'iqrapulse-db';
const DB_VERSION = 1;
const STORE_SURAHS = 'surahs';
const STORE_WORDS = 'words';
const STORE_TAFSIRS = 'tafsirs';

// IndexedDB helper for large Quran offline datasets
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SURAHS)) {
        db.createObjectStore(STORE_SURAHS, { keyPath: 'surahNumber' });
      }
      if (!db.objectStoreNames.contains(STORE_WORDS)) {
        db.createObjectStore(STORE_WORDS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_TAFSIRS)) {
        db.createObjectStore(STORE_TAFSIRS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getCachedSurah(surahNumber: number): Promise<SurahBundle | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_SURAHS, 'readonly');
      const req = tx.objectStore(STORE_SURAHS).get(surahNumber);
      req.onsuccess = () => resolve((req.result as SurahBundle) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedSurah(bundle: SurahBundle): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SURAHS, 'readwrite');
      tx.objectStore(STORE_SURAHS).put(bundle);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback silent ignore if storage quota exceeded
  }
}

export async function deleteCachedSurah(surahNumber: number): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SURAHS, 'readwrite');
      tx.objectStore(STORE_SURAHS).delete(surahNumber);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getAllCachedSurahNumbers(): Promise<number[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_SURAHS, 'readonly');
      const req = tx.objectStore(STORE_SURAHS).getAllKeys();
      req.onsuccess = () => resolve((req.result as number[]).map(Number).sort((a, b) => a - b));
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function getCachedWords(surah: number, ayah: number): Promise<WordItem[] | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_WORDS, 'readonly');
      const req = tx.objectStore(STORE_WORDS).get(`${surah}:${ayah}`);
      req.onsuccess = () => resolve(req.result?.words || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedWords(surah: number, ayah: number, words: WordItem[]): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_WORDS, 'readwrite');
      tx.objectStore(STORE_WORDS).put({ key: `${surah}:${ayah}`, words, cachedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getCachedTafsir(surah: number, ayah: number): Promise<TafsirData | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_TAFSIRS, 'readonly');
      const req = tx.objectStore(STORE_TAFSIRS).get(`${surah}:${ayah}`);
      req.onsuccess = () => resolve((req.result as TafsirData) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedTafsir(tafsir: TafsirData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_TAFSIRS, 'readwrite');
      tx.objectStore(STORE_TAFSIRS).put({
        ...tafsir,
        key: `${tafsir.surahNumber}:${tafsir.ayahNumber}`,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getCachedSurahInfo(surahNumber: number): Promise<SurahInfoData | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_TAFSIRS, 'readonly');
      const req = tx.objectStore(STORE_TAFSIRS).get(`surah-info:${surahNumber}`);
      req.onsuccess = () => resolve((req.result as SurahInfoData) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedSurahInfo(info: SurahInfoData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_TAFSIRS, 'readwrite');
      tx.objectStore(STORE_TAFSIRS).put({
        ...info,
        key: `surah-info:${info.surahNumber}`,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// LocalStorage Keys
const KEYS = {
  PROGRESS: 'iqrapulse_reading_progress',
  SETTINGS: 'iqrapulse_reader_settings',
  HIFZ: 'iqrapulse_hifz_status',
  TADABBUR: 'iqrapulse_tadabbur_entries',
  HABIT: 'iqrapulse_habit_data',
  BOOKMARKS: 'iqrapulse_bookmarks',
  THEME: 'iqrapulse_theme',
  IQRA: 'iqrapulse_iqra_progress',
};

export const DEFAULT_IQRA_PROGRESS: IqraProgress = {
  completedLevels: [],
  practicedLetters: [],
  quizBestScores: {},
  lastLevelId: 1,
};

export const DEFAULT_PROGRESS: ReadingProgress = {
  surahNumber: 1,
  ayahNumber: 1,
  juz: 1,
  updatedAt: Date.now(),
};

export const DEFAULT_SETTINGS: ReaderSettings = {
  arabicFontSize: 30,
  arabicFont: 'amiri',
  tajweedEnabled: true,
  showTransliteration: true,
  mushafMode: false,
  translationMode: 'en',
  reciter: 'ar.alafasy',
  playbackSpeed: 1,
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeParseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw, (key, val) => (FORBIDDEN_KEYS.has(key) ? undefined : val));
  } catch {
    return null;
  }
}

export function loadReadingProgress(): ReadingProgress {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.PROGRESS) : null
  );
  if (!isPlainObject(parsed)) return DEFAULT_PROGRESS;
  const surahNumber =
    typeof parsed.surahNumber === 'number' && parsed.surahNumber >= 1 && parsed.surahNumber <= 114
      ? Math.floor(parsed.surahNumber)
      : DEFAULT_PROGRESS.surahNumber;
  const ayahNumber =
    typeof parsed.ayahNumber === 'number' && parsed.ayahNumber >= 1 && parsed.ayahNumber <= 286
      ? Math.floor(parsed.ayahNumber)
      : DEFAULT_PROGRESS.ayahNumber;
  const juz =
    typeof parsed.juz === 'number' && parsed.juz >= 1 && parsed.juz <= 30
      ? Math.floor(parsed.juz)
      : DEFAULT_PROGRESS.juz;
  const updatedAt = typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now();
  return { surahNumber, ayahNumber, juz, updatedAt };
}

export function saveReadingProgress(progress: ReadingProgress): void {
  try {
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadReaderSettings(): ReaderSettings {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.SETTINGS) : null
  );
  if (!isPlainObject(parsed)) return DEFAULT_SETTINGS;

  const arabicFontSize =
    typeof parsed.arabicFontSize === 'number'
      ? Math.max(22, Math.min(42, Math.floor(parsed.arabicFontSize)))
      : DEFAULT_SETTINGS.arabicFontSize;
  const arabicFont =
    parsed.arabicFont === 'amiri' || parsed.arabicFont === 'scheherazade'
      ? parsed.arabicFont
      : DEFAULT_SETTINGS.arabicFont;
  const translationMode =
    parsed.translationMode === 'en' ||
    parsed.translationMode === 'ms' ||
    parsed.translationMode === 'both'
      ? parsed.translationMode
      : DEFAULT_SETTINGS.translationMode;
  const reciter = isValidReciterId(parsed.reciter)
    ? parsed.reciter
    : DEFAULT_SETTINGS.reciter;
  const playbackSpeed =
    parsed.playbackSpeed === 0.75 || parsed.playbackSpeed === 1 || parsed.playbackSpeed === 1.25
      ? parsed.playbackSpeed
      : DEFAULT_SETTINGS.playbackSpeed;

  return {
    arabicFontSize,
    arabicFont,
    tajweedEnabled:
      typeof parsed.tajweedEnabled === 'boolean'
        ? parsed.tajweedEnabled
        : DEFAULT_SETTINGS.tajweedEnabled,
    showTransliteration:
      typeof parsed.showTransliteration === 'boolean'
        ? parsed.showTransliteration
        : DEFAULT_SETTINGS.showTransliteration,
    mushafMode:
      typeof parsed.mushafMode === 'boolean'
        ? parsed.mushafMode
        : DEFAULT_SETTINGS.mushafMode,
    translationMode,
    reciter,
    playbackSpeed,
  };
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadHifzMap(): Record<string, HifzStatus> {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.HIFZ) : null
  );
  if (!isPlainObject(parsed)) return {};
  const clean: Record<string, HifzStatus> = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (
      /^\d{1,3}:\d{1,3}$/.test(k) &&
      (v === 'new' || v === 'practicing' || v === 'mastered')
    ) {
      clean[k] = v;
    }
  }
  return clean;
}

export function saveHifzMap(map: Record<string, HifzStatus>): void {
  try {
    localStorage.setItem(KEYS.HIFZ, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadTadabburEntries(): TadabburEntry[] {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.TADABBUR) : null
  );
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item): item is Record<string, unknown> => isPlainObject(item))
    .map((item) => ({
      id: typeof item.id === 'string' ? item.id : `td-${Date.now()}`,
      surahNumber:
        typeof item.surahNumber === 'number' && item.surahNumber >= 1 && item.surahNumber <= 114
          ? Math.floor(item.surahNumber)
          : 1,
      ayahNumber:
        typeof item.ayahNumber === 'number' && item.ayahNumber >= 1 && item.ayahNumber <= 286
          ? Math.floor(item.ayahNumber)
          : 1,
      coreMessage: typeof item.coreMessage === 'string' ? item.coreMessage : '',
      divineAttribute: typeof item.divineAttribute === 'string' ? item.divineAttribute : '',
      dailyAction: typeof item.dailyAction === 'string' ? item.dailyAction : '',
      freeNotes: typeof item.freeNotes === 'string' ? item.freeNotes : '',
      themes: Array.isArray(item.themes)
        ? item.themes.filter((t): t is string => typeof t === 'string')
        : ['Guidance'],
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
    }));
}

export function saveTadabburEntries(entries: TadabburEntry[]): void {
  try {
    localStorage.setItem(KEYS.TADABBUR, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadBookmarks(): string[] {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.BOOKMARKS) : null
  );
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((k): k is string => typeof k === 'string' && /^\d{1,3}:\d{1,3}$/.test(k));
}

export function saveBookmarks(bookmarks: string[]): void {
  try {
    localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  } catch {
    // ignore
  }
}

export function loadIqraProgress(): IqraProgress {
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.IQRA) : null
  );
  if (!isPlainObject(parsed)) return DEFAULT_IQRA_PROGRESS;
  const completedLevels = Array.isArray(parsed.completedLevels)
    ? parsed.completedLevels.filter(
        (n): n is number => typeof n === 'number' && n >= 1 && n <= 6
      )
    : [];
  const practicedLetters = Array.isArray(parsed.practicedLetters)
    ? parsed.practicedLetters.filter(
        (n): n is number => typeof n === 'number' && n >= 1 && n <= 28
      )
    : [];
  const quizBestScores: Record<number, number> = {};
  if (isPlainObject(parsed.quizBestScores)) {
    for (const [k, v] of Object.entries(parsed.quizBestScores)) {
      const lvl = Number(k);
      if (lvl >= 1 && lvl <= 6 && typeof v === 'number' && v >= 0 && v <= 20) {
        quizBestScores[lvl] = Math.floor(v);
      }
    }
  }
  const lastLevelId =
    typeof parsed.lastLevelId === 'number' && parsed.lastLevelId >= 1 && parsed.lastLevelId <= 6
      ? Math.floor(parsed.lastLevelId)
      : 1;
  return { completedLevels, practicedLetters, quizBestScores, lastLevelId };
}

export function saveIqraProgress(progress: IqraProgress): void {
  try {
    localStorage.setItem(KEYS.IQRA, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadHabitData(): HabitData {
  const today = getTodayKey();
  const parsed = safeParseJson(
    typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.HABIT) : null
  );
  const activeDates =
    isPlainObject(parsed) && Array.isArray(parsed.activeDates)
      ? parsed.activeDates.filter(
          (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
        )
      : [today];
  const lastActiveDate =
    isPlainObject(parsed) && typeof parsed.lastActiveDate === 'string'
      ? parsed.lastActiveDate
      : today;
  const todayAyahsRead =
    isPlainObject(parsed) && typeof parsed.todayAyahsRead === 'number' && parsed.todayAyahsRead >= 0
      ? Math.floor(parsed.todayAyahsRead)
      : 0;

  if (lastActiveDate !== today) {
    return {
      activeDates,
      todayAyahsRead: 0,
      lastActiveDate: today,
    };
  }
  return { activeDates, todayAyahsRead, lastActiveDate };
}

export function recordDailyActivity(ayahsDelta = 1): HabitData {
  const today = getTodayKey();
  const current = loadHabitData();
  const activeSet = new Set(current.activeDates);
  activeSet.add(today);
  const updated: HabitData = {
    activeDates: Array.from(activeSet).sort(),
    todayAyahsRead: current.todayAyahsRead + ayahsDelta,
    lastActiveDate: today,
  };
  try {
    localStorage.setItem(KEYS.HABIT, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function computeGentleStreak(activeDates: string[]): number {
  if (!activeDates.length) return 0;
  const set = new Set(activeDates);
  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (set.has(key)) {
      streak++;
    } else if (i === 0) {
      // Today not yet logged doesn't break yesterday's streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}
