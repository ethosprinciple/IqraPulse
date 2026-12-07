import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Feather,
  Flame,
  GraduationCap,
  Pause,
  Play,
  Search,
  Share2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getAyahOfTheDay, getSurahMeta } from '../data/surahs';
import { getAyahAudioUrl } from '../services/quranApi';
import { computeGentleStreak } from '../services/storage';
import { HabitData, IqraProgress, ReadingProgress, ReciterId } from '../types/quran';
import { getHijriAndGregorianDates } from '../utils/tajweed';
import { ShareableAyahPayload } from './AyahShareSheet';
import { RubElHizbAccent } from './IslamicDecor';

interface HomeViewProps {
  progress: ReadingProgress;
  habit: HabitData;
  reciter: ReciterId;
  bookmarks: string[];
  hifzMasteredCount: number;
  tadabburCount: number;
  iqraProgress: IqraProgress;
  onResumeReading: () => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onReflectAyah: (surahNumber: number, ayahNumber: number) => void;
  onShareAyah: (ayah: ShareableAyahPayload) => void;
  onOpenJuzAmma: () => void;
  onOpenBookmarks: () => void;
  onOpenSearch: () => void;
  onOpenHifz: () => void;
  onOpenLearn: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  habit,
  reciter,
  bookmarks,
  hifzMasteredCount,
  tadabburCount,
  iqraProgress,
  onResumeReading,
  onOpenSurah,
  onReflectAyah,
  onShareAyah,
  onOpenJuzAmma,
  onOpenBookmarks,
  onOpenSearch,
  onOpenHifz,
  onOpenLearn,
}) => {
  const currentSurah = getSurahMeta(progress.surahNumber);
  const progressPct = Math.min(
    100,
    Math.max(4, Math.round((progress.ayahNumber / currentSurah.numberOfAyahs) * 100))
  );

  const ayahOfTheDay = useMemo(() => getAyahOfTheDay(), []);
  const ayahOfTheDaySurah = getSurahMeta(ayahOfTheDay.surahNumber);
  const dates = useMemo(() => getHijriAndGregorianDates(), []);
  const streakDays = useMemo(() => computeGentleStreak(habit.activeDates), [habit.activeDates]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingDaily, setIsPlayingDaily] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleDailyAudio = () => {
    setAudioError(false);
    if (isPlayingDaily && audioRef.current) {
      audioRef.current.pause();
      setIsPlayingDaily(false);
      return;
    }

    const url = getAyahAudioUrl(reciter, ayahOfTheDay.globalNumber);
    if (!audioRef.current || audioRef.current.src !== url) {
      audioRef.current = new Audio(url);
      audioRef.current.onended = () => setIsPlayingDaily(false);
      audioRef.current.onerror = () => {
        setIsPlayingDaily(false);
        setAudioError(true);
      };
    }

    audioRef.current
      .play()
      .then(() => setIsPlayingDaily(true))
      .catch(() => {
        setIsPlayingDaily(false);
        setAudioError(true);
      });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-8">
      {/* Serene Greeting & Authentic Hijri + Gregorian Date Bar */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
            Assalamu&apos;alaikum
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-[#F8FAFC]">
            Read with Presence
          </h1>
          <p className="text-sm text-[#475569] dark:text-slate-400">
            Memorize with Purpose. Reflect with Depth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
            <Calendar className="w-4 h-4 text-[#0D9469] dark:text-[#34D399] shrink-0" />
            <span className="font-medium text-[#0B132B] dark:text-[#F8FAFC]">{dates.hijri}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span>{dates.gregorian}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSearch}
            className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 text-[#0D9469] dark:text-[#34D399]" />
            <span>Search Verses</span>
          </button>
        </div>
      </section>

      {/* Hero "Continue Reading" Card — Single Dominant Focal Anchor */}
      <section className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 sm:p-8 shadow-xs">
        {/* Strictly low-opacity geometric motif in corner away from Arabic text */}
        <RubElHizbAccent className="absolute -top-10 -right-10 w-52 h-52 text-[#0D9469] dark:text-[#34D399] opacity-[0.05]" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-slate-400">
              <span>Continue Reading</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Juz {progress.juz}</span>
              <span aria-hidden="true">·</span>
              <span>{currentSurah.revelationType}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                {currentSurah.number}. {currentSurah.englishName}
              </h2>
              <span
                dir="rtl"
                className="text-2xl sm:text-3xl text-[#0D9469] dark:text-[#34D399]"
                style={{ fontFamily: "'Amiri Quran', 'Scheherazade New', serif" }}
              >
                سورة {currentSurah.name}
              </span>
            </div>

            <p className="text-sm text-[#475569] dark:text-slate-300">
              {currentSurah.englishMeaning} · {currentSurah.malayMeaning}
            </p>

            {/* Progress Bar */}
            <div className="pt-2 max-w-md space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569] dark:text-slate-300 tabular-nums">
                <span>
                  Ayah {progress.ayahNumber} of {currentSurah.numberOfAyahs}
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0D9469] dark:bg-[#34D399] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onResumeReading}
              className="w-full md:w-auto min-h-[52px] px-7 rounded-2xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] font-semibold text-base inline-flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
            >
              <span>Resume Reading</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Gentle Daily Habit Tracker & Quick Launch Tiles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Gentle Daily Rhythm Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
              Daily Rhythm
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              Consistent, gentle moments with the Quran — even one Ayah counts.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-1">
            <div>
              <div className="flex items-center gap-1.5 text-2xl font-bold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
                <Flame className="w-5 h-5 text-[#0D9469] dark:text-[#34D399]" />
                <span>{streakDays}</span>
              </div>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                {streakDays === 1 ? 'Day present' : 'Days present'}
              </p>
            </div>
            <div>
              <div className="text-2xl font-bold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
                {hifzMasteredCount}
              </div>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">Ayahs mastered</p>
            </div>
            <div>
              <div className="text-2xl font-bold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
                {tadabburCount}
              </div>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">Reflections</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
            <span>Today&apos;s pace: {habit.todayAyahsRead} Ayahs visited</span>
            <button
              type="button"
              onClick={onOpenHifz}
              className="font-semibold text-[#0D9469] dark:text-[#34D399] hover:underline min-h-[36px] inline-flex items-center cursor-pointer"
            >
              Open Hifz Studio
            </button>
          </div>
        </div>

        {/* Quick Launch Tiles: Juz Amma & Surah Al-Kahf */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={onOpenJuzAmma}
            className="group text-left rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 hover:border-[#0D9469]/50 dark:hover:border-[#34D399]/50 p-6 flex flex-col justify-between gap-4 transition-colors cursor-pointer min-h-[168px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                  Juz 30 · 37 Surahs
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0B132B] dark:text-[#F8FAFC] mt-1">
                  Juz Amma
                </h3>
              </div>
              <span
                dir="rtl"
                className="text-xl text-[#475569] dark:text-slate-300"
                style={{ fontFamily: "'Amiri Quran', serif" }}
              >
                جزء عمّ
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-[#475569] dark:text-slate-400 font-prose">
                Short, rhythmic Surahs from An-Naba to An-Nas — ideal for daily prayer and Hifz.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9469] dark:text-[#34D399] group-hover:translate-x-0.5 transition-transform">
                <BookOpen className="w-4 h-4" />
                <span>Open Juz Amma</span>
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenSurah(18, 1)}
            className="group text-left rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 hover:border-[#0D9469]/50 dark:hover:border-[#34D399]/50 p-6 flex flex-col justify-between gap-4 transition-colors cursor-pointer min-h-[168px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                  Surah 18 · 110 Ayahs
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0B132B] dark:text-[#F8FAFC] mt-1">
                  Surah Al-Kahf
                </h3>
              </div>
              <span
                dir="rtl"
                className="text-xl text-[#475569] dark:text-slate-300"
                style={{ fontFamily: "'Amiri Quran', serif" }}
              >
                سورة الكهف
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-[#475569] dark:text-slate-400 font-prose">
                The Cave · Illumination between Fridays with timeless stories of faith and resilience.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9469] dark:text-[#34D399] group-hover:translate-x-0.5 transition-transform">
                <Sparkles className="w-4 h-4" />
                <span>Read Al-Kahf</span>
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Saved Bookmarks Quick Hub */}
      {bookmarks.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#0D9469] dark:text-[#34D399] fill-current" />
              <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Saved Bookmarks
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[#475569] dark:text-slate-400">
                ({bookmarks.length})
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenBookmarks}
              className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399] hover:underline min-h-[36px] inline-flex items-center cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            {bookmarks.slice(0, 4).map((key) => {
              const [sStr, aStr] = key.split(':');
              const sNum = Number(sStr);
              const aNum = Number(aStr);
              if (!Number.isFinite(sNum) || !Number.isFinite(aNum) || sNum < 1 || sNum > 114) {
                return null;
              }
              const meta = getSurahMeta(sNum);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onOpenSurah(sNum, aNum)}
                  className="min-h-[56px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469] dark:hover:border-[#34D399] text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B132B] dark:text-[#F8FAFC] truncate">
                      {meta.englishName}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-slate-400 tabular-nums">
                      Ayah {aNum} · Juz {meta.juz}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#0D9469] dark:text-[#34D399] shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Learn Iqra from Basic Pathway Banner */}
      <section className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#0D9469]/12 dark:bg-[#34D399]/15 text-[#0D9469] dark:text-[#34D399] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              <span>Iqra&apos; 1–6 Foundation</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {iqraProgress.completedLevels.length}/6 Books Complete
              </span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              Learn to Read Al-Quran from Basic
            </h3>
            <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
              Master all 28 Hijaiyah letters, Makhraj articulation, vowels, connected forms, and core Tajweed step by step.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLearn}
          className="min-h-[48px] px-5 rounded-xl bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-[#0D9469] dark:text-[#34D399] text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>
            {iqraProgress.completedLevels.length > 0
              ? `Continue Iqra' ${iqraProgress.lastLevelId}`
              : "Start Iqra' 1"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Ayah of the Day — Pure, Distraction-Free Sacred Text Surface */}
      <section className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              Ayah of the Day · {ayahOfTheDay.theme}
            </p>
            <h3 className="font-display text-lg font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
              Surah {ayahOfTheDaySurah.englishName} ({ayahOfTheDay.surahNumber}:{ayahOfTheDay.ayahNumber})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDailyAudio}
              className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPlayingDaily ? (
                <>
                  <Pause className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                  <span>Listen</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onShareAyah({
                  surahNumber: ayahOfTheDay.surahNumber,
                  ayahNumber: ayahOfTheDay.ayahNumber,
                  arabic: ayahOfTheDay.arabic,
                  translationEn: ayahOfTheDay.translationEn,
                  translationMs: ayahOfTheDay.translationMs,
                })
              }
              aria-label="Share Ayah of the Day card"
              className="min-h-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={() => onReflectAyah(ayahOfTheDay.surahNumber, ayahOfTheDay.ayahNumber)}
              className="min-h-[48px] px-4 rounded-xl bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-sm font-semibold text-[#0D9469] dark:text-[#34D399] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Feather className="w-4 h-4" />
              <span>Reflect on this Ayah</span>
            </button>
          </div>
        </div>

        {/* Sacred Arabic Text — Clean unobstructed surface */}
        <div className="py-4 px-2 sm:px-4">
          <p
            dir="rtl"
            className="quran-text-amiri text-right text-[28px] sm:text-[34px] text-[#0B132B] dark:text-[#F8FAFC] py-2"
          >
            {ayahOfTheDay.arabic}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 font-prose">
          <p className="text-sm italic text-[#475569] dark:text-slate-400">
            {ayahOfTheDay.transliteration}
          </p>
          <p className="text-base text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
            &ldquo;{ayahOfTheDay.translationEn}&rdquo;
          </p>
          <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
            {ayahOfTheDay.translationMs}
          </p>
          {audioError && (
            <p className="text-xs text-amber-700 dark:text-amber-300 flex items-center gap-1.5 pt-1">
              <Volume2 className="w-4 h-4" />
              <span>Audio stream needs an internet connection the first time it plays.</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
