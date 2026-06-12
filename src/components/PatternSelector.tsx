import { patterns75, type Pattern75 } from '../core/patterns75';
interface PatternSelectorProps { selected: Pattern75; onSelect: (pattern: Pattern75) => void; disabled: boolean; }
export function PatternSelector({ selected, onSelect, disabled }: PatternSelectorProps) {
  return (
    <section className="panel">
      <div className="panel-header"><h2>Figura objetivo</h2><span>{selected.name}</span></div>
      <div className="pattern-preview" aria-label={`Figura ${selected.name}`}>
        {Array.from({ length: 25 }, (_, index) => <span key={index} className={selected.cells.includes(index) ? 'pattern-cell active' : 'pattern-cell'} />)}
      </div>
      <div className="segmented">
        {patterns75.map((pattern) => <button key={pattern.id} disabled={disabled} className={pattern.id === selected.id ? 'active' : ''} onClick={() => onSelect(pattern)}>{pattern.name}</button>)}
      </div>
    </section>
  );
}