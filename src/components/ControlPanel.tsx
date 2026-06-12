import type { GameStatus } from '../core/bingoEngine';
interface ControlPanelProps {
  status: GameStatus;
  autoPlaying: boolean;
  onDraw: () => void;
  onToggleAuto: () => void;
  onReset: () => void;
  onRepeatAll: () => void;
  onRepeatLast: () => void;
  onBingo: () => void;
}
export function ControlPanel(props: ControlPanelProps) {
  const isFinished = props.status === 'finished';
  return (
    <section className="controls" aria-label="Controles de partida">
      <button className="primary" onClick={props.onToggleAuto} disabled={isFinished}>{props.autoPlaying ? 'Pausar' : 'Play'}</button>
      <button onClick={props.onDraw} disabled={isFinished}>Siguiente</button>
      <button onClick={props.onRepeatAll}>Repetir todo</button>
      <button onClick={props.onRepeatLast}>Repetir ultimo</button>
      <button onClick={props.onBingo}>Bingo</button>
      <button className="danger" onClick={props.onReset}>Reiniciar</button>
    </section>
  );
}
