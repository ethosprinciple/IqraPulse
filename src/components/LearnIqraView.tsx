import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { HIJAIYAH_LETTERS, HijaiyahLetter, IQRA_LEVELS } from '../data/iqraCurriculum';
import { getAyahAudioUrl } from '../services/quranApi';
import { IqraProgress, ReaderSettings } from '../types/quran';
import { RubElHizbAccent } from './IslamicDecor';

interface LearnIqraViewProps {
  settings: ReaderSettings;
  iqraProgress: IqraProgress;
  onUpdateIqraProgress: (updater: (prev: IqraProgress) => IqraProgress) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

type LearnTab = 'lesson' | 'hijaiyah' | 'quiz';
type VowelPreview = 'fathah' | 'kasrah' | 'dammah';

// Speaks Arabic text cleanly via Web Speech API if available, with gentle Web Audio confirmation tone
function speakArabicSample(text: string) {
  let spoke = false;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = arVoice?.lang || 'ar-SA';
      if (arVoice) utter.voice = arVoice;
      utter.rate = 0.76;
      utter.pitch = 1;
      window.speechSynthesis.speak(utter);
      spoke = true;
    } catch {
      spoke = false;
    }
  }

  // Subtle acoustic tap feedback if browser has no speech engine
  if (!spoke && typeof window !== 'undefined') {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.17);
      }
    } catch {
      // ignore
    }
  }
}

export const LearnIqraView: React.FC<LearnIqraViewProps> = ({
  settings,
  iqraProgress,
  onUpdateIqraProgress,
  onOpenSurah,
}) => {
  const [activeLevelId, setActiveLevelId] = useState<number>(iqraProgress.lastLevelId || 1);
  const [activeTab, setActiveTab] = useState<LearnTab>('lesson');

  // Interactive drill & Hijaiyah explorer states
  const [activeDrillIdx, setActiveDrillIdx] = useState<number | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<HijaiyahLetter>(HIJAIYAH_LETTERS[0]);
  const [vowelMode, setVowelMode] = useState<VowelPreview>('fathah');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Authentic Quran example audio playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingExample, setIsPlayingExample] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const currentLevel = useMemo(
    () => IQRA_LEVELS.find((l) => l.id === activeLevelId) || IQRA_LEVELS[0],
    [activeLevelId]
  );

  const isLevelCompleted = iqraProgress.completedLevels.includes(currentLevel.id);
  const overallPct = Math.round((iqraProgress.completedLevels.length / IQRA_LEVELS.length) * 100);

  // Stop audio on unmount or level change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingExample(false);
    }
    setAudioError(false);
    setActiveDrillIdx(null);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
  }, [activeLevelId]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const selectLevel = (id: number) => {
    setActiveLevelId(id);
    onUpdateIqraProgress((prev) => ({ ...prev, lastLevelId: id }));
  };

  const toggleLevelComplete = (id: number) => {
    onUpdateIqraProgress((prev) => {
      const exists = prev.completedLevels.includes(id);
      const completedLevels = exists
        ? prev.completedLevels.filter((lvl) => lvl !== id)
        : [...prev.completedLevels, id].sort((a, b) => a - b);
      return { ...prev, completedLevels };
    });
  };

  const handleSelectLetter = (letter: HijaiyahLetter) => {
    setSelectedLetter(letter);
    const sample =
      vowelMode === 'fathah'
        ? letter.fathah
        : vowelMode === 'kasrah'
          ? letter.kasrah
          : letter.dammah;
    speakArabicSample(sample);

    if (!iqraProgress.practicedLetters.includes(letter.id)) {
      onUpdateIqraProgress((prev) => ({
        ...prev,
        practicedLetters: Array.from(new Set([...prev.practicedLetters, letter.id])),
      }));
    }
  };

  const handleToggleExampleAudio = () => {
    setAudioError(false);
    if (isPlayingExample && audioRef.current) {
      audioRef.current.pause();
      setIsPlayingExample(false);
      return;
    }

    const url = getAyahAudioUrl(settings.reciter, currentLevel.quranExample.globalNumber);
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    audioRef.current.src = url;
    audioRef.current.playbackRate = settings.playbackSpeed;
    audioRef.current.onended = () => setIsPlayingExample(false);
    audioRef.current.onerror = () => {
      setIsPlayingExample(false);
      setAudioError(true);
    };
    audioRef.current
      .play()
      .then(() => setIsPlayingExample(true))
      .catch(() => {
        setIsPlayingExample(false);
        setAudioError(true);
      });
  };

  const handleAnswerQuiz = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const question = currentLevel.quiz[quizIndex];
    if (optionIdx === question.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex + 1 < currentLevel.quiz.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      const finalScore = quizScore;
      const total = currentLevel.quiz.length;
      const passed = finalScore / total >= 0.7;
      setQuizFinished(true);
      onUpdateIqraProgress((prev) => {
        const prevBest = prev.quizBestScores[currentLevel.id] || 0;
        const completedLevels =
          passed && !prev.completedLevels.includes(currentLevel.id)
            ? [...prev.completedLevels, currentLevel.id].sort((a, b) => a - b)
            : prev.completedLevels;
        return {
          ...prev,
          completedLevels,
          quizBestScores: {
            ...prev.quizBestScores,
            [currentLevel.id]: Math.max(prevBest, finalScore),
          },
        };
      });
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const arabicFontClass =
    settings.arabicFont === 'scheherazade' ? 'quran-text-scheherazade' : 'quran-text-amiri';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header & Overall Mastery Progress */}
      <header className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 sm:p-7">
        <RubElHizbAccent className="absolute -top-12 -right-12 w-48 h-48 text-[#0D9469] dark:text-[#34D399] opacity-[0.05]" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              Learn Al-Quran · Iqra&apos; 1 to 6 Foundation
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              Learn to Read from Basic
            </h1>
            <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
              Step-by-step guided Iqra&apos; pathway from Hijaiyah letters and vowels to fluent Quranic reading — 100% offline ready.
            </p>
          </div>

          <div className="lg:w-72 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
              <span>
                {iqraProgress.completedLevels.length} of {IQRA_LEVELS.length} Books Complete
              </span>
              <span className="text-[#0D9469] dark:text-[#34D399]">{overallPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0D9469] dark:bg-[#34D399] transition-all duration-300"
                style={{ width: `${Math.max(4, overallPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#475569] dark:text-slate-400 tabular-nums">
              {iqraProgress.practicedLetters.length} of 28 Hijaiyah letters explored
            </p>
          </div>
        </div>
      </header>

      {/* 6-Book Iqra Level Selector */}
      <section aria-label="Iqra Levels 1 through 6" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {IQRA_LEVELS.map((lvl) => {
          const active = lvl.id === activeLevelId;
          const done = iqraProgress.completedLevels.includes(lvl.id);
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => selectLevel(lvl.id)}
              className={`min-h-[72px] p-3.5 rounded-2xl border text-left transition-colors flex flex-col justify-between gap-1.5 cursor-pointer ${
                active
                  ? 'bg-[#0D9469] text-white border-[#0D9469] dark:bg-[#10B981] dark:text-[#0B132B] dark:border-[#10B981]'
                  : 'bg-white dark:bg-[#101A3A] border-slate-200/80 dark:border-slate-700/60 hover:border-[#0D9469]/50 dark:hover:border-[#34D399]/50 text-[#0B132B] dark:text-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold whitespace-nowrap">{lvl.bookLabel}</span>
                {done && (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-white dark:text-[#0B132B]' : 'text-[#0D9469] dark:text-[#34D399]'
                    }`}
                    aria-label="Completed"
                  />
                )}
              </div>
              <span
                className={`text-[11px] leading-snug line-clamp-2 ${
                  active ? 'text-white/90 dark:text-[#0B132B]/85' : 'text-[#475569] dark:text-slate-400'
                }`}
              >
                {lvl.title}
              </span>
            </button>
          );
        })}
      </section>

      {/* Sub-Mode Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Iqra Study Mode"
          className="inline-grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-[#101A3A] border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'lesson', label: 'Lesson & Drills', icon: GraduationCap },
              { id: 'hijaiyah', label: '28 Hijaiyah Lab', icon: BookOpen },
              { id: 'quiz', label: 'Quick Quiz', icon: HelpCircle },
            ] as { id: LearnTab; label: string; icon: React.FC<{ className?: string }> }[]
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 hidden sm:block" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => toggleLevelComplete(currentLevel.id)}
          className={`min-h-[48px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-colors cursor-pointer whitespace-nowrap ${
            isLevelCompleted
              ? 'bg-[#0D9469]/12 border-[#0D9469]/40 text-[#0D9469] dark:bg-[#34D399]/15 dark:border-[#34D399]/40 dark:text-[#34D399]'
              : 'bg-white dark:bg-[#101A3A] border-slate-200 dark:border-slate-700 text-[#0B132B] dark:text-[#F8FAFC] hover:border-[#0D9469]'
          }`}
        >
          <Check className="w-4 h-4" />
          <span>{isLevelCompleted ? `${currentLevel.bookLabel} Completed` : `Mark ${currentLevel.bookLabel} Done`}</span>
        </button>
      </div>

      {/* TAB 1: LESSON & INTERACTIVE DRILLS */}
      {activeTab === 'lesson' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Lesson & Tap-to-Hear Drill Grid (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Key Concept Card */}
            <section className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                  {currentLevel.bookLabel} · {currentLevel.malayTitle}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  {currentLevel.title}
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
                  {currentLevel.subtitle}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 p-4 space-y-2 font-prose">
                <p className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
                  Core Rule: {currentLevel.focusRule}
                </p>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  {currentLevel.tipEn}
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200/60 dark:border-slate-800">
                  Bahasa Melayu: {currentLevel.tipMs}
                </p>
              </div>
            </section>

            {/* Interactive Reading Practice Board (RTL) */}
            <section className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                    Interactive Reading Board
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    Read right-to-left. Tap any card to listen and repeat aloud.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0D9469] dark:text-[#34D399] inline-flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  <span>Tap to hear</span>
                </span>
              </div>

              <div dir="rtl" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentLevel.drills.map((item, idx) => {
                  const isActive = activeDrillIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setActiveDrillIdx(idx);
                        speakArabicSample(item.arabic.replace(/—|←/g, ' '));
                      }}
                      className={`min-h-[116px] p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0D9469]/[0.07] dark:bg-[#34D399]/[0.12] border-[#0D9469] dark:border-[#34D399]'
                          : 'bg-[#FAF8F5] dark:bg-[#0B132B] border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469]/50 dark:hover:border-[#34D399]/50'
                      }`}
                    >
                      <span
                        dir="rtl"
                        className={`${arabicFontClass} text-[28px] sm:text-[32px] text-[#0B132B] dark:text-[#F8FAFC] py-1`}
                      >
                        {item.arabic}
                      </span>
                      <div dir="ltr" className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#0D9469] dark:text-[#34D399]">
                          {item.translit}
                        </p>
                        {item.note && (
                          <p className="text-[11px] text-[#475569] dark:text-slate-400">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Rail: Real Quran Application & Next Step (4 cols) */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                  Apply in the Al-Quran · {currentLevel.quranExample.surahNumber}:
                  {currentLevel.quranExample.ayahNumber}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  Real Ayah Practice
                </h3>
              </div>

              {/* Unobstructed Arabic Quran Verse */}
              <div className="py-2">
                <p
                  dir="rtl"
                  className={`${arabicFontClass} text-right text-[28px] text-[#0B132B] dark:text-[#F8FAFC] py-2`}
                >
                  {currentLevel.quranExample.arabic}
                </p>
              </div>

              <div className="space-y-1.5 text-sm font-prose border-t border-slate-100 dark:border-slate-800 pt-3">
                <p className="italic text-[#0D9469] dark:text-[#34D399]">
                  {currentLevel.quranExample.translit}
                </p>
                <p className="text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
                  &ldquo;{currentLevel.quranExample.meaningEn}&rdquo;
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                  {currentLevel.quranExample.meaningMs}
                </p>
              </div>

              <p className="text-xs text-[#475569] dark:text-slate-300 bg-[#FAF8F5] dark:bg-[#0B132B] rounded-xl p-3 border border-slate-200/70 dark:border-slate-800 leading-relaxed">
                {currentLevel.quranExample.highlightNote}
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleToggleExampleAudio}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isPlayingExample ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause Reciter</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Listen to Reciter</span>
                    </>
                  )}
                </button>

                {audioError && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 text-center">
                    Connect online once to stream reciter audio for this verse.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onOpenSurah(
                      currentLevel.quranExample.surahNumber,
                      currentLevel.quranExample.ayahNumber
                    )
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                  <span>Open Surah in Mushaf</span>
                </button>
              </div>
            </section>

            {/* Quick Next Step Prompt */}
            <section className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Ready to check your reading?
              </h3>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Take the short {currentLevel.bookLabel} recognition check or move forward to the next book.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-sm font-semibold text-[#0D9469] dark:text-[#34D399] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Start {currentLevel.bookLabel} Quiz</span>
                </button>
                {currentLevel.id < IQRA_LEVELS.length && (
                  <button
                    type="button"
                    onClick={() => selectLevel(currentLevel.id + 1)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] hover:border-[#0D9469] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Next: Iqra&apos; {currentLevel.id + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </section>
          </aside>
        </div>
      )}

      {/* TAB 2: INTERACTIVE 28 HIJAIYAH & CONNECTED FORMS LAB */}
      {activeTab === 'hijaiyah' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 28 Hijaiyah Interactive Grid (RTL order) */}
          <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  28 Hijaiyah Letters (RTL)
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  Tap any letter to hear it and inspect its Makhraj &amp; connected shapes.
                </p>
              </div>

              {/* Vowel Switcher */}
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1">
                {(
                  [
                    { id: 'fathah', label: 'Fathah (a)' },
                    { id: 'kasrah', label: 'Kasrah (i)' },
                    { id: 'dammah', label: 'Dammah (u)' },
                  ] as { id: VowelPreview; label: string }[]
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVowelMode(v.id)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      vowelMode === v.id
                        ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                        : 'text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div dir="rtl" className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
              {HIJAIYAH_LETTERS.map((letter) => {
                const isSelected = selectedLetter.id === letter.id;
                const practiced = iqraProgress.practicedLetters.includes(letter.id);
                const glyph =
                  vowelMode === 'fathah'
                    ? letter.fathah
                    : vowelMode === 'kasrah'
                      ? letter.kasrah
                      : letter.dammah;

                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => handleSelectLetter(letter)}
                    className={`min-h-[76px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D9469] text-white border-[#0D9469] dark:bg-[#34D399] dark:text-[#0B132B] dark:border-[#34D399]'
                        : practiced
                          ? 'bg-[#0D9469]/[0.06] dark:bg-[#34D399]/[0.08] border-[#0D9469]/35 dark:border-[#34D399]/35 text-[#0B132B] dark:text-[#F8FAFC]'
                          : 'bg-[#FAF8F5] dark:bg-[#0B132B] border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469]/50 text-[#0B132B] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className="text-3xl leading-snug"
                      style={{ fontFamily: "'Amiri Quran', 'Scheherazade New', serif" }}
                    >
                      {glyph}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[10px] font-medium truncate max-w-full ${
                        isSelected
                          ? 'text-white/90 dark:text-[#0B132B]/85'
                          : 'text-[#475569] dark:text-slate-400'
                      }`}
                    >
                      {letter.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right: Letter Makhraj & Connected Forms Spotlight */}
          <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-5 lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                  Letter {selectedLetter.id} of 28
                  {selectedLetter.nonConnector ? ' · Non-connecting' : ''}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0B132B] dark:text-[#F8FAFC] mt-0.5">
                  {selectedLetter.name}
                </h3>
                <p className="text-sm text-[#475569] dark:text-slate-400">
                  Sound: <strong className="text-[#0B132B] dark:text-[#F8FAFC]">{selectedLetter.sound}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakArabicSample(
                    `${selectedLetter.fathah} ${selectedLetter.kasrah} ${selectedLetter.dammah}`
                  )
                }
                aria-label={`Hear pronunciation of ${selectedLetter.name}`}
                className="min-h-[48px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear a · i · u</span>
              </button>
            </div>

            {/* 3 Short Vowel Interactive Buttons */}
            <div dir="rtl" className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Fathah', glyph: selectedLetter.fathah },
                { label: 'Kasrah', glyph: selectedLetter.kasrah },
                { label: 'Dammah', glyph: selectedLetter.dammah },
              ].map((v) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => speakArabicSample(v.glyph)}
                  className="min-h-[84px] rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469] p-3 flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <span className={`${arabicFontClass} text-4xl text-[#0B132B] dark:text-[#F8FAFC]`}>
                    {v.glyph}
                  </span>
                  <span dir="ltr" className="text-[11px] font-medium text-[#475569] dark:text-slate-400">
                    {v.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Makhraj Articulation Point */}
            <div className="rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 p-4 space-y-1.5 font-prose">
              <p className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                Makhraj (Articulation Point)
              </p>
              <p className="text-sm text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
                {selectedLetter.makhrajEn}
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                {selectedLetter.makhrajMs}
              </p>
            </div>

            {/* 4 Connected Shapes */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#475569] dark:text-slate-400">
                Positional Letter Shapes (Iqra&apos; 2 Reference)
              </p>
              <div className="grid grid-cols-4 gap-2 text-center">
                {(
                  [
                    { label: 'Isolated', val: selectedLetter.forms.isolated },
                    { label: 'Initial', val: selectedLetter.forms.initial },
                    { label: 'Medial', val: selectedLetter.forms.medial },
                    { label: 'Final', val: selectedLetter.forms.final },
                  ] as const
                ).map((shape) => (
                  <div
                    key={shape.label}
                    className="rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 py-2.5 px-1"
                  >
                    <span
                      dir="rtl"
                      className="block text-2xl text-[#0B132B] dark:text-[#F8FAFC]"
                      style={{ fontFamily: "'Amiri Quran', serif" }}
                    >
                      {shape.val}
                    </span>
                    <span className="block text-[10px] text-[#475569] dark:text-slate-400 mt-1">
                      {shape.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quranic Sample Word */}
            <button
              type="button"
              onClick={() => speakArabicSample(selectedLetter.sampleWord.arabic)}
              className="w-full rounded-2xl bg-[#0D9469]/[0.06] dark:bg-[#34D399]/[0.09] border border-[#0D9469]/25 dark:border-[#34D399]/25 p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
                  Quranic Word Example
                </p>
                <p className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
                  {selectedLetter.sampleWord.translit}
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {selectedLetter.sampleWord.meaning}
                </p>
              </div>
              <span
                dir="rtl"
                className={`${arabicFontClass} text-3xl text-[#0B132B] dark:text-[#F8FAFC]`}
              >
                {selectedLetter.sampleWord.arabic}
              </span>
            </button>
          </aside>
        </div>
      )}

      {/* TAB 3: INTERACTIVE RECOGNITION QUIZ */}
      {activeTab === 'quiz' && (
        <section className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 sm:p-8 space-y-6">
          {quizFinished ? (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-2xl bg-[#0D9469]/12 dark:bg-[#34D399]/15 text-[#0D9469] dark:text-[#34D399] flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                  {currentLevel.bookLabel} Practice Complete
                </p>
                <h2 className="font-display text-2xl font-bold text-[#0B132B] dark:text-[#F8FAFC] tabular-nums">
                  You scored {quizScore} of {currentLevel.quiz.length}
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 font-prose max-w-md mx-auto">
                  {quizScore / currentLevel.quiz.length >= 0.7
                    ? `Alhamdulillah! ${currentLevel.bookLabel} is now marked complete. Continue gently to the next stage whenever you feel ready.`
                    : 'Every practice step strengthens recognition. Review the reading board once more and try again.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="min-h-[48px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Practice Again</span>
                </button>
                {currentLevel.id < IQRA_LEVELS.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectLevel(currentLevel.id + 1);
                      setActiveTab('lesson');
                    }}
                    className="min-h-[48px] px-6 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Continue to Iqra&apos; {currentLevel.id + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenSurah(1, 1)}
                    className="min-h-[48px] px-6 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Surah Al-Fatihah</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            (() => {
              const q = currentLevel.quiz[quizIndex];
              return (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-slate-400 tabular-nums">
                    <span>
                      {currentLevel.bookLabel} · Question {quizIndex + 1} of{' '}
                      {currentLevel.quiz.length}
                    </span>
                    <span>Score: {quizScore}</span>
                  </div>

                  <div className="space-y-3 text-center">
                    <p className="text-sm font-medium text-[#475569] dark:text-slate-300">
                      {q.promptEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakArabicSample(q.arabic)}
                      className="inline-flex flex-col items-center justify-center px-8 py-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 hover:border-[#0D9469] cursor-pointer"
                    >
                      <span
                        dir="rtl"
                        className={`${arabicFontClass} text-4xl sm:text-5xl text-[#0B132B] dark:text-[#F8FAFC] py-1`}
                      >
                        {q.arabic}
                      </span>
                      <span className="text-[11px] font-medium text-[#0D9469] dark:text-[#34D399] inline-flex items-center gap-1 mt-1">
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Tap to hear hint</span>
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, idx) => {
                      const answered = selectedOption !== null;
                      const isCorrect = idx === q.correctIndex;
                      const isPicked = idx === selectedOption;

                      let btnStyle =
                        'bg-[#FAF8F5] dark:bg-[#0B132B] border-slate-200 dark:border-slate-700 text-[#0B132B] dark:text-[#F8FAFC] hover:border-[#0D9469]';
                      if (answered && isCorrect) {
                        btnStyle =
                          'bg-[#0D9469]/12 dark:bg-[#34D399]/18 border-[#0D9469] dark:border-[#34D399] text-[#0D9469] dark:text-[#34D399]';
                      } else if (answered && isPicked && !isCorrect) {
                        btnStyle =
                          'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-300';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleAnswerQuiz(idx)}
                          className={`min-h-[54px] px-4 py-3 rounded-xl border text-sm font-semibold text-left transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div className="rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed">
                        {q.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuizQuestion}
                        className="min-h-[48px] px-5 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {quizIndex + 1 < currentLevel.quiz.length ? 'Next Question' : 'See Result'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              );
            })()
          )}
        </section>
      )}
    </div>
  );
};
