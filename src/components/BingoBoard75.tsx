import { bingo75Columns } from '../core/bingo75';
export function BingoBoard75({ drawnBalls }: { drawnBalls: number[] }) {
  const drawn = new Set(drawnBalls);
  return (
    <section className="panel">
      <div className="panel-header"><h2>Tablero 75</h2><span>{drawnBalls.length}/75</span></div>
      <div className="bingo75-board">
        {Object.entries(bingo75Columns).map(([letter, range]) => (
          <div key={letter} className="bingo75-column">
            <strong>{letter}</strong>
            {Array.from({ length: range[1] - range[0] + 1 }, (_, index) => range[0] + index).map((number) => <span key={number} className={drawn.has(number) ? 'number-cell drawn' : 'number-cell'}>{number}</span>)}
          </div>
        ))}
      </div>
    </section>
  );
}