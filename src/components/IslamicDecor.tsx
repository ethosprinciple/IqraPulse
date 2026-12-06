import React from 'react';
import { toArabicIndic } from '../utils/tajweed';

export const IqraPulseLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#0B132B" />
    <g opacity="0.16" stroke="#34D399" strokeWidth="1.2">
      <rect x="14" y="14" width="36" height="36" rx="3" />
      <rect x="14" y="14" width="36" height="36" rx="3" transform="rotate(45 32 32)" />
    </g>
    <path
      d="M15 24C15 21.8 16.8 20 19 20H26.5C29.5 20 32 22.5 32 25.5V44C32 41.8 30.2 40 28 40H19C16.8 40 15 38.2 15 36V24Z"
      fill="#101A3A"
      stroke="#F8FAFC"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M49 24C49 21.8 47.2 20 45 20H37.5C34.5 20 32 22.5 32 25.5V44C32 41.8 33.8 40 36 40H45C47.2 40 49 38.2 49 36V24Z"
      fill="#101A3A"
      stroke="#F8FAFC"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 31H24.5L27.5 26L32 36L36.5 27.5L39.5 31H45.5"
      stroke="#10B981"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M32 11L33.8 14.2L37 16L33.8 17.8L32 21L30.2 17.8L27 16L30.2 14.2L32 11Z" fill="#34D399" />
  </svg>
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
