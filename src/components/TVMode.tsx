import { BallDisplay } from './BallDisplay';
import { HistoryPanel } from './HistoryPanel';
interface TVModeProps { ball: number | null; animalito: string; history: number[]; onExit: () => void; onNext: () => void; onRepeat: () => void; }
export function TVMode({ ball, animalito, history, onExit, onNext, onRepeat }: TVModeProps) {
  return (
    <main className="tv-mode">
      <button className="ghost exit-tv" onClick={onExit}>Salir TV</button>
      <BallDisplay ball={ball} animalito={animalito} label="Modo TV" recentBalls={history} />
      <div className="tv-actions"><button className="primary" onClick={onNext}>Siguiente</button><button onClick={onRepeat}>Repetir</button></div>
      <HistoryPanel balls={history} />
    </main>
  );
}
