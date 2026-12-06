import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { SURAHS } from '../data/surahs';
import { SurahMeta } from '../types/quran';

interface SurahDrawerProps {
  isOpen: boolean;
  currentSurahNumber: number;
  cachedSurahs: number[];
  initialFilterJuzAmma?: boolean;
  onClose: () => void;
  onSelectSurah: (surahNumber: number) => void;
}

export const SurahDrawer: React.FC<SurahDrawerProps> = ({
  isOpen,
  currentSurahNumber,
  cachedSurahs,
  initialFilterJuzAmma = false,
  onClose,
  onSelectSurah,
}) => {
  const [query, setQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [juzFilter, setJuzFilter] = useState<number | 'all'>(initialFilterJuzAmma ? 30 : 'all');

  React.useEffect(() => {
    if (isOpen && initialFilterJuzAmma) {
      setJuzFilter(30);
    } else if (isOpen && !initialFilterJuzAmma) {
      setJuzFilter('all');
    }
  }, [isOpen, initialFilterJuzAmma]);

  const cachedSet = useMemo(() => new Set(cachedSurahs), [cachedSurahs]);

  const filteredSurahs = useMemo<SurahMeta[]>(() => {
    const q = query.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) return false;
      if (juzFilter !== 'all' && s.juz !== juzFilter) return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishMeaning.toLowerCase().includes(q) ||
        s.malayMeaning.toLowerCase().includes(q) ||
        s.name.includes(q)
      );
    });
  }, [query, revelationFilter, juzFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Select Surah or Juz">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-md bg-[#FAF8F5] dark:bg-[#0B132B] h-full shadow-2xl flex flex-col border-r border-slate-200 dark:border-slate-800">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white dark:bg-[#101A3A] border-b border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Surah &amp; Juz Index
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                114 Surahs · Instant offline lookup
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Surah drawer"
              className="min-w-[48px] min-h-[48px] -mr-2 flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Surah name, number, or meaning..."
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399]"
            />
          </div>

          {/* Revelation Type & Juz Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0B132B] p-1 border border-slate-200/60 dark:border-slate-800">
              {(['all', 'Meccan', 'Medinan'] as const).map((rev) => (
                <button
                  key={rev}
                  type="button"
                  onClick={() => setRevelationFilter(rev)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    revelationFilter === rev
                      ? 'bg-white dark:bg-[#101A3A] text-[#0B132B] dark:text-[#F8FAFC] shadow-xs'
                      : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
                  }`}
                >
                  {rev === 'all' ? 'All' : rev}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by Juz"
              value={juzFilter}
              onChange={(e) =>
                setJuzFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="min-h-[46px] px-3 rounded-xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
            >
              <option value="all">All 30 Juz</option>
              <option value="30">Juz 30 (Juz Amma)</option>
              {Array.from({ length: 29 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  Juz {j}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Scrollable Surah List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/60 dark:divide-slate-800/70">
          {filteredSurahs.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-[#475569] dark:text-slate-400">
              No Surahs match &ldquo;{query}&rdquo;. Try clearing your filter.
            </div>
          ) : (
            filteredSurahs.map((surah) => {
              const isSelected = surah.number === currentSurahNumber;
              const isCached = cachedSet.has(surah.number);
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => {
                    onSelectSurah(surah.number);
                    onClose();
                  }}
                  className={`w-full min-h-[68px] px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0D9469]/10 dark:bg-[#34D399]/12'
                      : 'hover:bg-white dark:hover:bg-[#101A3A]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold tabular-nums shrink-0 ${
                        isSelected
                          ? 'bg-[#0D9469] dark:bg-[#34D399] text-white dark:text-[#0B132B]'
                          : 'bg-slate-200/70 dark:bg-slate-800 text-[#0B132B] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-[#0B132B] dark:text-[#F8FAFC] truncate">
                          {surah.englishName}
                        </span>
                        {isCached && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#0D9469] dark:text-[#34D399] shrink-0"
                            aria-label="Available offline"
                          />
                        )}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-400 truncate">
                        {surah.englishMeaning} · {surah.numberOfAyahs} Ayahs · Juz {surah.juz}
                      </p>
                    </div>
                  </div>

                  <span
                    dir="rtl"
                    className="text-xl text-[#0B132B] dark:text-[#F8FAFC] shrink-0"
                    style={{ fontFamily: "'Amiri Quran', serif" }}
                  >
                    {surah.name}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
