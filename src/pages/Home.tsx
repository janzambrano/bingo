import type { Page } from '../App';
export function Home({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <main className="home-screen">
      <section className="hero-band">
        <div><h1>Bingo Venezolano</h1><p>Para familia, fiestas, transmisiones y pantalla grande, con animalitos, voz cantada y pantalla TV vinculada.</p></div>
        <div className="hero-ball" aria-hidden="true">75</div>
      </section>
      <nav className="home-actions" aria-label="Menu principal">
        <button onClick={() => navigate('game90')}>Bingo 90</button>
        <button onClick={() => navigate('game75')}>Bingo 75</button>
        <button onClick={() => navigate('cards')}>Cartones</button>
        <button onClick={() => navigate('settings')}>Ajustes</button>
        <button onClick={() => navigate('manual')}>Manual</button>
      </nav>
    </main>
  );
}
