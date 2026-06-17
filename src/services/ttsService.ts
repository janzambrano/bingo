import type { AppSettings } from '../hooks/useSettings';
import { pickAfterBallPhraseId, playAfterBallPhraseById, playBingoWinPhraseById, playGeneratedCommentary, playLocalBallAudio, playRandomBingoWinPhrase } from './localAudioService';

const getBestVoice = (): SpeechSynthesisVoice | null => {
  const voices = window.speechSynthesis?.getVoices?.() ?? [];
  const spanishVoices = voices.filter((voice) => voice.lang.startsWith('es'));
  return (
    spanishVoices.find((voice) => voice.lang === 'es-VE' && /google|microsoft|natural|online/i.test(voice.name)) ??
    spanishVoices.find((voice) => /google|microsoft|natural|online/i.test(voice.name)) ??
    spanishVoices.find((voice) => voice.lang === 'es-VE') ??
    spanishVoices.find((voice) => voice.lang === 'es-US') ??
    spanishVoices[0] ??
    null
  );
};

export const speakText = (text: string, settings: AppSettings): Promise<void> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv' || !('speechSynthesis' in window)) return Promise.resolve();
  window.speechSynthesis.cancel();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getBestVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'es-VE';
    utterance.pitch = settings.pitch;
    utterance.rate = Math.min(settings.rate, 0.98);
    utterance.volume = settings.volume;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
};

export const speakDynamicText = async (text: string, settings: AppSettings): Promise<void> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv' || settings.offlineMode) return;
  const played = await playGeneratedCommentary(text, settings.voice, settings.volume, settings.rate);
  if (!played) await speakText(text, settings);
};

export const speakBall = async (ballNumber: number, _animalito: string, settings: AppSettings, _letter?: string): Promise<void> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv') return;
  const playedLocal = await playLocalBallAudio(ballNumber, settings.voice, settings.volume, settings.rate);
  if (!playedLocal) console.warn(`No local ball audio found for ${settings.voice}/${ballNumber}.`);
};

export const speakAfterBallPhrase = async (settings: AppSettings, phraseId?: number | null): Promise<number | null> => {
  if (!settings.soundEnabled || !settings.hebertoPhrasesEnabled) return null;
  const selectedPhraseId = phraseId === undefined ? await pickAfterBallPhraseId('cartesia_heberto', settings.hebertoPhraseProbability / 100) : phraseId;
  if (selectedPhraseId && settings.audioOutput !== 'tv') await playAfterBallPhraseById(selectedPhraseId, settings.volume, settings.rate);
  return selectedPhraseId;
};

export const repeatWholeBall = async (ballNumber: number, _animalito: string, settings: AppSettings, _letter?: string): Promise<void> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv') return;
  const playedLocal = await playLocalBallAudio(ballNumber, settings.voice, settings.volume, settings.rate);
  if (!playedLocal) console.warn(`No local ball audio found for repeat ${settings.voice}/${ballNumber}.`);
};

export const repeatLastBall = async (ballNumber: number, settings: AppSettings, _letter?: string): Promise<void> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv') return;
  const playedLocal = await playLocalBallAudio(ballNumber, settings.voice, settings.volume, settings.rate);
  if (!playedLocal) console.warn(`No local ball audio found for repeat ${settings.voice}/${ballNumber}.`);
};

export const speakBingoWinPhrase = async (settings: AppSettings, phraseId?: number | null): Promise<boolean> => {
  if (!settings.soundEnabled || settings.audioOutput === 'tv') return false;
  if (phraseId) return playBingoWinPhraseById(phraseId, settings.volume, settings.rate);
  return playRandomBingoWinPhrase('cartesia_heberto', settings.volume, settings.rate);
};
