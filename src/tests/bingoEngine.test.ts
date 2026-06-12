import { describe, expect, it } from 'vitest';
import { BingoEngine, generateBalls } from '../core/bingoEngine';
describe('bingoEngine', () => {
  it('generates ordered balls up to max number', () => {
    expect(generateBalls(5)).toEqual([1, 2, 3, 4, 5]);
  });
  it('draws without repeated balls', () => {
    const engine = new BingoEngine(20);
    const drawn = Array.from({ length: 20 }, () => engine.drawNextBall());
    expect(new Set(drawn).size).toBe(20);
    expect(engine.validateNoRepeatedBalls()).toBe(true);
    expect(engine.drawNextBall()).toBeNull();
  });
  it('pauses, resumes and resets', () => {
    const engine = new BingoEngine(10);
    engine.drawNextBall();
    engine.pauseGame();
    expect(engine.getState().status).toBe('paused');
    engine.resumeGame();
    expect(engine.getState().status).toBe('playing');
    engine.resetGame();
    expect(engine.getDrawnBalls()).toEqual([]);
    expect(engine.getCurrentBall()).toBeNull();
  });
});