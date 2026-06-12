import { voiceOptions } from '../data/voices';
import type { AppSettings } from '../hooks/useSettings';

interface SettingsPanelProps { settings: AppSettings; onChange: (patch: Partial<AppSettings>) => void; }

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const isHeberto = settings.voice === 'cartesia_heberto';
  return (
    <section className="settings-grid">
      <label>Voz<select value={settings.voice} onChange={(event) => onChange({ voice: event.target.value as AppSettings['voice'] })}>{voiceOptions.map((voice) => <option key={voice.id} value={voice.id}>{voice.label}</option>)}</select></label>
      <label>Salida de audio<select value={settings.audioOutput} onChange={(event) => onChange({ audioOutput: event.target.value as AppSettings['audioOutput'] })}><option value="device">Telefono</option><option value="tv">TV</option><option value="both">Telefono y TV</option></select></label>
      <label>Espera entre bolas: {settings.drawIntervalSeconds} segundos<input type="range" min="1" max="60" value={settings.drawIntervalSeconds} onChange={(event) => onChange({ drawIntervalSeconds: Number(event.target.value) })} /></label>
      <Toggle label="Sonido" checked={settings.soundEnabled} onChange={(soundEnabled) => onChange({ soundEnabled })} />
      {isHeberto && <Toggle label="Frases Heberto" checked={settings.hebertoPhrasesEnabled} onChange={(hebertoPhrasesEnabled) => onChange({ hebertoPhrasesEnabled })} />}
      {isHeberto && <label>Frecuencia frases: {settings.hebertoPhraseProbability}%<input type="range" min="0" max="100" step="5" value={settings.hebertoPhraseProbability} onChange={(event) => onChange({ hebertoPhraseProbability: Number(event.target.value) })} /></label>}
      <Toggle label="Modo turbo" checked={settings.turboMode} onChange={(turboMode) => onChange({ turboMode })} />
    </section>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="toggle-row"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>;
}
