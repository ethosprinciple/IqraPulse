import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Search, Trash2, X } from 'lucide-react';
import { SURAHS, getSurahMeta } from '../data/surahs';
import { SurahMeta } from '../types/quran';

interface SurahDrawerProps {
  isOpen: boolean;
  currentSurahNumber: number;
  cachedSurahs: number[];
  bookmarks: string[];
  initialFilterJuzAmma?: boolean;
  initialTab?: 'surahs' | 'bookmarks';
  onClose: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onSelectAyah: (surahNumber: number, ayahNumber: number) => void;
  onRemoveBookmark: (key: string) => void;
}

export const SurahDrawer: React.FC<SurahDrawerProps> = ({
  isOpen,
  currentSurahNumber,
  cachedSurahs,
  bookmarks,
  initialFilterJuzAmma = false,
  initialTab = 'surahs',
  onClose,
  onSelectSurah,
  onSelectAyah,
  onRemoveBookmark,
}) => {
  const [activeTab, setActiveTab] = useState<'surahs' | 'bookmarks'>(initialTab);
  const [query, setQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [juzFilter, setJuzFilter] = useState<number | 'all'>(initialFilterJuzAmma ? 30 : 'all');

  React.useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    if (initialFilterJuzAmma) {
      setJuzFilter(30);
    } else {
      setJuzFilter('all');
    }
  }, [isOpen, initialFilterJuzAmma, initialTab]);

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

  const parsedBookmarks = useMemo(() => {
    return bookmarks
      .map((key) => {
        const [sStr, aStr] = key.split(':');
        const surahNumber = Number(sStr);
        const ayahNumber = Number(aStr);
        if (!Number.isFinite(surahNumber) || !Number.isFinite(ayahNumber)) return null;
        if (surahNumber < 1 || surahNumber > 114) return null;
        const meta = getSurahMeta(surahNumber);
        return { key, surahNumber, ayahNumber, meta };
      })
      .filter((item): item is { key: string; surahNumber: number; ayahNumber: number; meta: SurahMeta } =>
        Boolean(item)
      );
  }, [bookmarks]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Select Surah, Juz, or Bookmark">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-md bg-[#FAF8F5] dark:bg-[#0B132B] h-full shadow-2xl flex flex-col border-r border-slate-200 dark:border-slate-800">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white dark:bg-[#101A3A] border-b border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                {activeTab === 'bookmarks' ? 'Saved Bookmarks' : 'Surah & Juz Index'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {activeTab === 'bookmarks'
                  ? `${parsedBookmarks.length} saved ${parsedBookmarks.length === 1 ? 'verse' : 'verses'} on this device`
                  : '114 Surahs · Instant offline lookup'}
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

          {/* Primary Tab Switcher: Surahs vs Bookmarks */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B132B] border border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('surahs')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'surahs'
                  ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
              }`}
            >
              Surahs (114)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookmarks')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'bookmarks'
                  ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Bookmarks ({parsedBookmarks.length})</span>
            </button>
          </div>

          {activeTab === 'surahs' && (
            <>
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
            </>
          )}
        </div>

        {/* Scrollable Content */}
        {activeTab === 'surahs' ? (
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
        ) : (
          <div className="flex-1 overflow-y-auto divide-y divide-slate-200/60 dark:divide-slate-800/70">
            {parsedBookmarks.length === 0 ? (
              <div className="py-14 px-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0D9469]/10 dark:bg-[#34D399]/15 text-[#0D9469] dark:text-[#34D399] flex items-center justify-center mx-auto">
                  <Bookmark className="w-5 h-5" />
                </div>
                <p className="font-display text-base font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
                  No bookmarks saved yet
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Tap the bookmark icon on any Ayah while reading to save favorite verses for instant return.
                </p>
              </div>
            ) : (
              parsedBookmarks.map(({ key, surahNumber, ayahNumber, meta }) => (
                <div
                  key={key}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-white dark:hover:bg-[#101A3A] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAyah(surahNumber, ayahNumber);
                      onClose();
                    }}
                    className="flex-1 min-h-[52px] flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#0D9469]/12 dark:bg-[#34D399]/15 text-[#0D9469] dark:text-[#34D399] flex items-center justify-center shrink-0">
                      <Bookmark className="w-4 h-4 fill-current" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] truncate">
                        {meta.englishName} · Ayah {ayahNumber}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-slate-400 truncate tabular-nums">
                        {surahNumber}:{ayahNumber} · {meta.revelationType} · Juz {meta.juz}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      dir="rtl"
                      className="text-lg text-[#475569] dark:text-slate-300 hidden sm:inline"
                      style={{ fontFamily: "'Amiri Quran', serif" }}
                    >
                      {meta.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(key)}
                      aria-label={`Remove bookmark ${surahNumber}:${ayahNumber}`}
                      className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
