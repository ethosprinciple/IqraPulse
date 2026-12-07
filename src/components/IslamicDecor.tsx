import React from 'react';
import { toArabicIndic } from '../utils/tajweed';

export const IqraPulseLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <span
    className={`inline-flex items-center justify-center overflow-hidden rounded-xl dark:bg-white dark:p-0.5 shrink-0 ${className}`}
  >
    <img
      src="/assets/aistudio/Gemini_Generated_Image_fa9gzufa9gzufa9g_26d8dffa.jpg"
      alt="IqraPulse logo"
      referrerPolicy="no-referrer"
      className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
    />
  </span>
);

/**
 * Low-opacity (0.05) Rub el Hizb (8-pointed Islamic star) geometric accent.
 * Strictly for decorative header corners and empty states — NEVER behind Arabic Quran text.
 */
export const RubElHizbAccent: React.FC<{ className?: string }> = ({
  className = 'w-44 h-44 text-[#0D9469] dark:text-[#34D399] opacity-[0.05]',
}) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <rect x="38" y="38" width="124" height="124" rx="4" stroke="currentColor" strokeWidth="2.5" />
    <rect
      x="38"
      y="38"
      width="124"
      height="124"
      rx="4"
      stroke="currentColor"
      strokeWidth="2.5"
      transform="rotate(45 100 100)"
    />
    <rect x="62" y="62" width="76" height="76" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect
      x="62"
      y="62"
      width="76"
      height="76"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.5"
      transform="rotate(45 100 100)"
    />
    <circle cx="100" cy="100" r="18" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="100" cy="100" r="4" fill="currentColor" />
  </svg>
);

/**
 * Ornate Ayah end-marker medallion displaying Arabic-Indic numerals.
 */
export const AyahEndMedallion: React.FC<{ number: number; active?: boolean }> = ({
  number,
  active = false,
}) => (
  <span
    className={`inline-flex items-center justify-center relative w-9 h-9 align-middle mx-1.5 select-none ${
      active
        ? 'text-[#0D9469] dark:text-[#34D399]'
        : 'text-[#0D9469]/80 dark:text-[#34D399]/80'
    }`}
    aria-label={`Ayah ${number}`}
  >
    <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none" aria-hidden="true">
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
        transform="rotate(45 20 20)"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-[13px] font-semibold tabular-nums text-[#0B132B] dark:text-[#F8FAFC]">
      {toArabicIndic(number)}
    </span>
  </span>
);
