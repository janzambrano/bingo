import { useMemo, useState } from 'react';
import { BingoEngine, type BingoState } from '../core/bingoEngine';
export const useBingoGame = (maxNumber: number) => {
  const engine = useMemo(() => new BingoEngine(maxNumber), [maxNumber]);
  const [state, setState] = useState<BingoState>(engine.getState());
  const sync = () => setState(engine.getState());
  return {
    state,
    draw: () => { const ball = engine.drawNextBall(); sync(); return ball; },
    pause: () => { engine.pauseGame(); sync(); },
    resume: () => { engine.resumeGame(); sync(); },
    reset: () => { engine.resetGame(); sync(); },
    repeat: () => engine.repeatLastBall(),
    claimLine: () => { engine.claimLine(); sync(); },
    claimBingo: () => { engine.claimBingo(); sync(); },
    confirmBingo: () => { engine.confirmBingo(); sync(); },
    finish: () => { engine.finishGame(); sync(); },
    progress: engine.calculateProgress(),
    noRepeats: engine.validateNoRepeatedBalls(),
  };
};
