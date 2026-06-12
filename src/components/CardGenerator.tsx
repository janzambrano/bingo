import { useMemo, useState } from 'react';
const randomFromRange = (min: number, max: number, amount: number) => Array.from({ length: max - min + 1 }, (_, index) => min + index).sort(() => Math.random() - 0.5).slice(0, amount).sort((a, b) => a - b);
const generateCard75 = () => [randomFromRange(1, 15, 5), randomFromRange(16, 30, 5), randomFromRange(31, 45, 5), randomFromRange(46, 60, 5), randomFromRange(61, 75, 5)];
const generateCard90 = () => Array.from({ length: 3 }, () => randomFromRange(1, 90, 9));
const printableStyles = `
  @page { size: letter; margin: 0.28in; }
  * { box-sizing: border-box; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #050505; }
  .sheet { display: grid; grid-template-columns: repeat(2, 3.15in); column-gap: 0.45in; row-gap: 0.42in; justify-content: center; align-items: start; }
  .bingo-card { break-inside: avoid; page-break-inside: avoid; }
  .bingo-card-75 { position: relative; width: 3.15in; margin: 0 auto; border: 0.08in solid #0f766e; padding: 0.08in; background: #0f766e; color: white; overflow: hidden; }
  .card-letters { display: grid; grid-template-columns: repeat(5, 1fr); margin-bottom: 0.08in; }
  .card-letters span { display: grid; place-items: center; height: 0.45in; color: white; background: #0f766e; font-size: 0.38in; line-height: 1; font-weight: 900; letter-spacing: 0; }
  .card75 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.015in; border: 0.015in solid #0f766e; background: #0f766e; }
  .card75 span { display: grid; place-items: center; aspect-ratio: 1; background: white; color: #050505; font-size: 0.37in; line-height: 1; font-weight: 900; letter-spacing: 0; }
  .free-cell i { display: block; width: 68%; aspect-ratio: 1; border: 0.018in solid rgba(15,118,110,.28); border-radius: 50%; background: radial-gradient(circle at 34% 28%, #fff 0 12%, #facc15 13% 48%, #e11d48 49% 100%); box-shadow: inset 0 -0.025in 0 rgba(0,0,0,.16); }
  .bingo-card-90 { border: 0.03in solid #0f766e; padding: 0.1in; }
  .bingo-card-90 strong { display: block; margin-bottom: 0.08in; font-size: 0.16in; }
  .card90 { display: grid; grid-template-columns: repeat(9, 1fr); gap: 1px; background: #0f766e; }
  .card90 span { display: grid; place-items: center; min-height: 0.35in; background: white; font-size: 0.18in; font-weight: 900; }
`;

const card75Html = (card: number[][]) => {
  const cells = Array.from({ length: 25 }, (_, cell) => {
    const column = cell % 5;
    const row = Math.floor(cell / 5);
    const content = cell === 12 ? '<i aria-hidden="true"></i>' : String(card[column][row]);
    return `<span class="${cell === 12 ? 'free-cell' : ''}">${content}</span>`;
  }).join('');
  return `<div class="bingo-card bingo-card-75"><div class="card-letters"><span>B</span><span>I</span><span>N</span><span>G</span><span>O</span></div><div class="card75">${cells}</div></div>`;
};

const card90Html = (card: number[][], index: number) => `<div class="bingo-card bingo-card-90"><strong>Carton ${index + 1}</strong><div class="card90">${card.flat().map((value) => `<span>${value}</span>`).join('')}</div></div>`;

const printCards = (cards: number[][][], mode: '75' | '90') => {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '1px';
  iframe.style.height = '1px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  if (!doc) {
    window.print();
    return;
  }
  const body = cards.map((card, index) => (mode === '75' ? card75Html(card) : card90Html(card, index))).join('');
  doc.open();
  doc.write(`<!doctype html><html><head><title></title><style>${printableStyles}</style></head><body><main class="sheet">${body}</main></body></html>`);
  doc.close();
  const printFrame = () => {
    const frameWindow = iframe.contentWindow;
    if (!frameWindow) return;
    frameWindow.focus();
    frameWindow.print();
    window.setTimeout(() => iframe.remove(), 1500);
  };
  printFrame();
  window.setTimeout(() => {
    if (document.body.contains(iframe)) printFrame();
  }, 250);
};

export function CardGenerator() {
  const [mode, setMode] = useState<'90' | '75'>('90');
  const [amount, setAmount] = useState(4);
  const [seed, setSeed] = useState(0);
  const cards = useMemo(() => Array.from({ length: amount }, () => (mode === '90' ? generateCard90() : generateCard75())), [amount, mode, seed]);
  return (
    <section className="panel wide">
      <div className="panel-header"><h2>Cartones</h2><span>Verifica tus cartones antes de imprimir.</span></div>
      <div className="toolbar">
        <button className={mode === '90' ? 'active' : ''} onClick={() => setMode('90')}>Bingo 90</button>
        <button className={mode === '75' ? 'active' : ''} onClick={() => setMode('75')}>Bingo 75</button>
        <input aria-label="Cantidad de cartones" type="number" min="1" max="24" value={amount} onChange={(event) => setAmount(Math.min(24, Math.max(1, Number(event.target.value))))} />
        <button onClick={() => setSeed((value) => value + 1)}>Generar</button>
        <button onClick={() => printCards(cards, mode)}>Imprimir</button>
      </div>
      <div className="cards-grid">
        {cards.map((card, index) => (
          <div className={mode === '75' ? 'bingo-card bingo-card-75' : 'bingo-card'} key={`${index}-${seed}`}>
            {mode !== '75' && <strong>Carton {index + 1}</strong>}
            {mode === '75' && <div className="card-letters" aria-label={`Carton ${index + 1}`}><span>B</span><span>I</span><span>N</span><span>G</span><span>O</span></div>}
            <div className={mode === '75' ? 'card75' : 'card90'}>
              {mode === '75' ? Array.from({ length: 25 }, (_, cell) => {
                const column = cell % 5;
                const row = Math.floor(cell / 5);
                return <span key={cell} className={cell === 12 ? 'free-cell' : undefined}>{cell === 12 ? <i aria-hidden="true" /> : card[column][row]}</span>;
              }) : card.flat().map((value, cell) => <span key={cell}>{value}</span>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
