import React from 'react';

export interface TajweedRuleInfo {
  code: string;
  name: string;
  arabicName: string;
  description: string;
  className: string;
  swatchLight: string;
  swatchDark: string;
}

export const TAJWEED_LEGEND: TajweedRuleInfo[] = [
  {
    code: 'ghunnah',
    name: 'Ghunnah',
    arabicName: 'غُنَّة',
    description: 'Nasalized resonance held for 2 counts on Noon or Meem Mushaddadah.',
    className: 'tajweed-ghunnah',
    swatchLight: '#047857',
    swatchDark: '#34D399',
  },
  {
    code: 'qalqalah',
    name: 'Qalqalah',
    arabicName: 'قَلْقَلَة',
    description: 'Echoing bounce on ق ط ب ج د when carrying a Sukoon or stopping.',
    className: 'tajweed-qalqalah',
    swatchLight: '#1D4ED8',
    swatchDark: '#60A5FA',
  },
  {
    code: 'madd-long',
    name: 'Madd (4–6 counts)',
    arabicName: 'مَدّ لَازِم / مُتَّصِل',
    description: 'Extended vowel elongation (obligatory or permissible long Madd).',
    className: 'tajweed-madd-long',
    swatchLight: '#B91C1C',
    swatchDark: '#FB7185',
  },
  {
    code: 'madd-normal',
    name: 'Madd (2 counts)',
    arabicName: 'مَدّ طَبِيعِي',
    description: 'Natural elongation of 2 vowel counts.',
    className: 'tajweed-madd-normal',
    swatchLight: '#C2410C',
    swatchDark: '#FBBF24',
  },
  {
    code: 'ikhfa',
    name: 'Ikhfa',
    arabicName: 'إِخْفَاء',
    description: 'Soft concealment of Noon Sakinah or Tanween with light nasal tone.',
    className: 'tajweed-ikhfa',
    swatchLight: '#6D28D9',
    swatchDark: '#C4B5FD',
  },
  {
    code: 'idgham',
    name: 'Idgham',
    arabicName: 'إِدْغَام',
    description: 'Merging of one letter smoothly into the following letter.',
    className: 'tajweed-idgham',
    swatchLight: '#0F766E',
    swatchDark: '#2DD4BF',
  },
  {
    code: 'iqlab',
    name: 'Iqlab',
    arabicName: 'إِقْلَاب',
    description: 'Converting Noon Sakinah / Tanween into a soft Meem before ب.',
    className: 'tajweed-iqlab',
    swatchLight: '#0369A1',
    swatchDark: '#38BDF8',
  },
  {
    code: 'silent',
    name: 'Silent / Wasl',
    arabicName: 'هَمْزَة الوَصْل',
    description: 'Silent letters, Hamzat Wasl, or assimilated Lam Shamsiyah.',
    className: 'tajweed-silent',
    swatchLight: '#94A3B8',
    swatchDark: '#64748B',
  },
];

// Map Al-Quran Cloud tajweed single-letter rule codes to accessible CSS classes
function getTajweedClass(ruleCode: string): { className: string; title: string } | null {
  switch (ruleCode) {
    case 'g':
      return { className: 'tajweed-ghunnah', title: 'Ghunnah (Nasalization)' };
    case 'q':
      return { className: 'tajweed-qalqalah', title: 'Qalqalah (Echoing bounce)' };
    case 'm':
    case 'o':
    case 'p':
      return { className: 'tajweed-madd-long', title: 'Madd (Extended elongation)' };
    case 'n':
      return { className: 'tajweed-madd-normal', title: 'Madd (2-count elongation)' };
    case 'f':
    case 'c':
      return { className: 'tajweed-ikhfa', title: 'Ikhfa (Concealment)' };
    case 'a':
    case 'u':
    case 'd':
    case 'w':
      return { className: 'tajweed-idgham', title: 'Idgham (Merging)' };
    case 'i':
      return { className: 'tajweed-iqlab', title: 'Iqlab (Conversion)' };
    case 'h':
    case 'l':
    case 's':
      return { className: 'tajweed-silent', title: 'Silent / Hamzat Wasl / Lam Shamsiyah' };
    default:
      return null;
  }
}

/**
 * Parses Al-Quran Cloud `quran-tajweed` markup like `[h:1[ٱ]للَّهِ [n[ـٰ]` into styled React nodes.
 * Falls back gracefully to plain Uthmani text if no markup is present.
 */
export function renderTajweedText(tajweedRaw: string, fallbackPlain: string): React.ReactNode {
  if (!tajweedRaw || !tajweedRaw.includes('[')) {
    return fallbackPlain;
  }

  const regex = /\[([a-z])(?::\d+)?\[([^\]]*)\]/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(tajweedRaw)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(tajweedRaw.slice(lastIndex, match.index));
    }
    const code = match[1];
    const segment = match[2];
    const mapped = getTajweedClass(code);

    if (mapped) {
      nodes.push(
        <span key={`tj-${idx++}`} className={mapped.className} title={mapped.title}>
          {segment}
        </span>
      );
    } else {
      nodes.push(segment);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < tajweedRaw.length) {
    nodes.push(tajweedRaw.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : fallbackPlain;
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicIndic(num: number): string {
  return String(num)
    .split('')
    .map((ch) => ARABIC_INDIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getHijriAndGregorianDates(): { hijri: string; gregorian: string } {
  const now = new Date();
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  } catch {
    try {
      hijri = new Intl.DateTimeFormat('en-US-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      hijri = 'Hijri Calendar';
    }
  }

  const gregorian = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  return { hijri, gregorian };
}
