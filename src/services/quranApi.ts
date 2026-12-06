import { getGlobalAyahNumber, getSurahMeta } from '../data/surahs';
import { AyahData, ReciterId, SurahBundle, TafsirData, WordItem } from '../types/quran';
import {
  getCachedSurah,
  getCachedTafsir,
  getCachedWords,
  saveCachedSurah,
  saveCachedTafsir,
  saveCachedWords,
} from './storage';

const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';
const QURAN_COM_BASE = 'https://api.quran.com/api/v4';
const FAWAZ_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions';

export function getAyahAudioUrl(reciter: ReciterId, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${reciter}/${globalAyahNumber}.mp3`;
}

// Strip Bismillah prefix when Al-Quran Cloud includes it inside Ayah 1 of non-Fatihah surahs
function cleanOpeningBismillah(text: string, surahNumber: number, ayahNumber: number): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) return text;
  const bismillahVariants = [
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ',
    'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ ',
  ];
  for (const b of bismillahVariants) {
    if (text.startsWith(b)) {
      return text.slice(b.length).trim();
    }
  }
  return text;
}

async function fetchFromAlQuranCloud(surahNumber: number): Promise<SurahBundle> {
  const url = `${ALQURAN_CLOUD_BASE}/surah/${surahNumber}/editions/quran-uthmani,quran-tajweed,en.sahih,ms.basmeih,en.transliteration`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Al-Quran Cloud error: ${res.status}`);
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 4) {
    throw new Error('Unexpected Al-Quran Cloud payload');
  }

  const [uthmaniEd, tajweedEd, enEd, msEd, translitEd] = json.data;
  const count = uthmaniEd.ayahs.length;
  const ayahs: AyahData[] = [];

  for (let i = 0; i < count; i++) {
    const u = uthmaniEd.ayahs[i];
    const t = tajweedEd?.ayahs?.[i];
    const en = enEd?.ayahs?.[i];
    const ms = msEd?.ayahs?.[i];
    const tr = translitEd?.ayahs?.[i];
    const ayahNum = u.numberInSurah ?? i + 1;

    ayahs.push({
      numberInSurah: ayahNum,
      globalNumber: u.number ?? getGlobalAyahNumber(surahNumber, ayahNum),
      textUthmani: cleanOpeningBismillah(u.text || '', surahNumber, ayahNum),
      textTajweed: t?.text || u.text || '',
      transliteration: tr?.text || '',
      translationEn: en?.text || '',
      translationMs: ms?.text || '',
      juz: u.juz ?? getSurahMeta(surahNumber).juz,
      page: u.page,
    });
  }

  return {
    surahNumber,
    ayahs,
    source: 'alquran.cloud',
    cachedAt: Date.now(),
  };
}

async function fetchFromFawazCdn(surahNumber: number): Promise<SurahBundle> {
  const [arRes, enRes, msRes] = await Promise.all([
    fetch(`${FAWAZ_CDN_BASE}/ara-quranuthmanihaf/${surahNumber}.json`),
    fetch(`${FAWAZ_CDN_BASE}/eng-ummmuhammad/${surahNumber}.json`),
    fetch(`${FAWAZ_CDN_BASE}/msa-abdullahmuhamma/${surahNumber}.json`),
  ]);

  if (!arRes.ok) throw new Error('Fallback CDN unavailable');

  const arJson = await arRes.json();
  const enJson = enRes.ok ? await enRes.json() : { chapter: [] };
  const msJson = msRes.ok ? await msRes.json() : { chapter: [] };

  const arList = arJson.chapter || [];
  const meta = getSurahMeta(surahNumber);

  const ayahs: AyahData[] = arList.map((item: { verse: number; text: string }, idx: number) => {
    const ayahNum = item.verse ?? idx + 1;
    const textClean = cleanOpeningBismillah(item.text || '', surahNumber, ayahNum);
    return {
      numberInSurah: ayahNum,
      globalNumber: getGlobalAyahNumber(surahNumber, ayahNum),
      textUthmani: textClean,
      textTajweed: textClean,
      transliteration: '',
      translationEn: enJson.chapter?.[idx]?.text || '',
      translationMs: msJson.chapter?.[idx]?.text || '',
      juz: meta.juz,
    };
  });

  return {
    surahNumber,
    ayahs,
    source: 'fawazahmed0-cdn',
    cachedAt: Date.now(),
  };
}

export async function fetchSurah(surahNumber: number, forceRefresh = false): Promise<SurahBundle> {
  if (!forceRefresh) {
    const cached = await getCachedSurah(surahNumber);
    if (cached && cached.ayahs.length > 0) {
      return cached;
    }
  }

  try {
    const bundle = await fetchFromAlQuranCloud(surahNumber);
    await saveCachedSurah(bundle);
    return bundle;
  } catch {
    const fallback = await fetchFromFawazCdn(surahNumber);
    await saveCachedSurah(fallback);
    return fallback;
  }
}

export async function fetchWordByWord(
  surahNumber: number,
  ayahNumber: number,
  fallbackArabic?: string,
  fallbackTranslit?: string
): Promise<WordItem[]> {
  const cached = await getCachedWords(surahNumber, ayahNumber);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `${QURAN_COM_BASE}/verses/by_key/${surahNumber}:${ayahNumber}?words=true&word_fields=text_uthmani,transliteration,translation`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Quran.com v4 words failed');
    const json = await res.json();
    const rawWords = json?.verse?.words || [];
    const parsed: WordItem[] = rawWords
      .filter((w: { char_type_name?: string }) => w.char_type_name !== 'end')
      .map(
        (
          w: {
            position: number;
            text_uthmani?: string;
            text?: string;
            transliteration?: { text?: string };
            translation?: { text?: string };
          },
          idx: number
        ) => ({
          position: w.position ?? idx + 1,
          arabic: w.text_uthmani || w.text || '',
          transliteration: w.transliteration?.text || '',
          meaning: w.translation?.text || '',
        })
      );

    if (parsed.length > 0) {
      await saveCachedWords(surahNumber, ayahNumber, parsed);
      return parsed;
    }
  } catch {
    // Graceful offline token fallback
  }

  if (fallbackArabic) {
    const arTokens = fallbackArabic.trim().split(/\s+/).filter(Boolean);
    const trTokens = (fallbackTranslit || '').trim().split(/\s+/).filter(Boolean);
    return arTokens.map((word, idx) => ({
      position: idx + 1,
      arabic: word,
      transliteration: trTokens[idx] || '—',
      meaning: 'Connect online once to cache detailed word meaning',
    }));
  }

  return [];
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function fetchAyahTafsir(surahNumber: number, ayahNumber: number): Promise<TafsirData> {
  const cached = await getCachedTafsir(surahNumber, ayahNumber);
  if (cached && (cached.ibnKathirEn || cached.muyassarAr)) {
    return cached;
  }

  let ibnKathirEn: string | undefined;
  let muyassarAr: string | undefined;

  await Promise.all([
    // 1. Tafsir Ibn Kathir (Abridged English) via Quran.com v4
    fetch(`${QURAN_COM_BASE}/tafsirs/169/by_ayah/${surahNumber}:${ayahNumber}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const raw = json?.tafsir?.text;
        if (raw) ibnKathirEn = stripHtmlTags(raw);
      })
      .catch(() => {}),
    // 2. Tafsir Al-Muyassar (Arabic) via Al-Quran Cloud
    fetch(`${ALQURAN_CLOUD_BASE}/ayah/${surahNumber}:${ayahNumber}/ar.muyassar`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const raw = json?.data?.text;
        if (raw) muyassarAr = raw.trim();
      })
      .catch(() => {}),
  ]);

  const result: TafsirData = {
    surahNumber,
    ayahNumber,
    ibnKathirEn,
    muyassarAr,
    cachedAt: Date.now(),
  };

  if (ibnKathirEn || muyassarAr) {
    await saveCachedTafsir(result);
  }
  return result;
}

export async function downloadSurahsBatch(
  surahNumbers: number[],
  onProgress: (completed: number, total: number, currentSurah: number) => void
): Promise<number[]> {
  const succeeded: number[] = [];
  const total = surahNumbers.length;

  for (let i = 0; i < surahNumbers.length; i++) {
    const num = surahNumbers[i];
    onProgress(i, total, num);
    try {
      await fetchSurah(num);
      succeeded.push(num);
    } catch {
      // Continue with remaining surahs
    }
    // Polite short delay to respect public API limits
    await new Promise((r) => setTimeout(r, 120));
  }

  onProgress(total, total, surahNumbers[surahNumbers.length - 1] || 114);
  return succeeded;
}
