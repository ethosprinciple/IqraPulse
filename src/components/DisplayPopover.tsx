import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Volume2, X } from 'lucide-react';
import { RECITERS } from '../data/reciters';
import { ArabicFontFamily, ReaderSettings, TranslationMode } from '../types/quran';
import { TAJWEED_LEGEND } from '../utils/tajweed';

interface DisplayPopoverProps {
  isOpen: boolean;
  settings: ReaderSettings;
  onChange: (patch: Partial<ReaderSettings>) => void;
  onClose: () => void;
}

export const DisplayPopover: React.FC<DisplayPopoverProps> = ({
  isOpen,
  settings,
  onChange,
  onClose,
}) => {
  const [showLegend, setShowLegend] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-start sm:justify-end bg-black/30 backdrop-blur-[1px] sm:p-4 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Reading Display Settings"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700/70 shadow-2xl p-5 space-y-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#0B132B] dark:text-[#F8FAFC]">
            Reading Display
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close display settings"
            className="min-w-[48px] min-h-[48px] -mr-2 flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Arabic Font Size Slider */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="arabic-font-size" className="font-medium text-[#0B132B] dark:text-[#F8FAFC]">
              Arabic Script Size
            </label>
            <span className="text-xs font-semibold tabular-nums text-[#0D9469] dark:text-[#34D399]">
              {settings.arabicFontSize}px
            </span>
          </div>
          <input
            id="arabic-font-size"
            type="range"
            min={22}
            max={42}
            step={2}
            value={settings.arabicFontSize}
            onChange={(e) => onChange({ arabicFontSize: Number(e.target.value) })}
            className="w-full accent-[#0D9469] dark:accent-[#34D399] h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
            <span>22px</span>
            <span>32px</span>
            <span>42px</span>
          </div>
        </div>

        {/* Arabic Script Font Family */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
            Arabic Typeface
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'amiri', label: 'Amiri Quran' },
                { id: 'scheherazade', label: 'Scheherazade New' },
              ] as { id: ArabicFontFamily; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChange({ arabicFont: f.id })}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  settings.arabicFont === f.id
                    ? 'border-[#0D9469] bg-[#0D9469]/10 text-[#0D9469] dark:border-[#34D399] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                    : 'border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tajweed Color-Coding Toggle + Interactive Color Legend */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
                Tajweed Colors
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Color-coded recitation rules
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.tajweedEnabled}
              onClick={() => onChange({ tajweedEnabled: !settings.tajweedEnabled })}
              className={`min-w-[56px] min-h-[34px] rounded-full p-1 transition-colors cursor-pointer flex items-center ${
                settings.tajweedEnabled
                  ? 'bg-[#0D9469] dark:bg-[#10B981] justify-end'
                  : 'bg-slate-300 dark:bg-slate-700 justify-start'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-xs block" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLegend((v) => !v)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#0B132B]/70 flex items-center justify-between text-xs font-medium text-[#0D9469] dark:text-[#34D399] cursor-pointer"
          >
            <span>Interactive Tajweed Color Legend</span>
            {showLegend ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showLegend && (
            <div className="space-y-2.5 p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800">
              {TAJWEED_LEGEND.map((rule) => (
                <div key={rule.code} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`font-bold text-base leading-none mt-0.5 shrink-0 ${rule.className}`}
                    dir="rtl"
                    style={{ fontFamily: "'Amiri Quran', serif" }}
                  >
                    ●
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${rule.className}`}>{rule.name}</span>
                      <span
                        dir="rtl"
                        className="text-slate-500 dark:text-slate-400"
                        style={{ fontFamily: "'Amiri Quran', serif" }}
                      >
                        {rule.arabicName}
                      </span>
                    </div>
                    <p className="text-[#475569] dark:text-slate-400 leading-snug mt-0.5">
                      {rule.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Continuous Mushaf Mode Toggle */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
              Continuous Mushaf Mode
            </p>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              Arabic-only uninterrupted flow
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.mushafMode}
            onClick={() => onChange({ mushafMode: !settings.mushafMode })}
            className={`min-w-[56px] min-h-[34px] rounded-full p-1 transition-colors cursor-pointer flex items-center ${
              settings.mushafMode
                ? 'bg-[#0D9469] dark:bg-[#10B981] justify-end'
                : 'bg-slate-300 dark:bg-slate-700 justify-start'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-white shadow-xs block" />
          </button>
        </div>

        {/* Transliteration Toggle (Hidden note when Mushaf mode is on) */}
        {!settings.mushafMode && (
          <>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
                  Transliteration
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  Phonetic pronunciation guide
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showTransliteration}
                onClick={() => onChange({ showTransliteration: !settings.showTransliteration })}
                className={`min-w-[56px] min-h-[34px] rounded-full p-1 transition-colors cursor-pointer flex items-center ${
                  settings.showTransliteration
                    ? 'bg-[#0D9469] dark:bg-[#10B981] justify-end'
                    : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-white shadow-xs block" />
              </button>
            </div>

            {/* Translation Language Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="block text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
                Translation
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B132B]">
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'ms', label: 'Melayu' },
                    { id: 'both', label: 'Both' },
                  ] as { id: TranslationMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ translationMode: opt.id })}
                    className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      settings.translationMode === opt.id
                        ? 'bg-white dark:bg-[#101A3A] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                        : 'text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Reciter Selector (All 5 Verified Qaris) */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC]">
            <Volume2 className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Reciter (Qari)</span>
          </div>
          <div className="space-y-1.5">
            {RECITERS.map((r) => {
              const active = settings.reciter === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onChange({ reciter: r.id })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0D9469] bg-[#0D9469]/10 dark:border-[#34D399] dark:bg-[#34D399]/15'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        active
                          ? 'text-[#0D9469] dark:text-[#34D399]'
                          : 'text-[#0B132B] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {r.name}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-slate-400 truncate">
                      {r.style}
                    </p>
                  </div>
                  {active && (
                    <span className="w-2 h-2 rounded-full bg-[#0D9469] dark:bg-[#34D399] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
