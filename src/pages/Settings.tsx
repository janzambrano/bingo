import { SettingsPanel } from '../components/SettingsPanel';
import type { AppSettings } from '../hooks/useSettings';
export function Settings({ settings, onChange }: { settings: AppSettings; onChange: (patch: Partial<AppSettings>) => void }) {
  return (
    <main className="page">
      <section className="panel wide">
        <div className="panel-header"><h2>Ajustes</h2><span>Se guardan automaticamente en este navegador</span></div>
        <SettingsPanel settings={settings} onChange={onChange} />
      </section>
    </main>
  );
}