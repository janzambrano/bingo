export interface PrizeSplit { linePercent: number; bingoPercent: number; }
export const normalizePrizeSplit = (linePercent: number): PrizeSplit => {
  const line = Math.min(80, Math.max(0, Math.round(linePercent)));
  return { linePercent: line, bingoPercent: 100 - line };
};