import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { SURAHS, getSurahMeta } from '../data/surahs';
import { fetchSurah, getAyahAudioUrl } from '../services/quranApi';
import { HifzStatus, ReaderSettings, RecallStage, SurahBundle } from '../types/quran';
import { AyahEndMedallion } from './IslamicDecor';

interface MemorizeViewProps {
  initialSurahNumber: number;
  initialAyahNumber: number;
  settings: ReaderSettings;
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void;
  hifzMap: Record<string, HifzStatus>;
  onSetHifzStatus: (key: string, status: HifzStatus) => void;
  onSurahLoaded: (surahNumber: number) => void;
}

type RepeatChoice = 3 | 5 | 10 | 0; // 0 = infinity
type PauseGapSeconds = 0 | 3 | 5;

const REPEAT_OPTIONS: { value: RepeatChoice; label: string }[] = [
  { value: 3, label: '3×' },
  { value: 5, label: '5×' },
  { value: 10, label: '10×' },
  { value: 0, label: '∞' },
];

const GAP_OPTIONS: { value: PauseGapSeconds; label: string }[] = [
  { value: 0, label: '0s' },
  { value: 3, label: '3s' },
  { value: 5, label: '5s' },
];

export const MemorizeView: React.FC<MemorizeViewProps> = ({
  initialSurahNumber,
  initialAyahNumber,
  settings,
  onUpdateSettings,
  hifzMap,
  onSetHifzStatus,
  onSurahLoaded,
}) => {
  const [surahNumber, setSurahNumber] = useState(initialSurahNumber || 1);
  const surahMeta = getSurahMeta(surahNumber);

  const [startAyah, setStartAyah] = useState(initialAyahNumber || 1);
  const [endAyah, setEndAyah] = useState(
    Math.min(surahMeta.numberOfAyahs, (initialAyahNumber || 1) + 4)
  );
  const [repeatCount, setRepeatCount] = useState<RepeatChoice>(3);
  const [pauseGap, setPauseGap] = useState<PauseGapSeconds>(3);
  const [recallStage, setRecallStage] = useState<RecallStage>(1);

  const [bundle, setBundle] = useState<SurahBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active Recall reveal state
  const [revealedWords, setRevealedWords] = useState<Record<string, boolean>>({});
  const [revealedFullAyahs, setRevealedFullAyahs] = useState<Record<number, boolean>>({});

  // Loop Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gapTimerRef = useRef<number | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [currentPlayingAyah, setCurrentPlayingAyah] = useState<number | null>(null);
  const [currentIteration, setCurrentIteration] = useState(1);
  const [gapCountdown, setGapCountdown] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Sync external navigation jump (e.g., from Read view "Memorize")
  useEffect(() => {
    const meta = getSurahMeta(initialSurahNumber || 1);
    setSurahNumber(meta.number);
    const safeStart = Math.min(meta.numberOfAyahs, Math.max(1, initialAyahNumber || 1));
    setStartAyah(safeStart);
    setEndAyah(Math.min(meta.numberOfAyahs, safeStart + 4));
  }, [initialSurahNumber, initialAyahNumber]);

  const stopLoop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    if (gapTimerRef.current !== null) {
      window.clearInterval(gapTimerRef.current);
      gapTimerRef.current = null;
    }
    setIsLooping(false);
    setCurrentPlayingAyah(null);
    setGapCountdown(null);
    setCurrentIteration(1);
  }, []);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  const loadSurah = useCallback(async () => {
    stopLoop();
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSurah(surahNumber);
      setBundle(data);
      onSurahLoaded(surahNumber);
    } catch {
      setError('Unable to load this Surah while offline. Download it in Offline & Settings first.');
    } finally {
      setLoading(false);
    }
  }, [surahNumber, stopLoop, onSurahLoaded]);

  useEffect(() => {
    loadSurah();
    setRevealedWords({});
    setRevealedFullAyahs({});
  }, [loadSurah]);

  const handleSurahSelect = (nextSurah: number) => {
    const meta = getSurahMeta(nextSurah);
    setSurahNumber(nextSurah);
    setStartAyah(1);
    setEndAyah(Math.min(meta.numberOfAyahs, 5));
  };

  // Refs for fresh state inside audio callbacks
  const loopConfigRef = useRef({
    startAyah,
    endAyah,
    repeatCount,
    pauseGap,
    reciter: settings.reciter,
    speed: settings.playbackSpeed,
    bundle,
  });
  loopConfigRef.current = {
    startAyah,
    endAyah,
    repeatCount,
    pauseGap,
    reciter: settings.reciter,
    speed: settings.playbackSpeed,
    bundle,
  };

  const playLoopStep = useCallback(
    (ayahNum: number, iteration: number) => {
      const cfg = loopConfigRef.current;
      if (!cfg.bundle) return;
      const ayahObj = cfg.bundle.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (!ayahObj) {
        stopLoop();
        return;
      }

      setAudioError(null);
      setIsLooping(true);
      setCurrentPlayingAyah(ayahNum);
      setCurrentIteration(iteration);
      setGapCountdown(null);

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.src = getAyahAudioUrl(cfg.reciter, ayahObj.globalNumber);
      audio.playbackRate = cfg.speed;

      const advance = () => {
        const latest = loopConfigRef.current;
        let nextAyah = ayahNum + 1;
        let nextIter = iteration;

        if (nextAyah > latest.endAyah) {
          if (latest.repeatCount === 0 || iteration < latest.repeatCount) {
            nextAyah = latest.startAyah;
            nextIter = iteration + 1;
          } else {
            stopLoop();
            return;
          }
        }
        playLoopStep(nextAyah, nextIter);
      };

      audio.onended = () => {
        const gap = loopConfigRef.current.pauseGap;
        if (gap > 0) {
          let remaining = gap;
          setGapCountdown(remaining);
          gapTimerRef.current = window.setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
              if (gapTimerRef.current !== null) {
                window.clearInterval(gapTimerRef.current);
                gapTimerRef.current = null;
              }
              setGapCountdown(null);
              advance();
            } else {
              setGapCountdown(remaining);
            }
          }, 1000);
        } else {
          advance();
        }
      };

      audio.onerror = () => {
        setAudioError('Audio requires an internet connection the first time an Ayah is played.');
        stopLoop();
      };

      audio.play().catch(() => {
        setAudioError('Tap Start Loop to allow audio playback.');
        stopLoop();
      });
    },
    [stopLoop]
  );

  const rangeAyahs = useMemo(() => {
    if (!bundle) return [];
    return bundle.ayahs.filter(
      (a) => a.numberInSurah >= startAyah && a.numberInSurah <= endAyah
    );
  }, [bundle, startAyah, endAyah]);

  // Surah-wide Hifz progress counts
  const surahStats = useMemo(() => {
    let mastered = 0;
    let practicing = 0;
    for (let i = 1; i <= surahMeta.numberOfAyahs; i++) {
      const st = hifzMap[`${surahNumber}:${i}`] || 'new';
      if (st === 'mastered') mastered++;
      else if (st === 'practicing') practicing++;
    }
    return {
      mastered,
      practicing,
      unstarted: surahMeta.numberOfAyahs - mastered - practicing,
    };
  }, [hifzMap, surahNumber, surahMeta.numberOfAyahs]);

  const cycleAyahStatus = (ayahNum: number) => {
    const key = `${surahNumber}:${ayahNum}`;
    const curr = hifzMap[key] || 'new';
    const next: HifzStatus =
      curr === 'new' ? 'practicing' : curr === 'practicing' ? 'mastered' : 'new';
    onSetHifzStatus(key, next);
  };

  const toggleWordPeek = (ayahNum: number, wordIdx: number) => {
    const k = `${ayahNum}-${wordIdx}`;
    setRevealedWords((prev) => ({ ...prev, [k]: !prev[k] }));
  };

  const toggleFullReveal = (ayahNum: number) => {
    setRevealedFullAyahs((prev) => ({ ...prev, [ayahNum]: !prev[ayahNum] }));
  };

  const arabicFontClass =
    settings.arabicFont === 'scheherazade' ? 'quran-text-scheherazade' : 'quran-text-amiri';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Module Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
            Memorize · Hifz Studio
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
            Guided Active Recall
          </h1>
          <p className="text-sm text-[#475569] dark:text-slate-400">
            Loop short Ayah ranges with calm self-recitation gaps, then test memory across three stages.
          </p>
        </div>

        {/* 3-Stage Active Recall Segmented Control */}
        <div
          role="tablist"
          aria-label="Active Recall Stage"
          className="inline-grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-[#101A3A] border border-slate-200 dark:border-slate-800 shrink-0"
        >
          {(
            [
              { id: 1, label: '1. Full Text' },
              { id: 2, label: '2. First Cue' },
              { id: 3, label: '3. Full Test' },
            ] as { id: RecallStage; label: string }[]
          ).map((stage) => (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={recallStage === stage.id}
              onClick={() => {
                setRecallStage(stage.id);
                setRevealedWords({});
                setRevealedFullAyahs({});
              }}
              className={`min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                recallStage === stage.id
                  ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>
      </header>

      {/* Two-Column Educational Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Zone: Guided Recall Stage (8 cols on desktop) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Guided Loop Controls Deck */}
          <section className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Surah Selector */}
              <div className="sm:col-span-6 space-y-1.5">
                <label
                  htmlFor="hifz-surah"
                  className="block text-xs font-medium text-[#475569] dark:text-slate-400"
                >
                  Surah
                </label>
                <select
                  id="hifz-surah"
                  value={surahNumber}
                  onChange={(e) => handleSurahSelect(Number(e.target.value))}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {SURAHS.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.englishName} ({s.numberOfAyahs} Ayahs)
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Ayah */}
              <div className="sm:col-span-3 space-y-1.5">
                <label
                  htmlFor="hifz-start"
                  className="block text-xs font-medium text-[#475569] dark:text-slate-400"
                >
                  Start Ayah
                </label>
                <select
                  id="hifz-start"
                  value={startAyah}
                  onChange={(e) => {
                    const nextStart = Number(e.target.value);
                    setStartAyah(nextStart);
                    if (endAyah < nextStart) setEndAyah(nextStart);
                  }}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm font-medium tabular-nums text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {Array.from({ length: surahMeta.numberOfAyahs }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Ayah {n}
                    </option>
                  ))}
                </select>
              </div>

              {/* End Ayah */}
              <div className="sm:col-span-3 space-y-1.5">
                <label
                  htmlFor="hifz-end"
                  className="block text-xs font-medium text-[#475569] dark:text-slate-400"
                >
                  End Ayah
                </label>
                <select
                  id="hifz-end"
                  value={endAyah}
                  onChange={(e) => setEndAyah(Number(e.target.value))}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm font-medium tabular-nums text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {Array.from(
                    { length: surahMeta.numberOfAyahs - startAyah + 1 },
                    (_, i) => startAyah + i
                  ).map((n) => (
                    <option key={n} value={n}>
                      Ayah {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Repeat Count, Self-Recitation Gap, and Play Loop CTA */}
            <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    Repeat Range
                  </span>
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1">
                    {REPEAT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRepeatCount(opt.value)}
                        className={`min-w-[44px] min-h-[40px] px-2.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          repeatCount === opt.value
                            ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                            : 'text-[#475569] dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    Self-Recitation Gap
                  </span>
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1">
                    {GAP_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPauseGap(opt.value)}
                        className={`min-w-[44px] min-h-[40px] px-2.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          pauseGap === opt.value
                            ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                            : 'text-[#475569] dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      reciter: settings.reciter === 'ar.alafasy' ? 'ar.husary' : 'ar.alafasy',
                    })
                  }
                  className="min-h-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B132B] dark:text-[#F8FAFC] hover:border-[#0D9469] cursor-pointer whitespace-nowrap"
                >
                  {settings.reciter === 'ar.alafasy' ? 'Alafasy' : 'Al-Husary'}
                </button>

                {isLooping ? (
                  <button
                    type="button"
                    onClick={stopLoop}
                    className="min-h-[48px] px-5 rounded-xl bg-[#0B132B] dark:bg-slate-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop Loop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading || !bundle}
                    onClick={() => playLoopStep(startAyah, 1)}
                    className="min-h-[48px] px-5 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    <Play className="w-4 h-4" />
                    <span>Start Range Loop</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Loop Status Bar */}
            {(isLooping || audioError) && (
              <div className="rounded-xl bg-[#0D9469]/10 dark:bg-[#34D399]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                {audioError ? (
                  <span className="text-amber-700 dark:text-amber-300">{audioError}</span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-2 tabular-nums">
                      <Volume2 className="w-4 h-4" />
                      <span>
                        Reciting Ayah {currentPlayingAyah} · Loop {currentIteration}
                        {repeatCount > 0 ? ` of ${repeatCount}` : ' (∞)'}
                      </span>
                    </span>
                    {gapCountdown !== null && (
                      <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                        <Clock className="w-4 h-4" />
                        <span>Your turn to recite — {gapCountdown}s</span>
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </section>

          {/* Active Recall Ayah Cards */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-40 rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/70 dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 p-8 text-center space-y-3">
              <p className="text-sm text-[#475569] dark:text-slate-300">{error}</p>
              <button
                type="button"
                onClick={loadSurah}
                className="min-h-[48px] px-4 rounded-xl bg-[#0D9469] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {rangeAyahs.map((ayah) => {
                const key = `${surahNumber}:${ayah.numberInSurah}`;
                const status = hifzMap[key] || 'new';
                const isActive = currentPlayingAyah === ayah.numberInSurah;
                const words = ayah.textUthmani.trim().split(/\s+/).filter(Boolean);
                const isRevealedFull = Boolean(revealedFullAyahs[ayah.numberInSurah]);

                return (
                  <article
                    key={ayah.numberInSurah}
                    className={`rounded-2xl border p-5 sm:p-6 space-y-4 transition-colors ${
                      isActive
                        ? 'bg-[#0D9469]/[0.06] dark:bg-[#34D399]/[0.09] border-[#0D9469]/50 dark:border-[#34D399]/50'
                        : 'bg-white dark:bg-[#101A3A] border-slate-200/80 dark:border-slate-700/60'
                    }`}
                  >
                    {/* Ayah Top Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-semibold tabular-nums text-[#475569] dark:text-slate-400">
                        {surahMeta.englishName} · Ayah {ayah.numberInSurah}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            isActive ? stopLoop() : playLoopStep(ayah.numberInSurah, 1)
                          }
                          aria-label={isActive ? 'Stop audio' : `Listen to Ayah ${ayah.numberInSurah}`}
                          className="min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {isActive ? (
                            <Pause className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </button>

                        {/* Explicit Dual-Coded Status Selector */}
                        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1">
                          {(
                            [
                              { id: 'new', label: 'New' },
                              { id: 'practicing', label: 'Practicing' },
                              { id: 'mastered', label: 'Mastered' },
                            ] as { id: HifzStatus; label: string }[]
                          ).map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => onSetHifzStatus(key, st.id)}
                              className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                status === st.id
                                  ? st.id === 'mastered'
                                    ? 'bg-[#0D9469] text-white dark:bg-[#34D399] dark:text-[#0B132B]'
                                    : st.id === 'practicing'
                                      ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-[#0B132B]'
                                      : 'bg-white dark:bg-[#101A3A] text-[#0B132B] dark:text-[#F8FAFC]'
                                  : 'text-[#475569] dark:text-slate-400'
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* STAGE 1: Full Text */}
                    {recallStage === 1 && (
                      <div className="space-y-3 py-2">
                        <p
                          dir="rtl"
                          className={`${arabicFontClass} text-right text-[#0B132B] dark:text-[#F8FAFC]`}
                          style={{ fontSize: `${settings.arabicFontSize}px` }}
                        >
                          {ayah.textUthmani}
                          <AyahEndMedallion number={ayah.numberInSurah} active={isActive} />
                        </p>
                        <p className="text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed">
                          {ayah.translationEn}
                        </p>
                      </div>
                    )}

                    {/* STAGE 2: First-Word Cue + Tap Blurred Pills to Peek */}
                    {recallStage === 2 && (
                      <div className="space-y-4 py-2">
                        <div dir="rtl" className="flex flex-wrap items-center gap-2.5 leading-loose">
                          {words.map((word, idx) => {
                            const isFirst = idx === 0;
                            const isPeeked = Boolean(
                              revealedWords[`${ayah.numberInSurah}-${idx}`]
                            );
                            if (isFirst) {
                              return (
                                <span
                                  key={idx}
                                  className={`${arabicFontClass} px-2 py-1 text-[#0D9469] dark:text-[#34D399]`}
                                  style={{ fontSize: `${settings.arabicFontSize}px` }}
                                >
                                  {word}
                                </span>
                              );
                            }
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleWordPeek(ayah.numberInSurah, idx)}
                                aria-label={isPeeked ? 'Hide word' : 'Tap to peek word'}
                                className={`min-h-[48px] px-3 py-1 rounded-xl border transition-all cursor-pointer ${
                                  isPeeked
                                    ? 'bg-transparent border-slate-200 dark:border-slate-700 text-[#0B132B] dark:text-[#F8FAFC]'
                                    : 'bg-slate-100 dark:bg-[#0B132B] border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469]/50'
                                }`}
                              >
                                <span
                                  className={`${arabicFontClass} block transition-[filter] duration-150 ${
                                    isPeeked ? 'blur-none' : 'blur-[8px] select-none opacity-65'
                                  }`}
                                  style={{ fontSize: `${Math.max(24, settings.arabicFontSize - 2)}px` }}
                                >
                                  {word}
                                </span>
                              </button>
                            );
                          })}
                          <AyahEndMedallion number={ayah.numberInSurah} active={isActive} />
                        </div>

                        <p className="text-xs text-[#475569] dark:text-slate-400">
                          Tap any blurred word above to peek, or listen to verify your recall.
                        </p>
                      </div>
                    )}

                    {/* STAGE 3: Full Recall Test */}
                    {recallStage === 3 && (
                      <div className="space-y-4 py-2">
                        {isRevealedFull ? (
                          <div className="space-y-3">
                            <p
                              dir="rtl"
                              className={`${arabicFontClass} text-right text-[#0B132B] dark:text-[#F8FAFC]`}
                              style={{ fontSize: `${settings.arabicFontSize}px` }}
                            >
                              {ayah.textUthmani}
                              <AyahEndMedallion number={ayah.numberInSurah} active={isActive} />
                            </p>
                            <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
                              {ayah.translationEn}
                            </p>
                            <button
                              type="button"
                              onClick={() => toggleFullReveal(ayah.numberInSurah)}
                              className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#475569] dark:text-slate-300 inline-flex items-center gap-2 cursor-pointer"
                            >
                              <EyeOff className="w-4 h-4" />
                              <span>Hide Ayah Again</span>
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-3">
                            <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
                              Recite Surah {surahMeta.englishName}, Ayah {ayah.numberInSurah} from
                              memory before revealing.
                            </p>
                            <button
                              type="button"
                              onClick={() => toggleFullReveal(ayah.numberInSurah)}
                              className="min-h-[48px] px-6 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                              <span>Tap to Reveal &amp; Verify</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Zone: Visual Hifz Progress Grid (4 cols on desktop) */}
        <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 space-y-5 lg:sticky lg:top-6">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              Hifz Progress Grid
            </h2>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              {surahMeta.englishName} · Tap any Ayah to cycle New → Practicing → Mastered.
            </p>
          </div>

          {/* Dual-Coded Legend & Counts */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] p-2.5 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center justify-center gap-1 text-base font-bold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
                <Circle className="w-3.5 h-3.5 text-slate-400" />
                <span>{surahStats.unstarted}</span>
              </div>
              <span className="text-[11px] text-[#475569] dark:text-slate-400">New</span>
            </div>

            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 p-2.5 border border-amber-200/70 dark:border-amber-500/25">
              <div className="flex items-center justify-center gap-1 text-base font-bold tabular-nums text-amber-800 dark:text-amber-300">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{surahStats.practicing}</span>
              </div>
              <span className="text-[11px] text-amber-800 dark:text-amber-300">Practicing</span>
            </div>

            <div className="rounded-xl bg-[#0D9469]/10 dark:bg-[#34D399]/12 p-2.5 border border-[#0D9469]/25 dark:border-[#34D399]/25">
              <div className="flex items-center justify-center gap-1 text-base font-bold tabular-nums text-[#0D9469] dark:text-[#34D399]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{surahStats.mastered}</span>
              </div>
              <span className="text-[11px] text-[#0D9469] dark:text-[#34D399]">Mastered</span>
            </div>
          </div>

          {/* Interactive Ayah Status Grid */}
          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
            {Array.from({ length: surahMeta.numberOfAyahs }, (_, i) => i + 1).map((num) => {
              const st = hifzMap[`${surahNumber}:${num}`] || 'new';
              const inRange = num >= startAyah && num <= endAyah;

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => cycleAyahStatus(num)}
                  title={`Ayah ${num}: ${st} (tap to cycle)`}
                  className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center text-xs font-semibold tabular-nums transition-colors cursor-pointer border ${
                    st === 'mastered'
                      ? 'bg-[#0D9469] text-white border-[#0D9469] dark:bg-[#34D399] dark:text-[#0B132B] dark:border-[#34D399]'
                      : st === 'practicing'
                        ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40'
                        : 'bg-[#FAF8F5] text-[#0B132B] border-slate-200 dark:bg-[#0B132B] dark:text-slate-300 dark:border-slate-800'
                  } ${inRange ? 'ring-2 ring-offset-1 ring-[#0D9469]/50 dark:ring-[#34D399]/50 dark:ring-offset-[#101A3A]' : ''}`}
                >
                  <span>{num}</span>
                  <span className="text-[9px] font-medium leading-none mt-0.5 opacity-85">
                    {st === 'mastered' ? '✓' : st === 'practicing' ? '•' : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
