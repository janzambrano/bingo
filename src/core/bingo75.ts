export const BINGO_75_MAX = 75;
export const bingo75Columns = { B: [1, 15], I: [16, 30], N: [31, 45], G: [46, 60], O: [61, 75] } as const;
export const getBingo75Letter = (number: number): keyof typeof bingo75Columns => {
  if (number <= 15) return 'B';
  if (number <= 30) return 'I';
  if (number <= 45) return 'N';
  if (number <= 60) return 'G';
  return 'O';
};