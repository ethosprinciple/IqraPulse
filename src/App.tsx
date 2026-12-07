import { useCallback, useEffect, useMemo, useState } from 'react';
import { AyahShareSheet, ShareableAyahPayload } from './components/AyahShareSheet';
import { HomeView } from './components/HomeView';
import { LearnIqraView } from './components/LearnIqraView';
import { MemorizeView } from './components/MemorizeView';
import { NavigationShell } from './components/NavigationShell';
import { OfflineIndicator } from './components/PWAControls';
import { QuranSearchModal } from './components/QuranSearchModal';
import { ReadView } from './components/ReadView';
import { ReflectView } from './components/ReflectView';
import { SettingsModal } from './components/SettingsModal';
import { getSurahMeta } from './data/surahs';
import {
  getAllCachedSurahNumbers,
  loadBookmarks,
  loadHabitData,
  loadHifzMap,
  loadIqraProgress,
  loadReaderSettings,
  loadReadingProgress,
  loadTadabburEntries,
  recordDailyActivity,
  saveBookmarks,
  saveHifzMap,
  saveIqraProgress,
  saveReaderSettings,
  saveReadingProgress,
  saveTadabburEntries,
} from './services/storage';
import {
  HabitData,
  HifzStatus,
  IqraProgress,
  NavModule,
  ReaderSettings,
  ReadingProgress,
  TadabburEntry,
  ThemeMode,
} from './types/quran';

export default function App() {
  const [activeModule, setActiveModule] = useState<NavModule>('home');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('iqrapulse_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [progress, setProgress] = useState<ReadingProgress>(() => loadReadingProgress());
  const [settings, setSettings] = useState<ReaderSettings>(() => loadReaderSettings());
  const [hifzMap, setHifzMap] = useState<Record<string, HifzStatus>>(() => loadHifzMap());
  const [entries, setEntries] = useState<TadabburEntry[]>(() => loadTadabburEntries());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [habit, setHabit] = useState<HabitData>(() => loadHabitData());
  const [iqraProgress, setIqraProgress] = useState<IqraProgress>(() => loadIqraProgress());
  const [cachedSurahs, setCachedSurahs] = useState<number[]>([]);

  // Cross-module navigation context
  const [readSurah, setReadSurah] = useState<number>(progress.surahNumber);
  const [readAyah, setReadAyah] = useState<number>(progress.ayahNumber);
  const [openJuzAmmaDrawer, setOpenJuzAmmaDrawer] = useState(false);
  const [openBookmarksDrawer, setOpenBookmarksDrawer] = useState(false);

  const [hifzTarget, setHifzTarget] = useState<{ surah: number; ayah: number }>({
    surah: 1,
    ayah: 1,
  });
  const [reflectTarget, setReflectTarget] = useState<{ surah: number; ayah: number }>({
    surah: 94,
    ayah: 5,
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sharedAyah, setSharedAyah] = useState<ShareableAyahPayload | null>(null);

  // Global Cmd/Ctrl + K shortcut for Quran-Wide Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync theme class with <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('iqrapulse_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const refreshCachedSurahs = useCallback(async () => {
    const nums = await getAllCachedSurahNumbers();
    setCachedSurahs(nums);
  }, []);

  useEffect(() => {
    refreshCachedSurahs();
  }, [refreshCachedSurahs]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveReaderSettings(next);
      return next;
    });
  }, []);

  const handleUpdateProgress = useCallback(
    (surahNumber: number, ayahNumber: number, juz: number) => {
      const next: ReadingProgress = {
        surahNumber,
        ayahNumber,
        juz,
        updatedAt: Date.now(),
      };
      setProgress(next);
      saveReadingProgress(next);
      setHabit(recordDailyActivity(1));
    },
    []
  );

  const handleToggleBookmark = useCallback((key: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [key, ...prev];
      saveBookmarks(next);
      return next;
    });
  }, []);

  const handleSetHifzStatus = useCallback((key: string, status: HifzStatus) => {
    setHifzMap((prev) => {
      const next = { ...prev, [key]: status };
      saveHifzMap(next);
      return next;
    });
    setHabit(recordDailyActivity(1));
  }, []);

  const handleSaveTadabbur = useCallback((entry: TadabburEntry) => {
    setEntries((prev) => {
      const exists = prev.some((item) => item.id === entry.id);
      const next = exists
        ? prev.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...prev];
      saveTadabburEntries(next);
      return next;
    });
    setHabit(recordDailyActivity(1));
  }, []);

  const handleDeleteTadabbur = useCallback((id: string) => {
    setEntries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveTadabburEntries(next);
      return next;
    });
  }, []);

  const handleUpdateIqraProgress = useCallback(
    (updater: (prev: IqraProgress) => IqraProgress) => {
      setIqraProgress((prev) => {
        const next = updater(prev);
        saveIqraProgress(next);
        return next;
      });
      setHabit(recordDailyActivity(1));
    },
    []
  );

  const handleSurahLoaded = useCallback((surahNumber: number) => {
    setCachedSurahs((prev) =>
      prev.includes(surahNumber) ? prev : [...prev, surahNumber].sort((a, b) => a - b)
    );
  }, []);

  const handleOpenSurah = (surahNumber: number, ayahNumber = 1) => {
    const meta = getSurahMeta(surahNumber);
    setReadSurah(surahNumber);
    setReadAyah(ayahNumber);
    setOpenJuzAmmaDrawer(false);
    setOpenBookmarksDrawer(false);
    handleUpdateProgress(surahNumber, ayahNumber, meta.juz);
    setActiveModule('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeReading = () => {
    setReadSurah(progress.surahNumber);
    setReadAyah(progress.ayahNumber);
    setOpenJuzAmmaDrawer(false);
    setOpenBookmarksDrawer(false);
    setActiveModule('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenJuzAmma = () => {
    setReadSurah(78);
    setReadAyah(1);
    setOpenBookmarksDrawer(false);
    setOpenJuzAmmaDrawer(true);
    setActiveModule('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBookmarks = () => {
    setOpenJuzAmmaDrawer(false);
    setOpenBookmarksDrawer(true);
    setActiveModule('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToHifz = (surahNumber: number, ayahNumber: number) => {
    setHifzTarget({ surah: surahNumber, ayah: ayahNumber });
    setActiveModule('memorize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToReflect = (surahNumber: number, ayahNumber: number) => {
    setReflectTarget({ surah: surahNumber, ayah: ayahNumber });
    setActiveModule('reflect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hifzMasteredCount = useMemo(
    () => Object.values(hifzMap).filter((st) => st === 'mastered').length,
    [hifzMap]
  );

  return (
    <>
      <NavigationShell
        activeModule={activeModule}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        cachedCount={cachedSurahs.length}
      >
        {activeModule === 'home' && (
          <HomeView
            progress={progress}
            habit={habit}
            reciter={settings.reciter}
            bookmarks={bookmarks}
            hifzMasteredCount={hifzMasteredCount}
            tadabburCount={entries.length}
            iqraProgress={iqraProgress}
            onResumeReading={handleResumeReading}
            onOpenSurah={handleOpenSurah}
            onReflectAyah={handleGoToReflect}
            onShareAyah={(payload) => setSharedAyah(payload)}
            onOpenJuzAmma={handleOpenJuzAmma}
            onOpenBookmarks={handleOpenBookmarks}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenHifz={() => setActiveModule('memorize')}
            onOpenLearn={() => {
              setActiveModule('learn');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeModule === 'learn' && (
          <LearnIqraView
            settings={settings}
            iqraProgress={iqraProgress}
            onUpdateIqraProgress={handleUpdateIqraProgress}
            onOpenSurah={handleOpenSurah}
          />
        )}

        {activeModule === 'read' && (
          <ReadView
            surahNumber={readSurah}
            initialAyahNumber={readAyah}
            openDrawerForJuzAmma={openJuzAmmaDrawer}
            openDrawerForBookmarks={openBookmarksDrawer}
            onClearDrawerFlags={() => {
              setOpenJuzAmmaDrawer(false);
              setOpenBookmarksDrawer(false);
            }}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            cachedSurahs={cachedSurahs}
            onSurahLoaded={handleSurahLoaded}
            onUpdateProgress={handleUpdateProgress}
            onChangeSurah={(num) => handleOpenSurah(num, 1)}
            onSelectAyah={(sNum, aNum) => handleOpenSurah(sNum, aNum)}
            onShareAyah={(payload) => setSharedAyah(payload)}
            onGoToHifz={handleGoToHifz}
            onGoToReflect={handleGoToReflect}
          />
        )}

        {activeModule === 'memorize' && (
          <MemorizeView
            initialSurahNumber={hifzTarget.surah}
            initialAyahNumber={hifzTarget.ayah}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            hifzMap={hifzMap}
            onSetHifzStatus={handleSetHifzStatus}
            onSurahLoaded={handleSurahLoaded}
          />
        )}

        {activeModule === 'reflect' && (
          <ReflectView
            initialSurahNumber={reflectTarget.surah}
            initialAyahNumber={reflectTarget.ayah}
            settings={settings}
            entries={entries}
            onSaveEntry={handleSaveTadabbur}
            onDeleteEntry={handleDeleteTadabbur}
            onSurahLoaded={handleSurahLoaded}
          />
        )}
      </NavigationShell>

      <QuranSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenAyah={(sNum, aNum) => handleOpenSurah(sNum, aNum)}
        onReflectAyah={handleGoToReflect}
      />

      <AyahShareSheet
        ayah={sharedAyah}
        defaultTranslationMode={settings.translationMode}
        onClose={() => setSharedAyah(null)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        cachedSurahs={cachedSurahs}
        onRefreshCached={refreshCachedSurahs}
        onClose={() => setSettingsOpen(false)}
      />

      <OfflineIndicator />
    </>
  );
}
