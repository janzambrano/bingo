import { bingo90Numbers } from '../core/bingo90';
export function BingoBoard90({ drawnBalls }: { drawnBalls: number[] }) {
  const drawn = new Set(drawnBalls);
  return (
    <section className="panel">
      <div className="panel-header"><h2>Tablero 90</h2><span>{drawnBalls.length}/90</span></div>
      <div className="number-grid grid-90">
        {bingo90Numbers.map((number) => <span key={number} className={drawn.has(number) ? 'number-cell drawn' : 'number-cell'}>{number}</span>)}
      </div>
    </section>
  );
}