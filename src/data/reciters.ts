import { ReciterId } from '../types/quran';

export interface ReciterMeta {
  id: ReciterId;
  name: string;
  shortName: string;
  style: string;
}

export const RECITERS: ReciterMeta[] = [
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    shortName: 'Alafasy',
    style: 'Melodic Murattal',
  },
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    shortName: 'Al-Husary',
    style: 'Classic Tajweed Teacher',
  },
  {
    id: 'ar.minshawi',
    name: 'Muhammad Siddiq Al-Minshawi',
    shortName: 'Al-Minshawi',
    style: 'Soulful Murattal',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Maher Al-Muaiqly',
    shortName: 'Al-Muaiqly',
    style: 'Masjid al-Haram · Calm',
  },
  {
    id: 'ar.hudhaify',
    name: 'Ali Al-Hudhaify',
    shortName: 'Al-Hudhaify',
    style: 'Masjid an-Nabawi · Measured',
  },
];

const RECITER_IDS = new Set<string>(RECITERS.map((r) => r.id));

export function isValidReciterId(value: unknown): value is ReciterId {
  return typeof value === 'string' && RECITER_IDS.has(value);
}

export function getReciterMeta(id: ReciterId): ReciterMeta {
  return RECITERS.find((r) => r.id === id) || RECITERS[0];
}

export function getNextReciterId(current: ReciterId): ReciterId {
  const idx = RECITERS.findIndex((r) => r.id === current);
  return RECITERS[(idx + 1) % RECITERS.length].id;
}
