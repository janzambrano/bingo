const cache = new Map<string, unknown>();
export const getCached = <T>(key: string): T | undefined => cache.get(key) as T | undefined;
export const setCached = <T>(key: string, value: T): T => {
  cache.set(key, value);
  return value;
};