import { useEffect, useState } from 'react';
import { useAnimalitosConfig } from './hooks/useAnimalitosConfig';
import { useSettings } from './hooks/useSettings';
import { Cards } from './pages/Cards';
import { Game75 } from './pages/Game75';
import { Game90 } from './pages/Game90';
import { Home } from './pages/Home';
import { LinkedTV } from './pages/LinkedTV';
import { Manual } from './pages/Manual';
import { Pwa } from './pages/Pwa';
import { Settings } from './pages/Settings';
import { installAudioUnlockHandlers } from './services/audioEngine';

export type Page = 'home' | 'game90' | 'game75' | 'cards' | 'settings' | 'pwa' | 'manual';

function App() {
  const tvCode = window.location.pathname.replace('/', '').toUpperCase();
  const [page, setPage] = useState<Page>('home');
  const { settings, updateSettings } = useSettings();
  const { animalitosConfig } = useAnimalitosConfig();

  useEffect(() => installAudioUnlockHandlers(), []);

  if (/^[A-Z0-9]{4}$/.test(tvCode)) return <LinkedTV code={tvCode} />;

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')}>Bingo Venezolano AI</button>
        <nav aria-label="Navegacion principal">
          <button className={page === 'game90' ? 'active' : ''} onClick={() => setPage('game90')}>90</button>
          <button className={page === 'game75' ? 'active' : ''} onClick={() => setPage('game75')}>75</button>
          <button className={page === 'cards' ? 'active' : ''} onClick={() => setPage('cards')}>Cartones</button>
          <button className={page === 'settings' ? 'active' : ''} onClick={() => setPage('settings')}>Ajustes</button>
          <button className={page === 'pwa' ? 'active' : ''} onClick={() => setPage('pwa')}>PWA</button>
          <button className={page === 'manual' ? 'active' : ''} onClick={() => setPage('manual')}>Manual</button>
        </nav>
      </header>
      <div style={{ display: page === 'home' ? 'block' : 'none' }}>
        <Home navigate={setPage} />
      </div>
      <div style={{ display: page === 'game90' ? 'block' : 'none' }}>
        <Game90 settings={settings} animalitosConfig={animalitosConfig} />
      </div>
      <div style={{ display: page === 'game75' ? 'block' : 'none' }}>
        <Game75 settings={settings} animalitosConfig={animalitosConfig} />
      </div>
      <div style={{ display: page === 'cards' ? 'block' : 'none' }}>
        <Cards />
      </div>
      <div style={{ display: page === 'settings' ? 'block' : 'none' }}>
        <Settings settings={settings} onChange={updateSettings} />
      </div>
      <div style={{ display: page === 'pwa' ? 'block' : 'none' }}>
        <Pwa />
      </div>
      <div style={{ display: page === 'manual' ? 'block' : 'none' }}>
        <Manual />
      </div>
    </div>
  );
}

export default App;
