import React, { useEffect, useState } from 'react';
import { Feather, Play, Repeat, X } from 'lucide-react';
import { getSurahMeta } from '../data/surahs';
import { fetchWordByWord } from '../services/quranApi';
import { AyahData, WordItem } from '../types/quran';

interface WordInspectorSheetProps {
  surahNumber: number;
  ayah: AyahData | null;
  onClose: () => void;
  onPlayAyah: (ayahNumber: number) => void;
  onPracticeHifz: (surahNumber: number, ayahNumber: number) => void;
  onReflectAyah: (surahNumber: number, ayahNumber: number) => void;
}

export const WordInspectorSheet: React.FC<WordInspectorSheetProps> = ({
  surahNumber,
  ayah,
  onClose,
  onPlayAyah,
  onPracticeHifz,
  onReflectAyah,
}) => {
  const [words, setWords] = useState<WordItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ayah) return;
    let active = true;
    setLoading(true);
    fetchWordByWord(surahNumber, ayah.numberInSurah, ayah.textUthmani, ayah.transliteration)
      .then((list) => {
        if (active) setWords(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [surahNumber, ayah]);

  if (!ayah) return null;

  const surah = getSurahMeta(surahNumber);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Word-by-Word Ayah Inspector"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-t-3xl bg-[#FAF8F5] dark:bg-[#0E1733] border-t border-slate-200 dark:border-slate-700/80 shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 py-3 flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              Word-by-Word Inspector
            </p>
            <h3 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              {surah.englishName} · Ayah {ayah.numberInSurah}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Word Inspector"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Word-by-Word Grid (RTL reading order) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-slate-200/60 dark:bg-slate-800/70 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {words.map((w) => (
                <div
                  key={w.position}
                  className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 flex flex-col items-center justify-between text-center gap-2"
                >
                  <span
                    dir="rtl"
                    className="quran-text-amiri text-[26px] text-[#0B132B] dark:text-[#F8FAFC] py-1"
                  >
                    {w.arabic}
                  </span>
                  <div dir="ltr" className="space-y-0.5 w-full">
                    {w.transliteration && (
                      <p className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                        {w.transliteration}
                      </p>
                    )}
                    <p className="text-xs text-[#475569] dark:text-slate-300 font-prose leading-snug">
                      {w.meaning}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Contextual Translations */}
          <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 space-y-2 font-prose">
            <p className="text-sm text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
              {ayah.translationEn}
            </p>
            {ayah.translationMs && (
              <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                {ayah.translationMs}
              </p>
            )}
          </div>
        </div>

        {/* Pinned Action Bar */}
        <div className="px-5 py-4 bg-white dark:bg-[#101A3A] border-t border-slate-200/80 dark:border-slate-800 pb-safe flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onPlayAyah(ayah.numberInSurah)}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>Play Ayah</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPracticeHifz(surahNumber, ayah.numberInSurah);
            }}
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Repeat className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Memorize</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onReflectAyah(surahNumber, ayah.numberInSurah);
            }}
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Feather className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Reflect</span>
          </button>
        </div>
      </div>
    </div>
  );
};
