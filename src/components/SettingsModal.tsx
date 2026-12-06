import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDrive,
  Loader2,
  Moon,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { JUZ_AMMA_SURAHS, SURAHS } from '../data/surahs';
import { downloadSurahsBatch, fetchSurah } from '../services/quranApi';
import { deleteCachedSurah } from '../services/storage';
import { ThemeMode } from '../types/quran';
import { PWAInstallButton } from './PWAControls';

interface SettingsModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  cachedSurahs: number[];
  onRefreshCached: () => Promise<void>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  theme,
  onToggleTheme,
  cachedSurahs,
  onRefreshCached,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [downloadingSurah, setDownloadingSurah] = useState<number | null>(null);
  const [batchProgress, setBatchProgress] = useState<{
    completed: number;
    total: number;
    current: number;
  } | null>(null);

  const cachedSet = useMemo(() => new Set(cachedSurahs), [cachedSurahs]);

  const juzAmmaCachedCount = useMemo(
    () => JUZ_AMMA_SURAHS.filter((s) => cachedSet.has(s.number)).length,
    [cachedSet]
  );

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishMeaning.toLowerCase().includes(q) ||
        s.name.includes(q)
    );
  }, [search]);

  if (!isOpen) return null;

  const handleDownloadSingle = async (surahNumber: number) => {
    setDownloadingSurah(surahNumber);
    try {
      await fetchSurah(surahNumber, true);
      await onRefreshCached();
    } finally {
      setDownloadingSurah(null);
    }
  };

  const handleRemoveSingle = async (surahNumber: number) => {
    await deleteCachedSurah(surahNumber);
    await onRefreshCached();
  };

  const handleDownloadJuzAmma = async () => {
    const missing = JUZ_AMMA_SURAHS.map((s) => s.number).filter((n) => !cachedSet.has(n));
    const targets = missing.length > 0 ? missing : JUZ_AMMA_SURAHS.map((s) => s.number);

    setBatchProgress({ completed: 0, total: targets.length, current: targets[0] });
    try {
      await downloadSurahsBatch(targets, (completed, total, current) => {
        setBatchProgress({ completed, total, current });
      });
      await onRefreshCached();
    } finally {
      setBatchProgress(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Offline Downloads and Settings"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-[#FAF8F5] dark:bg-[#0E1733] border border-slate-200 dark:border-slate-700/80 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white dark:bg-[#101A3A] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              Offline Downloads &amp; Settings
            </h2>
            <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
              {cachedSurahs.length} of 114 Surahs saved locally for 100% offline reading &amp; Hifz
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[48px] min-h-[48px] -mr-2 flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Theme & PWA Install Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
                  Reading Atmosphere
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                  {theme === 'dark'
                    ? 'Tahajjud Night Mode active'
                    : 'Daylight Parchment Mode active'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[#34D399]" />
                    <span>Switch to Daylight</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#0D9469]" />
                    <span>Switch to Tahajjud Night</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
                  Install as App (PWA)
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                  Launch full-screen with offline Surah &amp; Hifz support.
                </p>
              </div>
              <PWAInstallButton alwaysShowGuide />
            </div>
          </div>

          {/* Juz Amma One-Click Offline Bundle */}
          <section className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                  <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                    Juz Amma Offline Pack (Surahs 78–114)
                  </h3>
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
                  {juzAmmaCachedCount} of {JUZ_AMMA_SURAHS.length} Juz Amma Surahs stored locally
                  (Uthmani, Tajweed, English &amp; Bahasa Melayu).
                </p>
              </div>

              <button
                type="button"
                disabled={batchProgress !== null}
                onClick={handleDownloadJuzAmma}
                className="min-h-[48px] px-5 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {batchProgress ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      Downloading ({batchProgress.completed}/{batchProgress.total})
                    </span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>
                      {juzAmmaCachedCount === JUZ_AMMA_SURAHS.length
                        ? 'Refresh Juz Amma'
                        : 'Download All Juz Amma'}
                    </span>
                  </>
                )}
              </button>
            </div>

            {batchProgress && (
              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D9469] dark:bg-[#34D399] transition-all duration-200"
                    style={{
                      width: `${Math.round((batchProgress.completed / batchProgress.total) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
                  Caching Surah #{batchProgress.current}...
                </p>
              </div>
            )}
          </section>

          {/* Individual Surah Offline Downloads */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Individual Surahs
              </h3>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter Surahs..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700 text-xs text-[#0B132B] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {filteredSurahs.map((surah) => {
                const isCached = cachedSet.has(surah.number);
                const isDownloading = downloadingSurah === surah.number;

                return (
                  <div
                    key={surah.number}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] truncate">
                        {surah.number}. {surah.englishName}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-slate-400">
                        {surah.numberOfAyahs} Ayahs · Juz {surah.juz}
                      </p>
                    </div>

                    {isCached ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9469] dark:text-[#34D399]">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Offline</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSingle(surah.number)}
                          aria-label={`Remove offline cache for ${surah.englishName}`}
                          className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isDownloading || batchProgress !== null}
                        onClick={() => handleDownloadSingle(surah.number)}
                        className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5 text-[#0D9469] dark:text-[#34D399]" />
                        )}
                        <span>{isDownloading ? 'Saving...' : 'Download'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <p className="pt-2 text-center text-xs text-[#475569] dark:text-slate-400">
            Developed by Buditech Solution
          </p>
        </div>
      </div>
    </div>
  );
};
