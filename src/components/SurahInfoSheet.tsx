import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, RefreshCw, WifiOff, X } from 'lucide-react';
import { getSurahMeta } from '../data/surahs';
import { fetchSurahInfo } from '../services/quranApi';
import { SurahInfoData } from '../types/quran';

interface SurahInfoSheetProps {
  surahNumber: number;
  isOpen: boolean;
  onClose: () => void;
}

const BRIEF_SECTION_LIMIT = 3;
const BRIEF_PARAGRAPH_LIMIT = 2;

export const SurahInfoSheet: React.FC<SurahInfoSheetProps> = ({
  surahNumber,
  isOpen,
  onClose,
}) => {
  const [info, setInfo] = useState<SurahInfoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const surah = getSurahMeta(surahNumber);

  const loadInfo = useCallback(() => {
    setLoading(true);
    setError(false);
    fetchSurahInfo(surahNumber)
      .then((data) => {
        setInfo(data);
      })
      .catch(() => {
        setInfo(null);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [surahNumber]);

  useEffect(() => {
    if (!isOpen) return;
    setShowFull(false);
    loadInfo();
  }, [isOpen, loadInfo]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasMoreContent = Boolean(
    info &&
      (info.sections.length > BRIEF_SECTION_LIMIT ||
        info.sections
          .slice(0, BRIEF_SECTION_LIMIT)
          .some((sec) => sec.paragraphs.length > BRIEF_PARAGRAPH_LIMIT))
  );

  const visibleSections = info
    ? showFull
      ? info.sections
      : info.sections.slice(0, BRIEF_SECTION_LIMIT).map((sec) => ({
          ...sec,
          paragraphs: sec.paragraphs.slice(0, BRIEF_PARAGRAPH_LIMIT),
        }))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Brief explanation of Surah ${surah.englishName}`}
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
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              Surah Overview · {surah.revelationType} · {surah.numberOfAyahs} Ayahs · Juz {surah.juz}
            </p>
            <h3 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC] truncate">
              {surah.number}. {surah.englishName} — {surah.englishMeaning}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Surah Overview"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Compact Surah Identity Banner */}
          <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Meaning: <span className="font-semibold text-[#0B132B] dark:text-[#F8FAFC]">{surah.englishMeaning}</span>
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Bahasa Melayu: <span className="font-medium text-[#0B132B] dark:text-[#F8FAFC]">{surah.malayMeaning}</span>
              </p>
            </div>
            <span
              dir="rtl"
              className="text-2xl sm:text-3xl text-[#0D9469] dark:text-[#34D399] shrink-0"
              style={{ fontFamily: "'Amiri Quran', serif" }}
            >
              سورة {surah.name}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/70 dark:border-slate-800 p-4 space-y-2.5">
                <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="space-y-2.5 px-1">
                <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ) : error || !info ? (
            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 text-center space-y-3">
              <WifiOff className="w-7 h-7 text-amber-600 dark:text-amber-400 mx-auto" />
              <p className="text-sm text-[#475569] dark:text-slate-300 max-w-md mx-auto">
                The overview for Surah {surah.englishName} needs an internet connection the first time it is opened. Once loaded, it is cached automatically for offline reading.
              </p>
              <button
                type="button"
                onClick={loadInfo}
                className="min-h-[44px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Highlighted Brief Summary */}
              {info.shortText && (
                <div className="rounded-2xl bg-[#0D9469]/[0.06] dark:bg-[#34D399]/[0.08] border border-[#0D9469]/25 dark:border-[#34D399]/25 p-4 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Brief Summary</span>
                  </div>
                  <p className="text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
                    {info.shortText}
                  </p>
                </div>
              )}

              {/* Structured Explanation Sections */}
              {visibleSections.length > 0 && (
                <div className="space-y-4">
                  {visibleSections.map((section, idx) => (
                    <section
                      key={`${section.heading || 'sec'}-${idx}`}
                      className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 sm:p-5 space-y-2.5"
                    >
                      {section.heading && (
                        <h4 className="font-display text-sm font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                          {section.heading}
                        </h4>
                      )}
                      <div className="space-y-2.5 font-prose text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        {section.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}

              {/* Expand / Collapse Toggle */}
              {hasMoreContent && (
                <button
                  type="button"
                  onClick={() => setShowFull((v) => !v)}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101A3A] hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-semibold text-[#0D9469] dark:text-[#34D399] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {showFull ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Show Brief Overview</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>Read Full Introduction</span>
                    </>
                  )}
                </button>
              )}

              {/* Source Attribution */}
              <p className="text-[11px] text-[#475569] dark:text-slate-400 text-center pb-2">
                Source: {info.source}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
