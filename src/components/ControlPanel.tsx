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
  onResume: () => void;
  onConfirmBingo: () => void;
}
export function ControlPanel(props: ControlPanelProps) {
  const isFinished = props.status === 'finished' || props.status === 'bingo_confirmed';
  const isPossibleBingo = props.status === 'possible_bingo';
  return (
    <section className="controls" aria-label="Controles de partida">
      {isPossibleBingo ? (
        <>
          <button className="primary" onClick={props.onResume}>Reanudar</button>
          <button onClick={props.onConfirmBingo}>Confirmar bingo</button>
        </>
      ) : (
        <>
          <button className="primary" onClick={props.onToggleAuto} disabled={isFinished}>{props.autoPlaying ? 'Pausar' : 'Play'}</button>
          <button onClick={props.onDraw} disabled={isFinished}>Siguiente</button>
        </>
      )}
      <button onClick={props.onRepeatAll}>Repetir todo</button>
      <button onClick={props.onRepeatLast}>Repetir ultimo</button>
      {!isPossibleBingo && <button onClick={props.onBingo} disabled={isFinished}>Bingo</button>}
      <button className="danger" onClick={props.onReset}>Reiniciar</button>
    </section>
  );
}
