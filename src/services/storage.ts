import {
  HabitData,
  HifzStatus,
  IqraProgress,
  ReaderSettings,
  ReadingProgress,
  SurahBundle,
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
  translationMode: 'en',
  reciter: 'ar.alafasy',
  playbackSpeed: 1,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function safeReadRaw<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadReadingProgress(): ReadingProgress {
  return safeRead(KEYS.PROGRESS, DEFAULT_PROGRESS);
}

export function saveReadingProgress(progress: ReadingProgress): void {
  try {
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadReaderSettings(): ReaderSettings {
  return safeRead(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadHifzMap(): Record<string, HifzStatus> {
  return safeReadRaw<Record<string, HifzStatus>>(KEYS.HIFZ, {});
}

export function saveHifzMap(map: Record<string, HifzStatus>): void {
  try {
    localStorage.setItem(KEYS.HIFZ, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadTadabburEntries(): TadabburEntry[] {
  return safeReadRaw<TadabburEntry[]>(KEYS.TADABBUR, []);
}

export function saveTadabburEntries(entries: TadabburEntry[]): void {
  try {
    localStorage.setItem(KEYS.TADABBUR, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadBookmarks(): string[] {
  return safeReadRaw<string[]>(KEYS.BOOKMARKS, []);
}

export function saveBookmarks(bookmarks: string[]): void {
  try {
    localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  } catch {
    // ignore
  }
}

export function loadIqraProgress(): IqraProgress {
  return safeRead(KEYS.IQRA, DEFAULT_IQRA_PROGRESS);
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
  const data = safeRead<HabitData>(KEYS.HABIT, {
    activeDates: [today],
    todayAyahsRead: 0,
    lastActiveDate: today,
  });
  if (data.lastActiveDate !== today) {
    return {
      ...data,
      todayAyahsRead: 0,
      lastActiveDate: today,
    };
  }
  return data;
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
