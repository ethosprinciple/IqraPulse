import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  FileText,
  Pause,
  Play,
  Search,
  Trash2,
} from 'lucide-react';
import { SURAHS, getSurahMeta } from '../data/surahs';
import { fetchAyahTafsir, fetchSurah, getAyahAudioUrl } from '../services/quranApi';
import { AyahData, ReaderSettings, TadabburEntry, TafsirData } from '../types/quran';
import { RubElHizbAccent } from './IslamicDecor';

interface ReflectViewProps {
  initialSurahNumber: number;
  initialAyahNumber: number;
  settings: ReaderSettings;
  entries: TadabburEntry[];
  onSaveEntry: (entry: TadabburEntry) => void;
  onDeleteEntry: (id: string) => void;
  onSurahLoaded: (surahNumber: number) => void;
}

const LIFE_THEMES = ['Sabr', 'Shukr', 'Tawakkul', 'Family', 'Rahmah', 'Guidance'];

export const ReflectView: React.FC<ReflectViewProps> = ({
  initialSurahNumber,
  initialAyahNumber,
  settings,
  entries,
  onSaveEntry,
  onDeleteEntry,
  onSurahLoaded,
}) => {
  const [surahNumber, setSurahNumber] = useState(initialSurahNumber || 94);
  const [ayahNumber, setAyahNumber] = useState(initialAyahNumber || 5);
  const surahMeta = getSurahMeta(surahNumber);

  const [ayahData, setAyahData] = useState<AyahData | null>(null);
  const [loadingAyah, setLoadingAyah] = useState(true);

  // Collapsible Scholarly Tafsir
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [tafsirSource, setTafsirSource] = useState<'ibnKathir' | 'maarif'>('ibnKathir');
  const [tafsir, setTafsir] = useState<TafsirData | null>(null);
  const [loadingTafsir, setLoadingTafsir] = useState(false);

  // Guided Prompts & Note Editor
  const [editingId, setEditingId] = useState<string | null>(null);
  const [coreMessage, setCoreMessage] = useState('');
  const [divineAttribute, setDivineAttribute] = useState('');
  const [dailyAction, setDailyAction] = useState('');
  const [freeNotes, setFreeNotes] = useState('');
  const [selectedThemes, setSelectedThemes] = useState<string[]>(['Sabr']);
  const [savedToast, setSavedToast] = useState(false);

  // Saved Notebook Filter
  const [themeFilter, setThemeFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Audio playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setSurahNumber(initialSurahNumber || 94);
    setAyahNumber(initialAyahNumber || 5);
  }, [initialSurahNumber, initialAyahNumber]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Load selected Ayah from Surah bundle
  useEffect(() => {
    let active = true;
    setLoadingAyah(true);
    setTafsir(null);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }

    fetchSurah(surahNumber)
      .then((bundle) => {
        if (!active) return;
        onSurahLoaded(surahNumber);
        const found =
          bundle.ayahs.find((a) => a.numberInSurah === ayahNumber) || bundle.ayahs[0] || null;
        setAyahData(found);
      })
      .catch(() => {
        if (active) setAyahData(null);
      })
      .finally(() => {
        if (active) setLoadingAyah(false);
      });

    return () => {
      active = false;
    };
  }, [surahNumber, ayahNumber, onSurahLoaded]);

  // Load Tafsir lazily only when expanded
  const handleToggleTafsir = useCallback(() => {
    const nextOpen = !tafsirOpen;
    setTafsirOpen(nextOpen);
    if (nextOpen && !tafsir && !loadingTafsir) {
      setLoadingTafsir(true);
      fetchAyahTafsir(surahNumber, ayahNumber)
        .then((data) => setTafsir(data))
        .finally(() => setLoadingTafsir(false));
    }
  }, [tafsirOpen, tafsir, loadingTafsir, surahNumber, ayahNumber]);

  const toggleAudio = () => {
    if (!ayahData) return;
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    const url = getAyahAudioUrl(settings.reciter, ayahData.globalNumber);
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = url;
    audioRef.current.onended = () => setIsPlaying(false);
    audioRef.current.onerror = () => setIsPlaying(false);
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const toggleTheme = (theme: string) => {
    setSelectedThemes((prev) =>
      prev.includes(theme) ? prev.filter((t) => t !== theme) : [...prev, theme]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !coreMessage.trim() &&
      !divineAttribute.trim() &&
      !dailyAction.trim() &&
      !freeNotes.trim()
    ) {
      return;
    }

    const now = Date.now();
    const entry: TadabburEntry = {
      id: editingId || `td-${now}`,
      surahNumber,
      ayahNumber,
      coreMessage: coreMessage.trim(),
      divineAttribute: divineAttribute.trim(),
      dailyAction: dailyAction.trim(),
      freeNotes: freeNotes.trim(),
      themes: selectedThemes.length ? selectedThemes : ['Guidance'],
      createdAt: editingId
        ? entries.find((item) => item.id === editingId)?.createdAt || now
        : now,
      updatedAt: now,
    };

    onSaveEntry(entry);
    setEditingId(null);
    setCoreMessage('');
    setDivineAttribute('');
    setDailyAction('');
    setFreeNotes('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const handleEditEntry = (entry: TadabburEntry) => {
    setSurahNumber(entry.surahNumber);
    setAyahNumber(entry.ayahNumber);
    setEditingId(entry.id);
    setCoreMessage(entry.coreMessage);
    setDivineAttribute(entry.divineAttribute);
    setDailyAction(entry.dailyAction);
    setFreeNotes(entry.freeNotes);
    setSelectedThemes(entry.themes);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportMarkdown = () => {
    const lines = [
      '# IqraPulse — Tadabbur Reflection Journal',
      `Exported on ${new Date().toLocaleDateString()}`,
      '',
    ];
    entries.forEach((entry) => {
      const s = getSurahMeta(entry.surahNumber);
      lines.push(`## ${s.englishName} (${entry.surahNumber}:${entry.ayahNumber})`);
      lines.push(`*Themes: ${entry.themes.join(', ')} · Date: ${new Date(entry.updatedAt).toLocaleDateString()}*`);
      lines.push('');
      if (entry.coreMessage) lines.push(`- **Core Message:** ${entry.coreMessage}`);
      if (entry.divineAttribute) lines.push(`- **Divine Attribute:** ${entry.divineAttribute}`);
      if (entry.dailyAction) lines.push(`- **Daily Action:** ${entry.dailyAction}`);
      if (entry.freeNotes) {
        lines.push('');
        lines.push(entry.freeNotes);
      }
      lines.push('\n---\n');
    });
    triggerDownload(lines.join('\n'), 'iqrapulse-tadabbur-journal.md', 'text/markdown;charset=utf-8');
  };

  const exportJson = () => {
    const payload = {
      app: 'IqraPulse',
      exportedAt: new Date().toISOString(),
      entries,
    };
    triggerDownload(
      JSON.stringify(payload, null, 2),
      'iqrapulse-tadabbur-backup.json',
      'application/json'
    );
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (themeFilter !== 'All' && !entry.themes.includes(themeFilter)) return false;
      if (!q) return true;
      const s = getSurahMeta(entry.surahNumber);
      return (
        `${entry.surahNumber}:${entry.ayahNumber}`.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        entry.coreMessage.toLowerCase().includes(q) ||
        entry.divineAttribute.toLowerCase().includes(q) ||
        entry.dailyAction.toLowerCase().includes(q) ||
        entry.freeNotes.toLowerCase().includes(q)
      );
    });
  }, [entries, themeFilter, searchQuery]);

  const arabicFontClass =
    settings.arabicFont === 'scheherazade' ? 'quran-text-scheherazade' : 'quran-text-amiri';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
            Reflect · Tadabbur Journal
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
            Contemplative Verse Study
          </h1>
          <p className="text-sm text-[#475569] dark:text-slate-400">
            Pause on a single Ayah, explore scholarly Tafsir, and record actionable reflections.
          </p>
        </div>

        {/* One-Click Backup Export Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={exportMarkdown}
            className="min-h-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101A3A] hover:border-[#0D9469] text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Export .md</span>
          </button>
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={exportJson}
            className="min-h-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101A3A] hover:border-[#0D9469] text-xs font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Backup .json</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Focused Verse Study + Guided Prompts Editor (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Focused Verse Study Card */}
          <section className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-5">
            {/* Verse Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select Surah for reflection"
                  value={surahNumber}
                  onChange={(e) => {
                    setSurahNumber(Number(e.target.value));
                    setAyahNumber(1);
                    setTafsirOpen(false);
                  }}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {SURAHS.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.englishName}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select Ayah for reflection"
                  value={ayahNumber}
                  onChange={(e) => {
                    setAyahNumber(Number(e.target.value));
                    setTafsirOpen(false);
                  }}
                  className="min-h-[48px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm font-semibold tabular-nums text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {Array.from({ length: surahMeta.numberOfAyahs }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Ayah {n}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={!ayahData}
                onClick={toggleAudio}
                className="min-h-[48px] px-4 rounded-xl bg-[#0D9469]/12 hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:hover:bg-[#34D399]/25 text-sm font-semibold text-[#0D9469] dark:text-[#34D399] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-40"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Listen'}</span>
              </button>
            </div>

            {/* Sacred Verse Text */}
            {loadingAyah ? (
              <div className="space-y-3 py-4 animate-pulse">
                <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : ayahData ? (
              <div className="space-y-4">
                <p
                  dir="rtl"
                  className={`${arabicFontClass} text-right text-[#0B132B] dark:text-[#F8FAFC] py-2`}
                  style={{ fontSize: `${Math.max(28, settings.arabicFontSize)}px` }}
                >
                  {ayahData.textUthmani}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 font-prose">
                  <p className="text-base text-[#0B132B] dark:text-[#F8FAFC] leading-relaxed">
                    {ayahData.translationEn}
                  </p>
                  {ayahData.translationMs && (
                    <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {ayahData.translationMs}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#475569] dark:text-slate-400 py-4">
                Connect online or download Surah {surahMeta.englishName} in Offline &amp; Settings to view this verse.
              </p>
            )}

            {/* Collapsible Scholarly Tafsir */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleToggleTafsir}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                  <span>Scholarly Tafsir (Ibn Kathir &amp; Ma&apos;arif al-Qur&apos;an)</span>
                </span>
                {tafsirOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {tafsirOpen && (
                <div className="mt-3 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 p-4 space-y-3">
                  <div className="inline-flex flex-wrap rounded-xl bg-slate-200/70 dark:bg-[#101A3A] p-1">
                    <button
                      type="button"
                      onClick={() => setTafsirSource('ibnKathir')}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                        tafsirSource === 'ibnKathir'
                          ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399]'
                          : 'text-[#475569] dark:text-slate-400'
                      }`}
                    >
                      Ibn Kathir (English)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTafsirSource('maarif')}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                        tafsirSource === 'maarif'
                          ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399]'
                          : 'text-[#475569] dark:text-slate-400'
                      }`}
                    >
                      Ma&apos;arif al-Qur&apos;an (English)
                    </button>
                  </div>

                  {loadingTafsir ? (
                    <div className="space-y-2 animate-pulse py-2">
                      <div className="h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3.5 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                  ) : tafsirSource === 'ibnKathir' ? (
                    <div className="text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed max-h-64 overflow-y-auto whitespace-pre-line pr-1">
                      {tafsir?.ibnKathirEn ||
                        "Tafsir Ibn Kathir could not be fetched for this Ayah right now. Try switching to Ma'arif al-Qur'an or reconnecting."}
                    </div>
                  ) : (
                    <div className="text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed max-h-64 overflow-y-auto whitespace-pre-line pr-1">
                      {tafsir?.maarifAlQuranEn ||
                        "Tafsir Ma'arif al-Qur'an could not be fetched for this Ayah right now. Try switching to Ibn Kathir or reconnecting."}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 3 Guided Tadabbur Prompts + Personal Notebook Form */}
          <form
            onSubmit={handleSave}
            className="rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                  {editingId ? 'Edit Reflection' : 'Guided Tadabbur Prompts'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  Tagged automatically to {surahMeta.englishName} ({surahNumber}:{ayahNumber})
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setCoreMessage('');
                    setDivineAttribute('');
                    setDailyAction('');
                    setFreeNotes('');
                  }}
                  className="text-xs font-medium text-[#475569] dark:text-slate-400 hover:underline min-h-[44px] px-2 cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="prompt-core"
                  className="block text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]"
                >
                  1. Core Message — What is Allah teaching me in this Ayah?
                </label>
                <textarea
                  id="prompt-core"
                  rows={2}
                  value={coreMessage}
                  onChange={(e) => setCoreMessage(e.target.value)}
                  placeholder="Write the central lesson or reminder speaking to your heart..."
                  className="w-full rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 p-3.5 text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prompt-attribute"
                  className="block text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]"
                >
                  2. Divine Attribute — Which Name or Attribute of Allah shines through here?
                </label>
                <input
                  id="prompt-attribute"
                  type="text"
                  value={divineAttribute}
                  onChange={(e) => setDivineAttribute(e.target.value)}
                  placeholder="e.g., Ar-Rahman (The Most Merciful), Al-Wakeel (The Disposer of Affairs)..."
                  className="w-full min-h-[48px] rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 px-3.5 text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prompt-action"
                  className="block text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]"
                >
                  3. Daily Action — What one habit or attitude can I apply today?
                </label>
                <input
                  id="prompt-action"
                  type="text"
                  value={dailyAction}
                  onChange={(e) => setDailyAction(e.target.value)}
                  placeholder="A small, concrete step to embody this Ayah today..."
                  className="w-full min-h-[48px] rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 px-3.5 text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prompt-notes"
                  className="block text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC]"
                >
                  Personal Notebook (Optional)
                </label>
                <textarea
                  id="prompt-notes"
                  rows={3}
                  value={freeNotes}
                  onChange={(e) => setFreeNotes(e.target.value)}
                  placeholder="Additional reflections, dua, or personal reminders..."
                  className="w-full rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 p-3.5 text-sm font-prose text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#0D9469] dark:focus:border-[#34D399]"
                />
              </div>

              {/* Interactive Life Theme Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                  Life Themes
                </span>
                <div className="flex flex-wrap gap-2">
                  {LIFE_THEMES.map((theme) => {
                    const active = selectedThemes.includes(theme);
                    return (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => toggleTheme(theme)}
                        className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0D9469] text-white border-[#0D9469] dark:bg-[#34D399] dark:text-[#0B132B] dark:border-[#34D399]'
                            : 'bg-[#FAF8F5] dark:bg-[#0B132B] text-[#475569] dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              {savedToast ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9469] dark:text-[#34D399]">
                  <Check className="w-4 h-4" />
                  <span>Reflection saved locally</span>
                </span>
              ) : (
                <span className="text-xs text-[#475569] dark:text-slate-400">
                  Stored privately on your device
                </span>
              )}

              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {editingId ? 'Update Reflection' : 'Save Reflection'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Personal Tadabbur Notebook Archive (5 cols) */}
        <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200/80 dark:border-slate-700/60 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Personal Notebook
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
                {entries.length} {entries.length === 1 ? 'reflection' : 'reflections'} saved
              </p>
            </div>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={exportMarkdown}
                aria-label="Download Markdown backup"
                className="min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[#0D9469] dark:text-[#34D399] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search & Theme Filter */}
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reflections or Surah:Ayah..."
                className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-sm text-[#0B132B] dark:text-[#F8FAFC] placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', ...LIFE_THEMES].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setThemeFilter(t)}
                  className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    themeFilter === t
                      ? 'bg-[#0D9469]/12 text-[#0D9469] dark:bg-[#34D399]/15 dark:text-[#34D399] font-semibold'
                      : 'text-[#475569] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Entries List or Serene Empty State */}
          {filteredEntries.length === 0 ? (
            <div className="relative overflow-hidden rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 p-8 text-center space-y-2">
              <RubElHizbAccent className="w-28 h-28 mx-auto text-[#0D9469] dark:text-[#34D399] opacity-[0.06]" />
              <p className="text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
                {entries.length === 0 ? 'Your Tadabbur notebook is open' : 'No matching notes'}
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 max-w-xs mx-auto">
                {entries.length === 0
                  ? 'Answer one of the three prompts on the left to record your first personal Quran reflection.'
                  : 'Try selecting All themes or clearing your search query.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredEntries.map((entry) => {
                const s = getSurahMeta(entry.surahNumber);
                return (
                  <article
                    key={entry.id}
                    className="rounded-2xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditEntry(entry)}
                        className="text-left group cursor-pointer"
                      >
                        <p className="text-sm font-bold text-[#0B132B] dark:text-[#F8FAFC] group-hover:text-[#0D9469] dark:group-hover:text-[#34D399] transition-colors">
                          {s.englishName} ({entry.surahNumber}:{entry.ayahNumber})
                        </p>
                        <p className="text-[11px] text-[#475569] dark:text-slate-400">
                          {entry.themes.join(' · ')} ·{' '}
                          {new Date(entry.updatedAt).toLocaleDateString()}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete reflection"
                        className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs font-prose text-[#475569] dark:text-slate-300 leading-relaxed">
                      {entry.coreMessage && (
                        <p>
                          <strong className="text-[#0B132B] dark:text-[#F8FAFC]">Message:</strong>{' '}
                          {entry.coreMessage}
                        </p>
                      )}
                      {entry.divineAttribute && (
                        <p>
                          <strong className="text-[#0B132B] dark:text-[#F8FAFC]">Attribute:</strong>{' '}
                          {entry.divineAttribute}
                        </p>
                      )}
                      {entry.dailyAction && (
                        <p>
                          <strong className="text-[#0B132B] dark:text-[#F8FAFC]">Action:</strong>{' '}
                          {entry.dailyAction}
                        </p>
                      )}
                      {entry.freeNotes && <p className="pt-1 italic">{entry.freeNotes}</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
