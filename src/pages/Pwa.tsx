import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone === true);

export function Pwa() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [online, setOnline] = useState(navigator.onLine);
  const [serviceWorkerState, setServiceWorkerState] = useState('Revisando');

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (!('serviceWorker' in navigator)) {
      setServiceWorkerState('No compatible');
    } else {
      void navigator.serviceWorker.getRegistration().then((registration) => {
        setServiceWorkerState(registration ? 'Activo' : 'Pendiente');
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const installApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };

  return (
    <main className="page pwa-page">
      <section className="panel pwa-hero">
        <span className="eyebrow">Bombo digital PWA</span>
        <h1>Instalar Bingo Venezolano</h1>
        <p>Usa el bingo como app en el telefono, con pantalla completa y recursos guardados para cargar mas rapido.</p>
        <div className="pwa-actions">
          <button className="primary" onClick={installApp} disabled={!installPrompt || installed}>
            {installed ? 'App instalada' : installPrompt ? 'Instalar app' : 'Instalacion no disponible'}
          </button>
          <button onClick={() => window.location.reload()}>Actualizar app</button>
        </div>
      </section>

      <section className="pwa-status-grid" aria-label="Estado PWA">
        <div className="panel pwa-status-card">
          <strong>Instalacion</strong>
          <span>{installed ? 'Instalada' : installPrompt ? 'Lista para instalar' : 'Esperando navegador'}</span>
        </div>
        <div className="panel pwa-status-card">
          <strong>Conexion</strong>
          <span>{online ? 'Online' : 'Offline'}</span>
        </div>
        <div className="panel pwa-status-card">
          <strong>Cache</strong>
          <span>{serviceWorkerState}</span>
        </div>
      </section>
    </main>
  );
}
