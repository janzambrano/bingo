import { useEffect, useState } from 'react';
import { voiceById, type VoiceId } from '../data/voices';
import { loadStoredValue, saveStoredValue } from '../services/storageService';
export type VulgarityLevel = 'familiar' | 'picante' | 'adulto';
export type AudioOutput = 'device' | 'tv' | 'both';
export interface AppSettings {
  language: 'es-VE';
  voice: VoiceId;
  soundEnabled: boolean;
  audioOutput: AudioOutput;
  aiEnabled: boolean;
  offlineMode: boolean;
  jokesEnabled: boolean;
  adultJokesEnabled: boolean;
  vulgarityLevel: VulgarityLevel;
  animalitosEnabled: boolean;
  autoDrawEnabled: boolean;
  drawIntervalSeconds: number;
  smartPauseEnabled: boolean;
  jokeProbability: number;
  hebertoPhrasesEnabled: boolean;
  hebertoPhraseProbability: number;
  autoRepeatEnabled: boolean;
  turboMode: boolean;
  tvMode: boolean;
  economyMode: boolean;
  pitch: number;
  rate: number;
  volume: number;
  linePercent: number;
}
export const defaultSettings: AppSettings = {
  language: 'es-VE',
  voice: 'paola',
  soundEnabled: true,
  audioOutput: 'device',
  aiEnabled: false,
  offlineMode: true,
  jokesEnabled: true,
  adultJokesEnabled: false,
  vulgarityLevel: 'familiar',
  animalitosEnabled: true,
  autoDrawEnabled: false,
  drawIntervalSeconds: 8,
  smartPauseEnabled: true,
  jokeProbability: 20,
  hebertoPhrasesEnabled: true,
  hebertoPhraseProbability: 35,
  autoRepeatEnabled: false,
  turboMode: false,
  tvMode: false,
  economyMode: true,
  pitch: 1,
  rate: 0.95,
  volume: 1,
  linePercent: 30,
};
const normalizeVoice = (voice: unknown): VoiceId => {
  if (typeof voice === 'string' && voice in voiceById) return voice as VoiceId;
  return 'paola';
};
export const useSettings = () => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    loadStoredValue('bingo-ve-settings', defaultSettings).then((stored) => {
      const migrated = { ...defaultSettings, ...stored } as AppSettings;
      migrated.voice = normalizeVoice((stored as Partial<AppSettings>).voice);
      if (migrated.vulgarityLevel === ('adulto_venezolano' as VulgarityLevel)) migrated.vulgarityLevel = 'adulto';
      setSettings(migrated);
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (loaded) void saveStoredValue('bingo-ve-settings', settings);
  }, [loaded, settings]);
  return { settings, updateSettings: (patch: Partial<AppSettings>) => setSettings((current) => ({ ...current, ...patch, voice: patch.voice ? normalizeVoice(patch.voice) : current.voice })), loaded };
};
