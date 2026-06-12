import { get, set } from 'idb-keyval';
const memoryFallback = new Map<string, unknown>();
export const loadStoredValue = async <T>(key: string, fallback: T): Promise<T> => {
  try { return (await get<T>(key)) ?? fallback; } catch { return (memoryFallback.get(key) as T | undefined) ?? fallback; }
};
export const saveStoredValue = async <T>(key: string, value: T): Promise<void> => {
  memoryFallback.set(key, value);
  try { await set(key, value); } catch { localStorage.setItem(key, JSON.stringify(value)); }
};