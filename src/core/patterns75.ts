export type Pattern75Id = 'full' | 'horizontal' | 'vertical' | 'diagonal-left' | 'diagonal-right' | 'corners' | 'x' | 'cross' | 'frame' | 'random';
export interface Pattern75 { id: Pattern75Id; name: string; cells: number[]; }
export const patterns75: Pattern75[] = [
  { id: 'full', name: 'Carton lleno', cells: Array.from({ length: 25 }, (_, index) => index) },
  { id: 'horizontal', name: 'Linea horizontal', cells: [10, 11, 12, 13, 14] },
  { id: 'vertical', name: 'Linea vertical', cells: [2, 7, 12, 17, 22] },
  { id: 'diagonal-left', name: 'Diagonal izquierda', cells: [0, 6, 12, 18, 24] },
  { id: 'diagonal-right', name: 'Diagonal derecha', cells: [4, 8, 12, 16, 20] },
  { id: 'corners', name: 'Cuatro esquinas', cells: [0, 4, 20, 24] },
  { id: 'x', name: 'X', cells: [0, 4, 6, 8, 12, 16, 18, 20, 24] },
  { id: 'cross', name: 'Cruz', cells: [2, 7, 10, 11, 12, 13, 14, 17, 22] },
  { id: 'frame', name: 'Marco', cells: [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24] },
  { id: 'random', name: 'Patron aleatorio', cells: [1, 3, 7, 11, 12, 16, 19, 23] },
];
