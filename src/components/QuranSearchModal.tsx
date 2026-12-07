import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Feather, Search, WifiOff, X } from 'lucide-react';
import { SURAHS, getSurahMeta } from '../data/surahs';
import { searchQuranVerses } from '../services/quranApi';
import { QuranSearchMatch, SearchScope } from '../types/quran';

interface QuranSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAyah: (surahNumber: number, ayahNumber: number) => void;
  onReflectAyah: (surahNumber: number, ayahNumber: number) => void;
}

const QUICK_SEARCHES: { label: string; query: string; scope: SearchScope }[] = [
  { label: 'Ayatul Kursi (2:255)', query: '2:255', scope: 'en' },
  { label: 'mercy', query: 'mercy', scope: 'en' },
  { label: 'patience', query: 'patience', scope: 'en' },
  { label: 'sabar (Melayu)', query: 'sabar', scope: 'ms' },
  { label: 'رحمة (Arabic)', query: 'رحمة', scope: 'ar' },
];

function parseDirectReference(input: string): { surahNumber: number; ayahNumber: number } | null {
  const trimmed = input.trim();
  const colonMatch = trimmed.match(/^(\d{1,3})\s*[:.\-\s]\s*(\d{1,3})$/);
  if (colonMatch) {
    const surahNum = Number(colonMatch[1]);
    const ayahNum = Number(colonMatch[2]);
    if (surahNum >= 1 && surahNum <= 114) {
      const meta = getSurahMeta(surahNum);
      if (ayahNum >= 1 && ayahNum <= meta.numberOfAyahs) {
        return { surahNumber: surahNum, ayahNumber: ayahNum };
      }
    }
  }
  return null;
}

function renderHighlightedSnippet(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q || q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark
          key={idx}
          className="rounded bg-[#0D9469]/18 dark:bg-[#34D399]/25 text-[#0B132B] dark:text-[#F8FAFC] px-0.5 font-semibold"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  } catch {
    return text;
  }
}

export const QuranSearchModal: React.FC<QuranSearchModalProps> = ({
  isOpen,
  onClose,
  onOpenAyah,
  onReflectAyah,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('en');
  const [results, setResults] = useState<QuranSearchMatch[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const directRef = useMemo(() => parseDirectReference(query), [query]);

  const matchingSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || directRef) return [];
    return SURAHS.filter(
      (s) =>
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishMeaning.toLowerCase().includes(q) ||
        s.malayMeaning.toLowerCase().includes(q) ||
        s.name.includes(q)
    ).slice(0, 4);
  }, [query, directRef]);

  // Debounced Quran-wide verse search
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2 || directRef) {
      setResults([]);
      setTotalCount(0);
      setError(null);
      setHasSearched(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      searchQuranVerses(trimmed, scope)
        .then((res) => {
          if (cancelled) return;
          setResults(res.matches);
          setTotalCount(res.total);
          setOfflineFallback(Boolean(res.offlineFallback));
          setHasSearched(true);
        })
        .catch((err) => {
          if (cancelled) return;
          setResults([]);
          setTotalCount(0);
          setError(
            err instanceof Error
              ? err.message
              : 'Could not search right now. Check your internet connection.'
          );
          setHasSearched(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 360);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, query, scope, directRef]);

  if (!isOpen) return null;

  const handleJumpRead = (surahNum: number, ayahNum: number) => {
    onClose();
    onOpenAyah(surahNum, ayahNum);
  };

  const handleJumpReflect = (surahNum: number, ayahNum: number) => {
    onClose();
    onReflectAyah(surahNum, ayahNum);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-6 sm:pt-14"
      role="dialog"
      aria-modal="true"
      aria-label="Search Al-Quran"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#FAF8F5] dark:bg-[#0E1733] border border-slate-200 dark:border-slate-700/80 shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Bar + Scope Selector */}
        <div className="p-4 sm:p-5 bg-white dark:bg-[#101A3A] border-b border-slate-200/80 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#0D9469] dark:text-[#34D399] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                dir={scope === 'ar' ? 'rtl' : 'ltr'}
                placeholder={
                  scope === 'ar'
                    ? 'ابحث في القرآن الكريم...'
                    : scope === 'ms'
                      ? 'Cari kata kunci (cth: sabar, rahmat) atau 2:255...'
                      : 'Search keyword (e.g., mercy, patience) or Surah:Ayah (2:255)...'
                }
                className={`w-full min-h-[48px] rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399] ${
                  scope === 'ar' ? 'pr-4 pl-10 text-right' : 'pl-10 pr-10'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Quran search"
              className="min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1 border border-slate-200/60 dark:border-slate-800">
              {(
                [
                  { id: 'en', label: 'English' },
                  { id: 'ms', label: 'Bahasa Melayu' },
                  { id: 'ar', label: 'العربية' },
                ] as { id: SearchScope; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    scope === tab.id
                      ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                      : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-[#475569] dark:text-slate-400 hidden sm:inline">
              All 114 Surahs · Press Esc to close
            </span>
          </div>
        </div>

        {/* Results Surface */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Empty State with Quick Examples */}
          {!query.trim() && (
            <div className="py-6 space-y-4 text-center">
              <div className="space-y-1">
                <p className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  Search Across the Entire Al-Quran
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 max-w-md mx-auto">
                  Enter any word in English, Bahasa Melayu, or Arabic — or jump directly to a verse like <span className="font-semibold">2:255</span> or a Surah name.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {QUICK_SEARCHES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setScope(item.scope);
                      setQuery(item.query);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Direct Surah:Ayah Jump Card */}
          {directRef && (
            <div className="rounded-2xl bg-[#0D9469]/[0.07] dark:bg-[#34D399]/[0.1] border border-[#0D9469]/30 dark:border-[#34D399]/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                  Direct Verse Reference
                </p>
                <p className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  Surah {getSurahMeta(directRef.surahNumber).englishName} ({directRef.surahNumber}:{directRef.ayahNumber})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleJumpRead(directRef.surahNumber, directRef.ayahNumber)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open in Read</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpReflect(directRef.surahNumber, directRef.ayahNumber)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5 text-[#0D9469] dark:text-[#34D399]" />
                  <span>Reflect</span>
                </button>
              </div>
            </div>
          )}

          {/* Matching Surahs Quick Jump */}
          {matchingSurahs.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400 px-1">
                Matching Surahs
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchingSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => handleJumpRead(s.number, 1)}
                    className="min-h-[56px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 hover:border-[#0D9469] dark:hover:border-[#34D399] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] truncate">
                        {s.number}. {s.englishName}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-slate-400 truncate">
                        {s.englishMeaning} · {s.numberOfAyahs} Ayahs
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0D9469] dark:text-[#34D399] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="space-y-3 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/70 dark:border-slate-800 p-4 space-y-2"
                >
                  <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 text-center space-y-2">
              <WifiOff className="w-6 h-6 text-amber-600 dark:text-amber-400 mx-auto" />
              <p className="text-sm text-[#475569] dark:text-slate-300">{error}</p>
            </div>
          )}

          {/* Verse Match Results */}
          {!loading && !error && hasSearched && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-xs font-medium text-[#475569] dark:text-slate-400 tabular-nums">
                  {totalCount === 0
                    ? `No verses found for "${query.trim()}"`
                    : `Showing ${results.length} of ${totalCount} matching ${totalCount === 1 ? 'verse' : 'verses'}`}
                </p>
                {offlineFallback && (
                  <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    Offline cache results
                  </span>
                )}
              </div>

              {results.map((match) => {
                const surah = getSurahMeta(match.surahNumber);
                return (
                  <article
                    key={`${match.surahNumber}:${match.ayahNumber}-${match.globalNumber}`}
                    className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0D9469] dark:text-[#34D399] tabular-nums">
                        {surah.englishName} ({match.surahNumber}:{match.ayahNumber})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleJumpRead(match.surahNumber, match.ayahNumber)}
                          className="min-h-[36px] px-3 rounded-lg bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-xs font-semibold text-[#0D9469] dark:text-[#34D399] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Read</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleJumpReflect(match.surahNumber, match.ayahNumber)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] text-xs font-medium text-[#475569] dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Feather className="w-3.5 h-3.5" />
                          <span>Reflect</span>
                        </button>
                      </div>
                    </div>

                    <p
                      dir={match.scope === 'ar' ? 'rtl' : 'ltr'}
                      className={
                        match.scope === 'ar'
                          ? 'quran-text-amiri text-right text-2xl text-[#0B132B] dark:text-[#F8FAFC] leading-loose'
                          : 'text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed'
                      }
                    >
                      {renderHighlightedSnippet(match.text, query)}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
