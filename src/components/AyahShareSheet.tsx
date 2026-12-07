import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { getSurahMeta } from '../data/surahs';
import { TranslationMode } from '../types/quran';

export interface ShareableAyahPayload {
  surahNumber: number;
  ayahNumber: number;
  arabic: string;
  translationEn: string;
  translationMs: string;
}

interface AyahShareSheetProps {
  ayah: ShareableAyahPayload | null;
  defaultTranslationMode?: TranslationMode;
  onClose: () => void;
}

type CardThemeId = 'daylight' | 'emerald' | 'midnight';

interface CardThemePalette {
  id: CardThemeId;
  label: string;
  bgStart: string;
  bgEnd: string;
  border: string;
  accent: string;
  arabicText: string;
  bodyText: string;
  subText: string;
  previewClasses: string;
  previewArabicClasses: string;
  previewBodyClasses: string;
  previewAccentClasses: string;
}

const CARD_THEMES: CardThemePalette[] = [
  {
    id: 'daylight',
    label: 'Alabaster',
    bgStart: '#FAF8F5',
    bgEnd: '#F2ECE1',
    border: '#D6D0C4',
    accent: '#0D9469',
    arabicText: '#0B132B',
    bodyText: '#1E293B',
    subText: '#64748B',
    previewClasses: 'bg-gradient-to-b from-[#FAF8F5] to-[#F2ECE1] border-[#D6D0C4]',
    previewArabicClasses: 'text-[#0B132B]',
    previewBodyClasses: 'text-[#1E293B]',
    previewAccentClasses: 'text-[#0D9469]',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    bgStart: '#0B5D44',
    bgEnd: '#073B2B',
    border: '#1E7A5D',
    accent: '#6EE7B7',
    arabicText: '#FFFFFF',
    bodyText: '#ECFDF5',
    subText: '#A7F3D0',
    previewClasses: 'bg-gradient-to-b from-[#0B5D44] to-[#073B2B] border-[#1E7A5D]',
    previewArabicClasses: 'text-white',
    previewBodyClasses: 'text-emerald-50',
    previewAccentClasses: 'text-[#6EE7B7]',
  },
  {
    id: 'midnight',
    label: 'Tahajjud',
    bgStart: '#0E1733',
    bgEnd: '#080E21',
    border: '#1E2B4F',
    accent: '#34D399',
    arabicText: '#F8FAFC',
    bodyText: '#E2E8F0',
    subText: '#94A3B8',
    previewClasses: 'bg-gradient-to-b from-[#0E1733] to-[#080E21] border-[#1E2B4F]',
    previewArabicClasses: 'text-[#F8FAFC]',
    previewBodyClasses: 'text-slate-200',
    previewAccentClasses: 'text-[#34D399]',
  },
];

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

async function renderAyahCardBlob(
  ayah: ShareableAyahPayload,
  palette: CardThemePalette,
  translationMode: TranslationMode
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with loaded fonts
    }
  }

  const surah = getSurahMeta(ayah.surahNumber);
  const width = 1080;
  const height = 1350;
  const padX = 96;
  const maxTextWidth = width - padX * 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.bgStart);
  grad.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative inner frame
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Top Surah reference header
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `SURAH ${surah.englishName.toUpperCase()}  ·  ${ayah.surahNumber}:${ayah.ayahNumber}`,
    width / 2,
    132
  );

  // Ornamental divider
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(width / 2 - 48, 160, 96, 3);
  ctx.globalAlpha = 1;

  // Compute adaptive Arabic font size based on length
  const arLen = ayah.arabic.length;
  const arFontSize = arLen > 240 ? 44 : arLen > 140 ? 52 : arLen > 70 ? 60 : 68;
  const arLineHeight = Math.round(arFontSize * 1.9);

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.font = `${arFontSize}px "Amiri Quran", "Scheherazade New", serif`;
  const arLines = wrapCanvasLines(ctx, ayah.arabic, maxTextWidth);

  const showEn = (translationMode === 'en' || translationMode === 'both') && Boolean(ayah.translationEn);
  const showMs = (translationMode === 'ms' || translationMode === 'both') && Boolean(ayah.translationMs);

  const trFontSize = arLen > 220 || (showEn && showMs) ? 30 : 34;
  const trLineHeight = Math.round(trFontSize * 1.55);

  ctx.direction = 'ltr';
  ctx.font = `400 ${trFontSize}px "Source Serif 4", Georgia, serif`;
  const enLines = showEn ? wrapCanvasLines(ctx, `"${ayah.translationEn}"`, maxTextWidth) : [];
  const msLines = showMs ? wrapCanvasLines(ctx, ayah.translationMs, maxTextWidth) : [];

  const totalBlockHeight =
    arLines.length * arLineHeight +
    (enLines.length > 0 ? 44 + enLines.length * trLineHeight : 0) +
    (msLines.length > 0 ? 32 + msLines.length * trLineHeight : 0);

  const availableTop = 210;
  const availableBottom = height - 170;
  let y = Math.max(
    availableTop + arFontSize,
    availableTop + (availableBottom - availableTop - totalBlockHeight) / 2 + arFontSize
  );

  // Draw Arabic lines
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.arabicText;
  ctx.font = `${arFontSize}px "Amiri Quran", "Scheherazade New", serif`;
  for (const line of arLines) {
    if (y > availableBottom - 40) break;
    ctx.fillText(line, width / 2, y);
    y += arLineHeight;
  }

  // Draw English translation
  if (enLines.length > 0) {
    y += 32;
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.bodyText;
    ctx.font = `400 ${trFontSize}px "Source Serif 4", Georgia, serif`;
    for (const line of enLines) {
      if (y > availableBottom) break;
      ctx.fillText(line, width / 2, y);
      y += trLineHeight;
    }
  }

  // Draw Bahasa Melayu translation
  if (msLines.length > 0) {
    y += 24;
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.subText;
    ctx.font = `400 ${Math.max(26, trFontSize - 4)}px "Source Serif 4", Georgia, serif`;
    for (const line of msLines) {
      if (y > availableBottom) break;
      ctx.fillText(line, width / 2, y);
      y += trLineHeight - 4;
    }
  }

  // Quiet Footer Branding
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.subText;
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${surah.englishName} (${surah.englishMeaning})  ·  IqraPulse`,
    width / 2,
    height - 96
  );

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not generate PNG image'));
    }, 'image/png');
  });
}

export const AyahShareSheet: React.FC<AyahShareSheetProps> = ({
  ayah,
  defaultTranslationMode = 'en',
  onClose,
}) => {
  const [themeId, setThemeId] = useState<CardThemeId>('daylight');
  const [translationMode, setTranslationMode] = useState<TranslationMode>(defaultTranslationMode);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setTranslationMode(defaultTranslationMode);
    setCopied(false);
    setFeedback(null);
  }, [ayah, defaultTranslationMode]);

  useEffect(() => {
    if (!ayah) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ayah, onClose]);

  if (!ayah) return null;

  const surah = getSurahMeta(ayah.surahNumber);
  const palette = CARD_THEMES.find((t) => t.id === themeId) || CARD_THEMES[0];

  const showEn = (translationMode === 'en' || translationMode === 'both') && Boolean(ayah.translationEn);
  const showMs = (translationMode === 'ms' || translationMode === 'both') && Boolean(ayah.translationMs);

  const buildPlainText = () => {
    const lines = [ayah.arabic, ''];
    if (showEn) lines.push(`"${ayah.translationEn}"`);
    if (showMs) lines.push(ayah.translationMs);
    lines.push(`— Surah ${surah.englishName} (${ayah.surahNumber}:${ayah.ayahNumber})`);
    return lines.join('\n');
  };

  const handleCopyText = async () => {
    const text = buildPlainText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFeedback('Verse text copied to clipboard');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setFeedback('Could not access clipboard on this browser.');
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadCard = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const blob = await renderAyahCardBlob(ayah, palette, translationMode);
      triggerBlobDownload(blob, `iqrapulse-${ayah.surahNumber}-${ayah.ayahNumber}.png`);
      setFeedback('Image card downloaded');
    } catch {
      setFeedback('Unable to generate image card on this device.');
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const blob = await renderAyahCardBlob(ayah, palette, translationMode);
      const filename = `iqrapulse-${ayah.surahNumber}-${ayah.ayahNumber}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `Surah ${surah.englishName} (${ayah.surahNumber}:${ayah.ayahNumber})`,
          text: buildPlainText(),
          files: [file],
        });
      } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `Surah ${surah.englishName} (${ayah.surahNumber}:${ayah.ayahNumber})`,
          text: buildPlainText(),
        });
      } else {
        triggerBlobDownload(blob, filename);
        setFeedback('Card downloaded — ready to share anywhere');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // User cancelled native share sheet
      } else {
        setFeedback('Could not share right now. Try Download PNG or Copy Text.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Share Surah ${surah.englishName} Ayah ${ayah.ayahNumber}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-[#FAF8F5] dark:bg-[#0E1733] border border-slate-200 dark:border-slate-700/80 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white dark:bg-[#101A3A] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#0D9469] dark:text-[#34D399]">
              Share Ayah Card
            </p>
            <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-[#F8FAFC]">
              Surah {surah.englishName} ({ayah.surahNumber}:{ayah.ayahNumber})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share sheet"
            className="min-w-[48px] min-h-[48px] -mr-2 flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body: Preview + Customization */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Live Minimalist Card Preview */}
          <div
            className={`rounded-2xl border p-6 sm:p-8 text-center space-y-4 shadow-sm ${palette.previewClasses}`}
          >
            <p
              className={`text-[11px] font-bold tracking-widest uppercase ${palette.previewAccentClasses}`}
            >
              Surah {surah.englishName} · {ayah.surahNumber}:{ayah.ayahNumber}
            </p>
            <p
              dir="rtl"
              className={`quran-text-amiri text-2xl sm:text-[26px] leading-loose ${palette.previewArabicClasses}`}
            >
              {ayah.arabic}
            </p>
            <div className="space-y-2 font-prose">
              {showEn && (
                <p className={`text-sm leading-relaxed ${palette.previewBodyClasses}`}>
                  &ldquo;{ayah.translationEn}&rdquo;
                </p>
              )}
              {showMs && (
                <p className={`text-xs leading-relaxed opacity-85 ${palette.previewBodyClasses}`}>
                  {ayah.translationMs}
                </p>
              )}
            </div>
            <p className={`text-[10px] font-medium opacity-70 pt-1 ${palette.previewBodyClasses}`}>
              {surah.englishName} ({surah.englishMeaning}) · IqraPulse
            </p>
          </div>

          {/* Card Style & Translation Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#475569] dark:text-slate-400">
                Card Style
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#101A3A]">
                {CARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      themeId === t.id
                        ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                        : 'text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#475569] dark:text-slate-400">
                Translation
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#101A3A]">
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
                    onClick={() => setTranslationMode(opt.id)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      translationMode === opt.id
                        ? 'bg-white dark:bg-[#0B132B] text-[#0D9469] dark:text-[#34D399] shadow-xs'
                        : 'text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {feedback && (
            <p className="text-xs font-medium text-center text-[#0D9469] dark:text-[#34D399]">
              {feedback}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="px-5 py-4 bg-white dark:bg-[#101A3A] border-t border-slate-200/80 dark:border-slate-800 pb-safe flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadCard}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleNativeShare}
            className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Share2 className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0D9469] dark:hover:border-[#34D399] text-sm font-semibold text-[#0B132B] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#0D9469] dark:text-[#34D399]" />
                <span>Copy Text</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
