import type { CSSProperties } from 'react';

export function HistoryPanel({ balls }: { balls: number[] }) {
  return (
    <section className="panel history-panel" style={{ '--history-count': balls.length } as CSSProperties}>
      <div className="panel-header"><h2>Historial</h2><span>{balls.length} cantadas</span></div>
      <div className="history-list">
        {balls.slice().reverse().map((ball) => <span key={ball} className="history-ball">{ball}</span>)}
      </div>
    </section>
  );
}
