import type { Macros, Profile } from './nutrition';

export type Source = 'search' | 'barcode' | 'photo' | 'recent';
export type Food = { name: string; per100: Macros; servingGrams?: number; source: Source };
export type Entry = Food & { id: string; date: string; grams: number; createdAt: number };
export type Data = { profile: Profile | null; entries: Entry[]; recents: Food[] };

const KEY = 'kcal-data-v1';
const PASSCODE_KEY = 'kcal-passcode';
const EMPTY: Data = { profile: null, entries: [], recents: [] };

export function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return EMPTY;
}

export function save(d: Data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage unavailable */
  }
}

export function getPasscode() {
  try {
    return localStorage.getItem(PASSCODE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setPasscode(v: string) {
  try {
    localStorage.setItem(PASSCODE_KEY, v);
  } catch {
    /* storage unavailable */
  }
}

export function isData(v: unknown): v is Data {
  return !!v && typeof v === 'object' && Array.isArray((v as Data).entries) && Array.isArray((v as Data).recents);
}

export function dateKey(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function shiftDate(key: string, days: number) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

export function addRecent(recents: Food[], food: Food): Food[] {
  return [{ ...food, source: 'recent' as const }, ...recents.filter((r) => r.name !== food.name)].slice(0, 40);
}

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
