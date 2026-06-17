export type GameStatus = 'idle' | 'playing' | 'paused' | 'line_claimed' | 'possible_bingo' | 'bingo_confirmed' | 'finished';

export interface BingoState {
  maxNumber: number;
  status: GameStatus;
  currentBall: number | null;
  drawnBalls: number[];
  remainingBalls: number[];
  autoDrawIntervalSeconds: number;
}

export const generateBalls = (maxNumber: number): number[] => {
  if (!Number.isInteger(maxNumber) || maxNumber <= 0) throw new Error('maxNumber must be a positive integer');
  return Array.from({ length: maxNumber }, (_, index) => index + 1);
};

const shuffle = (balls: number[]): number[] => {
  const copy = [...balls];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

export class BingoEngine {
  private state: BingoState;

  constructor(maxNumber: number, autoDrawIntervalSeconds = 8) {
    this.state = {
      maxNumber,
      status: 'idle',
      currentBall: null,
      drawnBalls: [],
      remainingBalls: shuffle(generateBalls(maxNumber)),
      autoDrawIntervalSeconds,
    };
  }

  drawNextBall(): number | null {
    if (this.state.status === 'finished' || this.state.remainingBalls.length === 0) {
      this.state.status = 'finished';
      return null;
    }
    const nextBall = this.state.remainingBalls[0];
    this.state = {
      ...this.state,
      status: this.state.remainingBalls.length === 1 ? 'finished' : 'playing',
      currentBall: nextBall,
      drawnBalls: [...this.state.drawnBalls, nextBall],
      remainingBalls: this.state.remainingBalls.slice(1),
    };
    return nextBall;
  }

  pauseGame(): void {
    if (this.state.status !== 'idle' && this.state.status !== 'finished') this.state.status = 'paused';
  }

  resumeGame(): void {
    if (this.state.status === 'paused' || this.state.status === 'possible_bingo') this.state.status = 'playing';
  }

  resetGame(): void {
    this.state = { ...this.state, status: 'idle', currentBall: null, drawnBalls: [], remainingBalls: shuffle(generateBalls(this.state.maxNumber)) };
  }

  repeatLastBall(): number | null {
    return this.state.currentBall;
  }

  claimLine(): void {
    if (this.state.drawnBalls.length > 0) this.state.status = 'line_claimed';
  }

  claimBingo(): void {
    if (this.state.drawnBalls.length > 0) this.state.status = 'possible_bingo';
  }

  confirmBingo(): void {
    if (this.state.drawnBalls.length > 0) this.state.status = 'bingo_confirmed';
  }

  finishGame(): void {
    this.state.status = 'finished';
  }

  getDrawnBalls(): number[] { return [...this.state.drawnBalls]; }
  getRemainingBalls(): number[] { return [...this.state.remainingBalls]; }
  getCurrentBall(): number | null { return this.state.currentBall; }

  setAutoDrawInterval(seconds: number): void {
    this.state.autoDrawIntervalSeconds = Math.min(60, Math.max(3, Math.round(seconds)));
  }

  validateNoRepeatedBalls(): boolean {
    return new Set(this.state.drawnBalls).size === this.state.drawnBalls.length;
  }

  calculateProgress(): number {
    return Math.round((this.state.drawnBalls.length / this.state.maxNumber) * 100);
  }

  getState(): BingoState {
    return { ...this.state, drawnBalls: [...this.state.drawnBalls], remainingBalls: [...this.state.remainingBalls] };
  }
}
