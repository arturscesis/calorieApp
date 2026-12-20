import type { FoodResult } from '../shared/food';
import { getPasscode } from './store';

export type AiItem = { name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number };
export type AiEstimate = { items: AiItem[]; note: string };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'content-type': 'application/json', 'x-passcode': getPasscode(), ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error('Wrong passcode - set it in Settings');
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body as T;
}

export const searchFoods = (q: string) =>
  call<{ results: FoodResult[] }>(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.results);

export const lookupBarcode = (code: string) =>
  call<{ food: FoodResult | null }>(`/api/barcode?code=${encodeURIComponent(code)}`).then((r) => r.food);

export const estimate = (mode: 'plate' | 'label' | 'text', image: string | null, text: string) =>
  call<AiEstimate>('/api/estimate', { method: 'POST', body: JSON.stringify({ mode, image, text }) });

/** Downscales a photo to a JPEG base64 string (no data: prefix). */
export async function photoToBase64(file: Blob, maxSide = 1024): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * s);
  canvas.height = Math.round(bmp.height * s);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
}
