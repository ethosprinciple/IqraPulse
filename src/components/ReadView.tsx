import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Feather,
  Info,
  List,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Share2,
  SkipBack,
  SkipForward,
  Timer,
  Type,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { RECITERS, getReciterMeta } from '../data/reciters';
import { getSurahMeta } from '../data/surahs';
import { fetchSurah, getAyahAudioUrl } from '../services/quranApi';
import { AyahData, ReaderSettings, ReciterId, SurahBundle } from '../types/quran';
import { renderTajweedText } from '../utils/tajweed';
import { ShareableAyahPayload } from './AyahShareSheet';
import { DisplayPopover } from './DisplayPopover';
import { AyahEndMedallion, RubElHizbAccent } from './IslamicDecor';
import { SurahDrawer } from './SurahDrawer';
import { SurahInfoSheet } from './SurahInfoSheet';
import { WordInspectorSheet } from './WordInspectorSheet';

interface ReadViewProps {
  surahNumber: number;
  initialAyahNumber: number;
  openDrawerForJuzAmma?: boolean;
  openDrawerForBookmarks?: boolean;
  onClearDrawerFlags: () => void;
  settings: ReaderSettings;
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void;
  bookmarks: string[];
  onToggleBookmark: (key: string) => void;
  cachedSurahs: number[];
  onSurahLoaded: (surahNumber: number) => void;
  onUpdateProgress: (surahNumber: number, ayahNumber: number, juz: number) => void;
  onChangeSurah: (surahNumber: number) => void;
  onSelectAyah: (surahNumber: number, ayahNumber: number) => void;
  onShareAyah: (ayah: ShareableAyahPayload) => void;
  onGoToHifz: (surahNumber: number, ayahNumber: number) => void;
  onGoToReflect: (surahNumber: number, ayahNumber: number) => void;
}

const SPEEDS: (0.75 | 1 | 1.25)[] = [0.75, 1, 1.25];
type SleepTimerMode = 'off' | '10m' | '15m' | '30m' | 'surah';
const SLEEP_MODES: SleepTimerMode[] = ['off', '10m', '15m', '30m', 'surah'];

export const ReadView: React.FC<ReadViewProps> = ({
  surahNumber,
  initialAyahNumber,
  openDrawerForJuzAmma = false,
  openDrawerForBookmarks = false,
  onClearDrawerFlags,
  settings,
  onUpdateSettings,
  bookmarks,
  onToggleBookmark,
  cachedSurahs,
  onSurahLoaded,
  onUpdateProgress,
  onChangeSurah,
  onSelectAyah,
  onShareAyah,
  onGoToHifz,
  onGoToReflect,
}) => {
  const surahMeta = getSurahMeta(surahNumber);
  const [bundle, setBundle] = useState<SurahBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(openDrawerForJuzAmma || openDrawerForBookmarks);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'surahs' | 'bookmarks'>(
    openDrawerForBookmarks ? 'bookmarks' : 'surahs'
  );
  const [displayOpen, setDisplayOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [reciterMenuOpen, setReciterMenuOpen] = useState(false);
  const [inspectedAyah, setInspectedAyah] = useState<AyahData | null>(null);

  // Audio Playback State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});
  const [activeAyahNum, setActiveAyahNum] = useState<number>(initialAyahNumber || 1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [continuousPlay, setContinuousPlay] = useState(true);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Bedtime Sleep Timer State
  const [sleepMode, setSleepMode] = useState<SleepTimerMode>('off');
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);

  const continuousRef = useRef(continuousPlay);
  continuousRef.current = continuousPlay;
  const sleepModeRef = useRef(sleepMode);
  sleepModeRef.current = sleepMode;
  const bundleRef = useRef(bundle);
  bundleRef.current = bundle;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    if (openDrawerForBookmarks) {
      setDrawerInitialTab('bookmarks');
      setDrawerOpen(true);
    } else if (openDrawerForJuzAmma) {
      setDrawerInitialTab('surahs');
      setDrawerOpen(true);
    }
  }, [openDrawerForJuzAmma, openDrawerForBookmarks]);

  const loadSurahData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSurah(surahNumber);
      setBundle(data);
      onSurahLoaded(surahNumber);
    } catch {
      setError(
        'Could not load this Surah right now. If you are offline, choose a Surah you have downloaded in Offline & Settings.'
      );
    } finally {
      setLoading(false);
    }
  }, [surahNumber, onSurahLoaded]);

  useEffect(() => {
    // Stop any audio when switching Surahs
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioError(null);
    loadSurahData();
  }, [loadSurahData]);

  // Scroll to initial Ayah once Surah loads
  useEffect(() => {
    if (!bundle) return;
    const target = Math.min(bundle.ayahs.length, Math.max(1, initialAyahNumber));
    setActiveAyahNum(target);
    if (target > 1) {
      setTimeout(() => {
        ayahRefs.current[target]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }
  }, [bundle, initialAyahNumber]);

  // Sync playback rate when changed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.playbackSpeed;
    }
  }, [settings.playbackSpeed]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const scrollToAyah = useCallback((ayahNum: number) => {
    const el = ayahRefs.current[ayahNum];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const playSpecificAyah = useCallback(
    (ayahNum: number) => {
      const currentBundle = bundleRef.current;
      if (!currentBundle) return;
      const targetAyah = currentBundle.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (!targetAyah) return;

      setAudioError(null);
      setActiveAyahNum(ayahNum);
      onUpdateProgress(surahNumber, ayahNum, targetAyah.juz);
      scrollToAyah(ayahNum);

      const url = getAyahAudioUrl(settingsRef.current.reciter, targetAyah.globalNumber);
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.src = url;
      audio.playbackRate = settingsRef.current.playbackSpeed;

      audio.ontimeupdate = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setAudioProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      audio.onended = () => {
        setAudioProgress(0);
        if (continuousRef.current && ayahNum < currentBundle.ayahs.length) {
          playSpecificAyah(ayahNum + 1);
        } else {
          setIsPlaying(false);
          if (sleepModeRef.current === 'surah') {
            setSleepMode('off');
            setSleepSecondsLeft(null);
          }
        }
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setAudioError('Audio needs an internet connection on first playback.');
      };

      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Tap Play again to start recitation audio.');
        });
    },
    [surahNumber, onUpdateProgress, scrollToAyah]
  );

  // Sleep timer countdown effect
  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    if (sleepSecondsLeft <= 0) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      setSleepMode('off');
      setSleepSecondsLeft(null);
      return;
    }
    const id = window.setInterval(() => {
      setSleepSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepSecondsLeft]);

  const cycleSleepTimer = () => {
    const idx = SLEEP_MODES.indexOf(sleepMode);
    const next = SLEEP_MODES[(idx + 1) % SLEEP_MODES.length];
    setSleepMode(next);
    if (next === '10m') setSleepSecondsLeft(10 * 60);
    else if (next === '15m') setSleepSecondsLeft(15 * 60);
    else if (next === '30m') setSleepSecondsLeft(30 * 60);
    else setSleepSecondsLeft(null);
  };

  const formatSleepCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    if (audioRef.current && audioRef.current.src && audioRef.current.paused && audioRef.current.currentTime > 0) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => playSpecificAyah(activeAyahNum));
      return;
    }
    playSpecificAyah(activeAyahNum);
  };

  const handleSelectReciter = (nextReciter: ReciterId) => {
    onUpdateSettings({ reciter: nextReciter });
    setReciterMenuOpen(false);
    if (isPlaying) {
      setTimeout(() => playSpecificAyah(activeAyahNum), 50);
    }
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(settings.playbackSpeed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    onUpdateSettings({ playbackSpeed: next });
  };

  const arabicFontClass =
    settings.arabicFont === 'scheherazade' ? 'quran-text-scheherazade' : 'quran-text-amiri';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Sticky Reader Toolbar */}
      <div className="sticky top-14 lg:top-0 z-20 bg-[#FAF8F5]/95 dark:bg-[#0B132B]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Open Surah/Juz Drawer Button */}
          <button
            type="button"
            onClick={() => {
              setDrawerInitialTab('surahs');
              setDrawerOpen(true);
            }}
            className="min-h-[48px] px-3 -ml-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center gap-2.5 text-left transition-colors cursor-pointer min-w-0"
          >
            <List className="w-5 h-5 text-[#0D9469] dark:text-[#34D399] shrink-0" />
            <div className="min-w-0">
              <span className="block font-display text-sm sm:text-base font-bold text-[#0B132B] dark:text-[#F8FAFC] truncate">
                {surahMeta.number}. {surahMeta.englishName}
              </span>
              <span className="block text-[11px] text-[#475569] dark:text-slate-400 truncate">
                Juz {surahMeta.juz} · {surahMeta.numberOfAyahs} Ayahs
              </span>
            </div>
          </button>

          {/* Right Controls: Surah Info + Quick Play + Aa Display Popover */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label={`Read brief explanation of Surah ${surahMeta.englishName}`}
              title="Surah Overview"
              className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101A3A] hover:border-[#0D9469] dark:hover:border-[#34D399] text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Info className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
              <span className="hidden sm:inline">About</span>
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause Surah recitation' : 'Play Surah recitation'}
              className="min-h-[48px] min-w-[48px] px-3 rounded-xl bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-[#0D9469] dark:text-[#34D399] inline-flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Recite'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDisplayOpen(true)}
              aria-label="Open reading display settings"
              className="min-h-[48px] min-w-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101A3A] hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-bold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Type className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
              <span>Aa</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Reading Canvas */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 pb-36 lg:pb-28 space-y-6">
        {/* Surah Header Plaque (low-opacity decorative star strictly in corners) */}
        <header className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 px-6 py-7 text-center space-y-2">
          <RubElHizbAccent className="absolute -top-12 -left-12 w-40 h-40 text-[#0D9469] dark:text-[#34D399] opacity-[0.05]" />
          <RubElHizbAccent className="absolute -bottom-12 -right-12 w-40 h-40 text-[#0D9469] dark:text-[#34D399] opacity-[0.05]" />

          <div className="relative space-y-1.5">
            <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
              {surahMeta.revelationType} · {surahMeta.numberOfAyahs} Ayahs · Juz {surahMeta.juz}
            </p>
            <h1
              dir="rtl"
              className="text-3xl sm:text-4xl text-[#0B132B] dark:text-[#F8FAFC] py-1"
              style={{ fontFamily: "'Amiri Quran', serif" }}
            >
              سورة {surahMeta.name}
            </h1>
            <p className="font-display text-lg font-semibold text-[#0D9469] dark:text-[#34D399]">
              {surahMeta.englishName} — {surahMeta.englishMeaning}
            </p>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              Bahasa Melayu: {surahMeta.malayMeaning}
            </p>
          </div>
        </header>

        {/* Bismillah Banner (All Surahs except Al-Fatihah [included in Ayah 1] & At-Tawbah) */}
        {surahNumber !== 1 && surahNumber !== 9 && (
          <div className="text-center py-3">
            <p
              dir="rtl"
              className={`${arabicFontClass} text-[28px] sm:text-[34px] text-[#0B132B] dark:text-[#F8FAFC]`}
            >
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/70 dark:border-slate-800 p-6 space-y-4 animate-pulse"
              >
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-10 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        )}

        {/* Offline / Network Error State */}
        {!loading && error && (
          <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 p-8 text-center space-y-4">
            <WifiOff className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto" />
            <p className="text-sm text-[#475569] dark:text-slate-300 max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={loadSurahData}
              className="min-h-[48px] px-5 rounded-xl bg-[#0D9469] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Continuous Mushaf Mode vs. Ayah-by-Ayah Cards */}
        {!loading && !error && bundle && (
          <div className="space-y-3.5">
            {settings.mushafMode ? (
              <section className="rounded-3xl bg-white dark:bg-[#101A3A] border-2 border-[#0D9469]/20 dark:border-[#34D399]/20 p-6 sm:p-10 space-y-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/70 dark:border-slate-800">
                  <span className="text-xs font-medium text-[#475569] dark:text-slate-400">
                    Continuous Mushaf Mode · Tap any Ayah to inspect or recite
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ mushafMode: false })}
                    className="min-h-[36px] px-3 rounded-lg bg-[#0D9469]/10 dark:bg-[#34D399]/15 text-xs font-semibold text-[#0D9469] dark:text-[#34D399] cursor-pointer"
                  >
                    Show Translations
                  </button>
                </div>

                <div
                  dir="rtl"
                  className={`${arabicFontClass} text-justify text-[#0B132B] dark:text-[#F8FAFC] leading-[2.45]`}
                  style={{ fontSize: `${settings.arabicFontSize}px` }}
                >
                  {bundle.ayahs.map((ayah) => {
                    const isActive = activeAyahNum === ayah.numberInSurah;
                    return (
                      <span
                        key={ayah.numberInSurah}
                        ref={(el) => {
                          ayahRefs.current[ayah.numberInSurah] = el;
                        }}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          onUpdateProgress(surahNumber, ayah.numberInSurah, ayah.juz);
                          setActiveAyahNum(ayah.numberInSurah);
                          setInspectedAyah(ayah);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onUpdateProgress(surahNumber, ayah.numberInSurah, ayah.juz);
                            setActiveAyahNum(ayah.numberInSurah);
                            setInspectedAyah(ayah);
                          }
                        }}
                        className={`inline rounded-lg px-1 py-0.5 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0D9469]/14 dark:bg-[#34D399]/18'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {settings.tajweedEnabled
                          ? renderTajweedText(ayah.textTajweed, ayah.textUthmani)
                          : ayah.textUthmani}
                        <AyahEndMedallion number={ayah.numberInSurah} active={isActive} />{' '}
                      </span>
                    );
                  })}
                </div>
              </section>
            ) : (
              bundle.ayahs.map((ayah, idx) => {
                const ayahKey = `${surahNumber}:${ayah.numberInSurah}`;
                const isBookmarked = bookmarks.includes(ayahKey);
                const isActive = activeAyahNum === ayah.numberInSurah;
                const isEven = idx % 2 === 1;

                return (
                  <article
                    key={ayah.numberInSurah}
                    ref={(el) => {
                      ayahRefs.current[ayah.numberInSurah] = el;
                    }}
                    className={`rounded-2xl border transition-colors p-5 sm:p-7 space-y-5 ${
                      isActive
                        ? 'bg-[#0D9469]/[0.05] dark:bg-[#34D399]/[0.08] border-[#0D9469]/45 dark:border-[#34D399]/45'
                        : isEven
                          ? 'bg-[#F4F1EA]/70 dark:bg-[#0E1836] border-slate-200/70 dark:border-slate-800/80'
                          : 'bg-white dark:bg-[#101A3A] border-slate-200/80 dark:border-slate-800/80'
                    }`}
                  >
                    {/* Top Row: Ayah Ref + Ergonomic 48px Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/50 dark:border-slate-800/70">
                      <span className="text-xs font-semibold tabular-nums text-[#475569] dark:text-slate-400">
                        {surahNumber}:{ayah.numberInSurah}
                      </span>

                      <div className="flex items-center gap-0.5 sm:gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            isActive && isPlaying
                              ? togglePlayPause()
                              : playSpecificAyah(ayah.numberInSurah)
                          }
                          aria-label={isActive && isPlaying ? 'Pause Ayah' : `Play Ayah ${ayah.numberInSurah}`}
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-[#0D9469] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                        >
                          {isActive && isPlaying ? (
                            <Pause className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setInspectedAyah(ayah)}
                          aria-label={`Word-by-word breakdown for Ayah ${ayah.numberInSurah}`}
                          title="Word-by-Word Inspector"
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] px-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-[#0D9469] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span className="hidden sm:inline">Words</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onGoToHifz(surahNumber, ayah.numberInSurah)}
                          aria-label={`Memorize from Ayah ${ayah.numberInSurah}`}
                          title="Memorize (Hifz)"
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-[#0D9469] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                        >
                          <Repeat className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onGoToReflect(surahNumber, ayah.numberInSurah)}
                          aria-label={`Reflect on Ayah ${ayah.numberInSurah}`}
                          title="Reflect (Tadabbur)"
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-[#0D9469] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                        >
                          <Feather className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onShareAyah({
                              surahNumber,
                              ayahNumber: ayah.numberInSurah,
                              arabic: ayah.textUthmani,
                              translationEn: ayah.translationEn,
                              translationMs: ayah.translationMs,
                            })
                          }
                          aria-label={`Share Ayah ${ayah.numberInSurah} card`}
                          title="Share Ayah Card"
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-[#0D9469] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onToggleBookmark(ayahKey);
                            onUpdateProgress(surahNumber, ayah.numberInSurah, ayah.juz);
                          }}
                          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Ayah'}
                          className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Bookmark
                            className={`w-4 h-4 ${
                              isBookmarked
                                ? 'fill-[#0D9469] text-[#0D9469] dark:fill-[#34D399] dark:text-[#34D399]'
                                : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Sacred Arabic Text — Tap to inspect word-by-word */}
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProgress(surahNumber, ayah.numberInSurah, ayah.juz);
                        setActiveAyahNum(ayah.numberInSurah);
                        setInspectedAyah(ayah);
                      }}
                      className="w-full text-right py-3 px-1 rounded-xl hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#10B981]"
                      title="Tap for Word-by-Word Inspector"
                    >
                      <p
                        dir="rtl"
                        className={`${arabicFontClass} text-right text-[#0B132B] dark:text-[#F8FAFC]`}
                        style={{ fontSize: `${settings.arabicFontSize}px` }}
                      >
                        {settings.tajweedEnabled
                          ? renderTajweedText(ayah.textTajweed, ayah.textUthmani)
                          : ayah.textUthmani}
                        <AyahEndMedallion number={ayah.numberInSurah} active={isActive} />
                      </p>
                    </button>

                    {/* Transliteration & Translations */}
                    <div className="space-y-2.5 font-prose">
                      {settings.showTransliteration && ayah.transliteration && (
                        <p className="text-sm italic text-[#0D9469] dark:text-[#34D399]/90 leading-relaxed">
                          {ayah.transliteration}
                        </p>
                      )}

                      {(settings.translationMode === 'en' || settings.translationMode === 'both') &&
                        ayah.translationEn && (
                          <p className="text-[15px] sm:text-base text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
                            {ayah.translationEn}
                          </p>
                        )}

                      {(settings.translationMode === 'ms' || settings.translationMode === 'both') &&
                        ayah.translationMs && (
                          <p
                            className={`leading-relaxed ${
                              settings.translationMode === 'both'
                                ? 'text-sm text-[#475569] dark:text-slate-300 pt-1 border-t border-slate-200/50 dark:border-slate-800/60'
                                : 'text-[15px] sm:text-base text-[#0B132B] dark:text-[#F8FAFC]'
                            }`}
                          >
                            {ayah.translationMs}
                          </p>
                        )}
                    </div>
                  </article>
                );
              })
            )}

            {/* Next / Previous Surah Footer */}
            <div className="pt-6 flex items-center justify-between gap-4">
              {surahNumber > 1 ? (
                <button
                  type="button"
                  onClick={() => onChangeSurah(surahNumber - 1)}
                  className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{getSurahMeta(surahNumber - 1).englishName}</span>
                </button>
              ) : (
                <div />
              )}

              {surahNumber < 114 && (
                <button
                  type="button"
                  onClick={() => onChangeSurah(surahNumber + 1)}
                  className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{getSurahMeta(surahNumber + 1).englishName}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Thumb-Friendly Mini Audio Bar */}
      {bundle && (
        <div className="fixed bottom-16 lg:bottom-0 left-0 lg:left-64 right-0 z-30 bg-white/95 dark:bg-[#0E1733]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80">
          {/* Hairline Audio Progress Track */}
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full bg-[#0D9469] dark:bg-[#34D399] transition-[width] duration-150"
              style={{ width: `${audioProgress}%` }}
            />
          </div>

          <div className="max-w-4xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
            {/* Left: Current Ayah + Reciter Picker Popover */}
            <div className="relative flex items-center gap-2.5 min-w-0">
              <Volume2 className="w-4 h-4 text-[#0D9469] dark:text-[#34D399] shrink-0 hidden sm:block" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] truncate tabular-nums">
                  {surahMeta.englishName} · {activeAyahNum}/{surahMeta.numberOfAyahs}
                </p>
                <button
                  type="button"
                  onClick={() => setReciterMenuOpen((v) => !v)}
                  aria-expanded={reciterMenuOpen}
                  aria-label="Choose Quran reciter"
                  className="text-[11px] font-medium text-[#0D9469] dark:text-[#34D399] hover:underline truncate cursor-pointer block"
                >
                  {getReciterMeta(settings.reciter).name} ▾
                </button>
              </div>

              {reciterMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setReciterMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-14 left-0 z-40 w-64 rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 shadow-2xl p-2 space-y-1">
                    <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Select Reciter
                    </p>
                    {RECITERS.map((r) => {
                      const selected = settings.reciter === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleSelectReciter(r.id)}
                          className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0D9469]/12 dark:bg-[#34D399]/15 text-[#0D9469] dark:text-[#34D399]'
                              : 'text-[#0B132B] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{r.name}</p>
                            <p className="text-[10.5px] text-[#475569] dark:text-slate-400 truncate">
                              {r.style}
                            </p>
                          </div>
                          {selected && (
                            <span className="w-2 h-2 rounded-full bg-[#0D9469] dark:bg-[#34D399] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Center: Previous / Play-Pause / Next */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={activeAyahNum <= 1}
                onClick={() => playSpecificAyah(Math.max(1, activeAyahNum - 1))}
                aria-label="Previous Ayah"
                className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#0B132B] dark:text-[#F8FAFC] disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
                className="min-w-[48px] min-h-[48px] rounded-full bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] flex items-center justify-center shadow-sm cursor-pointer"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>

              <button
                type="button"
                disabled={activeAyahNum >= surahMeta.numberOfAyahs}
                onClick={() =>
                  playSpecificAyah(Math.min(surahMeta.numberOfAyahs, activeAyahNum + 1))
                }
                aria-label="Next Ayah"
                className="min-w-[44px] sm:min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#0B132B] dark:text-[#F8FAFC] disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            {/* Right: Sleep Timer, Speed & Continuous Mode */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={cycleSleepTimer}
                aria-label={`Bedtime sleep timer: ${sleepMode}`}
                title="Sleep Timer (Off · 10m · 15m · 30m · End of Surah)"
                className={`min-w-[44px] sm:min-w-[48px] min-h-[48px] px-2 rounded-xl text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                  sleepMode !== 'off'
                    ? 'text-[#0D9469] dark:text-[#34D399] bg-[#0D9469]/12 dark:bg-[#34D399]/15'
                    : 'text-[#475569] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Timer className="w-4 h-4 shrink-0" />
                {sleepMode !== 'off' && (
                  <span>
                    {sleepMode === 'surah'
                      ? 'End'
                      : sleepSecondsLeft !== null
                        ? formatSleepCountdown(sleepSecondsLeft)
                        : sleepMode}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={`Playback speed ${settings.playbackSpeed}x`}
                className="min-w-[44px] sm:min-w-[48px] min-h-[48px] px-2 rounded-xl text-xs font-semibold tabular-nums text-[#0B132B] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {settings.playbackSpeed}x
              </button>

              <button
                type="button"
                onClick={() => setContinuousPlay((v) => !v)}
                aria-label={continuousPlay ? 'Continuous Surah playback on' : 'Single Ayah playback'}
                title={continuousPlay ? 'Continuous Surah ON' : 'Single Ayah only'}
                className={`min-w-[48px] min-h-[48px] px-2 rounded-xl text-xs font-medium hidden md:inline-flex items-center justify-center cursor-pointer whitespace-nowrap ${
                  continuousPlay
                    ? 'text-[#0D9469] dark:text-[#34D399] bg-[#0D9469]/10 dark:bg-[#34D399]/15'
                    : 'text-[#475569] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {continuousPlay ? 'Auto-Next' : '1 Ayah'}
              </button>
            </div>
          </div>

          {audioError && (
            <div className="px-4 py-1 text-center text-[11px] bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200">
              {audioError}
            </div>
          )}
        </div>
      )}

      {/* Drawers & Modals */}
      <SurahDrawer
        isOpen={drawerOpen}
        currentSurahNumber={surahNumber}
        cachedSurahs={cachedSurahs}
        bookmarks={bookmarks}
        initialFilterJuzAmma={openDrawerForJuzAmma}
        initialTab={drawerInitialTab}
        onClose={() => {
          setDrawerOpen(false);
          onClearDrawerFlags();
        }}
        onSelectSurah={(num) => {
          onChangeSurah(num);
        }}
        onSelectAyah={(sNum, aNum) => {
          onSelectAyah(sNum, aNum);
        }}
        onRemoveBookmark={onToggleBookmark}
      />

      <DisplayPopover
        isOpen={displayOpen}
        settings={settings}
        onChange={onUpdateSettings}
        onClose={() => setDisplayOpen(false)}
      />

      <WordInspectorSheet
        surahNumber={surahNumber}
        ayah={inspectedAyah}
        onClose={() => setInspectedAyah(null)}
        onPlayAyah={(num) => playSpecificAyah(num)}
        onPracticeHifz={onGoToHifz}
        onReflectAyah={onGoToReflect}
      />

      <SurahInfoSheet
        surahNumber={surahNumber}
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
      />
    </div>
  );
};
