import { isValidReciterId } from '../data/reciters';
import { getGlobalAyahNumber, getSurahMeta } from '../data/surahs';
import {
  AyahData,
  QuranSearchMatch,
  ReciterId,
  SearchScope,
  SurahBundle,
  SurahInfoData,
  SurahInfoSection,
  TafsirData,
  WordItem,
} from '../types/quran';
import {
  getAllCachedSurahNumbers,
  getCachedSurah,
  getCachedSurahInfo,
  getCachedTafsir,
  getCachedWords,
  saveCachedSurah,
  saveCachedSurahInfo,
  saveCachedTafsir,
  saveCachedWords,
} from './storage';

const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';
const QURAN_COM_BASE = 'https://api.quran.com/api/v4';
const FAWAZ_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions';
const FETCH_TIMEOUT_MS = 12000;

function validateSurahNumber(surahNumber: number): number {
  const n = Math.floor(Number(surahNumber));
  if (!Number.isFinite(n) || n < 1 || n > 114) {
    throw new RangeError('Invalid Surah number');
  }
  return n;
}

function validateAyahNumber(surahNumber: number, ayahNumber: number): number {
  const meta = getSurahMeta(surahNumber);
  const n = Math.floor(Number(ayahNumber));
  if (!Number.isFinite(n) || n < 1 || n > meta.numberOfAyahs) {
    throw new RangeError('Invalid Ayah number');
  }
  return n;
}

async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      referrerPolicy: 'no-referrer',
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export function getAyahAudioUrl(reciter: ReciterId, globalAyahNumber: number): string {
  const safeReciter: ReciterId = isValidReciterId(reciter) ? reciter : 'ar.alafasy';
  const safeAyah = Math.max(1, Math.min(6236, Math.floor(Number(globalAyahNumber) || 1)));
  return `https://cdn.islamic.network/quran/audio/128/${safeReciter}/${safeAyah}.mp3`;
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
  const safeSurah = validateSurahNumber(surahNumber);
  const url = `${ALQURAN_CLOUD_BASE}/surah/${safeSurah}/editions/quran-uthmani,quran-tajweed,en.sahih,ms.basmeih,en.transliteration`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`Al-Quran Cloud error: ${res.status}`);
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 4) {
    throw new Error('Unexpected Al-Quran Cloud payload');
  }

  const [uthmaniEd, tajweedEd, enEd, msEd, translitEd] = json.data;
  if (!Array.isArray(uthmaniEd?.ayahs)) {
    throw new Error('Missing ayahs array');
  }

  const count = uthmaniEd.ayahs.length;
  const ayahs: AyahData[] = [];

  for (let i = 0; i < count; i++) {
    const u = uthmaniEd.ayahs[i];
    const t = tajweedEd?.ayahs?.[i];
    const en = enEd?.ayahs?.[i];
    const ms = msEd?.ayahs?.[i];
    const tr = translitEd?.ayahs?.[i];
    const ayahNum = typeof u?.numberInSurah === 'number' ? u.numberInSurah : i + 1;
    const uthmaniText = typeof u?.text === 'string' ? u.text : '';

    ayahs.push({
      numberInSurah: ayahNum,
      globalNumber:
        typeof u?.number === 'number' ? u.number : getGlobalAyahNumber(safeSurah, ayahNum),
      textUthmani: cleanOpeningBismillah(uthmaniText, safeSurah, ayahNum),
      textTajweed: typeof t?.text === 'string' ? t.text : uthmaniText,
      transliteration: typeof tr?.text === 'string' ? tr.text : '',
      translationEn: typeof en?.text === 'string' ? en.text : '',
      translationMs: typeof ms?.text === 'string' ? ms.text : '',
      juz: typeof u?.juz === 'number' ? u.juz : getSurahMeta(safeSurah).juz,
      page: typeof u?.page === 'number' ? u.page : undefined,
    });
  }

  return {
    surahNumber: safeSurah,
    ayahs,
    source: 'alquran.cloud',
    cachedAt: Date.now(),
  };
}

async function fetchFromFawazCdn(surahNumber: number): Promise<SurahBundle> {
  const safeSurah = validateSurahNumber(surahNumber);
  const [arRes, enRes, msRes] = await Promise.all([
    fetchWithTimeout(`${FAWAZ_CDN_BASE}/ara-quranuthmanihaf/${safeSurah}.json`),
    fetchWithTimeout(`${FAWAZ_CDN_BASE}/eng-ummmuhammad/${safeSurah}.json`),
    fetchWithTimeout(`${FAWAZ_CDN_BASE}/msa-abdullahmuhamma/${safeSurah}.json`),
  ]);

  if (!arRes.ok) throw new Error('Fallback CDN unavailable');

  const arJson = await arRes.json();
  const enJson = enRes.ok ? await enRes.json() : { chapter: [] };
  const msJson = msRes.ok ? await msRes.json() : { chapter: [] };

  const arList = Array.isArray(arJson?.chapter) ? arJson.chapter : [];
  const meta = getSurahMeta(safeSurah);

  const ayahs: AyahData[] = arList.map((item: { verse?: number; text?: string }, idx: number) => {
    const ayahNum = typeof item.verse === 'number' ? item.verse : idx + 1;
    const rawText = typeof item.text === 'string' ? item.text : '';
    const textClean = cleanOpeningBismillah(rawText, safeSurah, ayahNum);
    return {
      numberInSurah: ayahNum,
      globalNumber: getGlobalAyahNumber(safeSurah, ayahNum),
      textUthmani: textClean,
      textTajweed: textClean,
      transliteration: '',
      translationEn: typeof enJson?.chapter?.[idx]?.text === 'string' ? enJson.chapter[idx].text : '',
      translationMs: typeof msJson?.chapter?.[idx]?.text === 'string' ? msJson.chapter[idx].text : '',
      juz: meta.juz,
    };
  });

  return {
    surahNumber: safeSurah,
    ayahs,
    source: 'fawazahmed0-cdn',
    cachedAt: Date.now(),
  };
}

export async function fetchSurah(surahNumber: number, forceRefresh = false): Promise<SurahBundle> {
  const safeSurah = validateSurahNumber(surahNumber);
  if (!forceRefresh) {
    const cached = await getCachedSurah(safeSurah);
    if (cached && cached.ayahs.length > 0) {
      return cached;
    }
  }

  try {
    const bundle = await fetchFromAlQuranCloud(safeSurah);
    await saveCachedSurah(bundle);
    return bundle;
  } catch {
    const fallback = await fetchFromFawazCdn(safeSurah);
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
  const safeSurah = validateSurahNumber(surahNumber);
  const safeAyah = validateAyahNumber(safeSurah, ayahNumber);

  const cached = await getCachedWords(safeSurah, safeAyah);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `${QURAN_COM_BASE}/verses/by_key/${safeSurah}:${safeAyah}?words=true&word_fields=text_uthmani,transliteration,translation`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) throw new Error('Quran.com v4 words failed');
    const json = await res.json();
    const rawWords = Array.isArray(json?.verse?.words) ? json.verse.words : [];
    const parsed: WordItem[] = rawWords
      .filter((w: { char_type_name?: string }) => w?.char_type_name !== 'end')
      .map(
        (
          w: {
            position?: number;
            text_uthmani?: string;
            text?: string;
            transliteration?: { text?: string };
            translation?: { text?: string };
          },
          idx: number
        ) => ({
          position: typeof w?.position === 'number' ? w.position : idx + 1,
          arabic:
            typeof w?.text_uthmani === 'string'
              ? w.text_uthmani
              : typeof w?.text === 'string'
                ? w.text
                : '',
          transliteration:
            typeof w?.transliteration?.text === 'string' ? w.transliteration.text : '',
          meaning: typeof w?.translation?.text === 'string' ? w.translation.text : '',
        })
      );

    if (parsed.length > 0) {
      await saveCachedWords(safeSurah, safeAyah, parsed);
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

/**
 * Safely converts external Tafsir HTML into clean plain text using DOMParser,
 * discarding any embedded script/style/iframe nodes before reading textContent.
 */
export function extractPlainTextFromHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';

  if (typeof DOMParser !== 'undefined') {
    try {
      const normalized = html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n\n')
        .replace(/<\/div>/gi, '\n');
      const doc = new DOMParser().parseFromString(normalized, 'text/html');
      doc.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach((el) => {
        el.remove();
      });
      const text = doc.body?.textContent ?? '';
      return text.replace(/\n{3,}/g, '\n\n').trim();
    } catch {
      // Fallback below
    }
  }

  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function fetchAyahTafsir(surahNumber: number, ayahNumber: number): Promise<TafsirData> {
  const safeSurah = validateSurahNumber(surahNumber);
  const safeAyah = validateAyahNumber(safeSurah, ayahNumber);

  const cached = await getCachedTafsir(safeSurah, safeAyah);
  if (cached && cached.ibnKathirEn && cached.maarifAlQuranEn) {
    return cached;
  }

  let ibnKathirEn: string | undefined = cached?.ibnKathirEn;
  let maarifAlQuranEn: string | undefined = cached?.maarifAlQuranEn;

  await Promise.all([
    // 1. Tafsir Ibn Kathir (Abridged English) via Quran.com v4
    ibnKathirEn
      ? Promise.resolve()
      : fetchWithTimeout(`${QURAN_COM_BASE}/tafsirs/169/by_ayah/${safeSurah}:${safeAyah}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((json) => {
            const raw = json?.tafsir?.text;
            if (typeof raw === 'string' && raw.trim()) {
              ibnKathirEn = extractPlainTextFromHtml(raw);
            }
          })
          .catch(() => {}),
    // 2. Ma'arif al-Qur'an (Mufti Muhammad Shafi, English) via Quran.com v4
    maarifAlQuranEn
      ? Promise.resolve()
      : fetchWithTimeout(`${QURAN_COM_BASE}/tafsirs/168/by_ayah/${safeSurah}:${safeAyah}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((json) => {
            const raw = json?.tafsir?.text;
            if (typeof raw === 'string' && raw.trim()) {
              maarifAlQuranEn = extractPlainTextFromHtml(raw);
            }
          })
          .catch(() => {}),
  ]);

  const result: TafsirData = {
    surahNumber: safeSurah,
    ayahNumber: safeAyah,
    ibnKathirEn,
    maarifAlQuranEn,
    cachedAt: Date.now(),
  };

  if (ibnKathirEn || maarifAlQuranEn) {
    await saveCachedTafsir(result);
  }
  return result;
}

/**
 * Safely parses Quran.com chapter_info HTML into structured heading + paragraph sections
 * using DOMParser, stripping executable/embedded tags and avoiding raw HTML rendering.
 */
function parseSurahInfoHtml(html: string): SurahInfoSection[] {
  if (!html || typeof html !== 'string') return [];

  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach((el) => {
        el.remove();
      });

      const sections: SurahInfoSection[] = [];
      let current: SurahInfoSection = { paragraphs: [] };

      const pushCurrentIfNonEmpty = () => {
        if (current.heading || current.paragraphs.length > 0) {
          sections.push(current);
        }
      };

      Array.from(doc.body.children).forEach((el) => {
        const tag = el.tagName.toUpperCase();
        if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4') {
          const headingText = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (headingText) {
            pushCurrentIfNonEmpty();
            current = { heading: headingText, paragraphs: [] };
          }
        } else if (tag === 'OL' || tag === 'UL') {
          const items = Array.from(el.querySelectorAll(':scope > li'));
          items.forEach((li, idx) => {
            const text = (li.textContent || '').replace(/\s+/g, ' ').trim();
            if (text) {
              const prefix = tag === 'OL' ? `${idx + 1}. ` : '• ';
              current.paragraphs.push(`${prefix}${text}`);
            }
          });
        } else {
          const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (text) {
            current.paragraphs.push(text);
          }
        }
      });

      pushCurrentIfNonEmpty();
      const nonEmpty = sections.filter((s) => s.paragraphs.length > 0);
      if (nonEmpty.length > 0) return nonEmpty;
    } catch {
      // Fallback below
    }
  }

  const plain = extractPlainTextFromHtml(html);
  const paragraphs = plain
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return paragraphs.length > 0 ? [{ paragraphs }] : [];
}

export async function fetchSurahInfo(surahNumber: number): Promise<SurahInfoData> {
  const safeSurah = validateSurahNumber(surahNumber);

  const cached = await getCachedSurahInfo(safeSurah);
  if (cached && (cached.shortText || cached.sections.length > 0)) {
    return cached;
  }

  const res = await fetchWithTimeout(`${QURAN_COM_BASE}/chapters/${safeSurah}/info?language=en`);
  if (!res.ok) {
    throw new Error(`Surah info unavailable (${res.status})`);
  }
  const json = await res.json();
  const info = json?.chapter_info;

  const shortText =
    typeof info?.short_text === 'string' ? extractPlainTextFromHtml(info.short_text) : '';
  const sections = typeof info?.text === 'string' ? parseSurahInfoHtml(info.text) : [];
  const source =
    typeof info?.source === 'string' && info.source.trim()
      ? info.source.trim()
      : 'Quran.com Scholarly Chapter Introduction';

  if (!shortText && sections.length === 0) {
    throw new Error('Empty Surah overview payload');
  }

  const result: SurahInfoData = {
    surahNumber: safeSurah,
    shortText,
    sections,
    source,
    cachedAt: Date.now(),
  };

  await saveCachedSurahInfo(result);
  return result;
}

const SEARCH_EDITIONS: Record<SearchScope, string> = {
  en: 'en.sahih',
  ms: 'ms.basmeih',
  ar: 'quran-simple-clean',
};

function stripArabicDiacritics(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export async function searchQuranVerses(
  rawQuery: string,
  scope: SearchScope
): Promise<{ total: number; matches: QuranSearchMatch[]; offlineFallback?: boolean }> {
  const query = rawQuery.trim();
  if (query.length < 2) {
    return { total: 0, matches: [] };
  }

  const edition = SEARCH_EDITIONS[scope] || 'en.sahih';

  try {
    const encoded = encodeURIComponent(query);
    const res = await fetchWithTimeout(`${ALQURAN_CLOUD_BASE}/search/${encoded}/all/${edition}`);
    if (res.status === 404) {
      return { total: 0, matches: [] };
    }
    if (!res.ok) {
      throw new Error(`Search unavailable (${res.status})`);
    }
    const json = await res.json();
    const rawMatches = Array.isArray(json?.data?.matches) ? json.data.matches : [];
    const total = typeof json?.data?.count === 'number' ? json.data.count : rawMatches.length;

    const matches: QuranSearchMatch[] = rawMatches
      .slice(0, 60)
      .map(
        (m: {
          number?: number;
          numberInSurah?: number;
          text?: string;
          surah?: { number?: number };
        }) => {
          const surahNumber =
            typeof m?.surah?.number === 'number' ? m.surah.number : 1;
          const ayahNumber =
            typeof m?.numberInSurah === 'number' ? m.numberInSurah : 1;
          return {
            surahNumber,
            ayahNumber,
            globalNumber:
              typeof m?.number === 'number'
                ? m.number
                : getGlobalAyahNumber(surahNumber, ayahNumber),
            text: typeof m?.text === 'string' ? m.text.trim() : '',
            scope,
          };
        }
      )
      .filter((m: QuranSearchMatch) => m.text.length > 0);

    return { total, matches };
  } catch {
    // Offline graceful fallback: search across Surahs already cached in IndexedDB
    const cachedNums = await getAllCachedSurahNumbers();
    if (cachedNums.length === 0) {
      throw new Error('Connect online to search across all 114 Surahs.');
    }

    const qLower = query.toLowerCase();
    const qAr = stripArabicDiacritics(query);
    const offlineMatches: QuranSearchMatch[] = [];

    for (const num of cachedNums) {
      const bundle = await getCachedSurah(num);
      if (!bundle) continue;
      for (const ayah of bundle.ayahs) {
        let candidate = '';
        let matched = false;
        if (scope === 'en') {
          candidate = ayah.translationEn;
          matched = candidate.toLowerCase().includes(qLower);
        } else if (scope === 'ms') {
          candidate = ayah.translationMs;
          matched = candidate.toLowerCase().includes(qLower);
        } else {
          candidate = ayah.textUthmani;
          matched = stripArabicDiacritics(candidate).includes(qAr);
        }
        if (matched) {
          offlineMatches.push({
            surahNumber: num,
            ayahNumber: ayah.numberInSurah,
            globalNumber: ayah.globalNumber,
            text: candidate,
            scope,
          });
          if (offlineMatches.length >= 60) break;
        }
      }
      if (offlineMatches.length >= 60) break;
    }

    return {
      total: offlineMatches.length,
      matches: offlineMatches,
      offlineFallback: true,
    };
  }
}

export async function downloadSurahsBatch(
  surahNumbers: number[],
  onProgress: (completed: number, total: number, currentSurah: number) => void
): Promise<number[]> {
  const validTargets = surahNumbers
    .map((n) => Math.floor(Number(n)))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 114);
  const succeeded: number[] = [];
  const total = validTargets.length;

  for (let i = 0; i < validTargets.length; i++) {
    const num = validTargets[i];
    onProgress(i, total, num);
    try {
      await fetchSurah(num);
      succeeded.push(num);
    } catch {
      // Continue with remaining surahs
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  onProgress(total, total, validTargets[validTargets.length - 1] || 114);
  return succeeded;
}
