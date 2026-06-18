import { voiceById, type VoiceId } from '../data/voices';
import { playBufferedAudio } from './audioEngine';

const AUDIO_VERSION = 'v5';
const canUseAudio = typeof Audio !== 'undefined';
const activeAudios = new Set<HTMLAudioElement>();
type AfterBallPhrase = { id: string; text: string; file: string };

let afterBallPhrasesPromise: Promise<AfterBallPhrase[]> | null = null;
let bingoWinPhrasesPromise: Promise<AfterBallPhrase[]> | null = null;

const withCacheBuster = (url: string) => `${url}?audio=${AUDIO_VERSION}`;

const playUrl = async (url: string, volume: number, rate = 1.0): Promise<boolean> => {
  if (!canUseAudio) return Promise.resolve(false);
  const resolvedUrl = withCacheBuster(url);
  if (await playBufferedAudio(resolvedUrl, volume, rate)) return true;

  return new Promise((resolve) => {
    const audio = new Audio(resolvedUrl);
    activeAudios.add(audio);
    const release = () => activeAudios.delete(audio);
    audio.preload = 'auto';
    audio.volume = volume;
    audio.playbackRate = rate;
    audio.preservesPitch = true;
    let settled = false;
    const done = (result: boolean) => {
      if (settled) return;
      settled = true;
      if (!result) release();
      resolve(result);
    };
    audio.onended = () => { release(); done(true); };
    audio.onerror = () => done(false);
    
    const attemptPlay = async () => {
      try {
        // Wake up hardware before playing real audio
        const silent = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
        silent.volume = 0.01;
        await silent.play().catch(() => {});
        await new Promise(res => setTimeout(res, 150)); // give speaker time to wake up
        
        await audio.play();
      } catch {
        done(false);
      }
    };

    if (audio.readyState >= 3) {
      void attemptPlay();
    } else {
      audio.addEventListener('canplay', () => void attemptPlay(), { once: true });
    }
  });
};

const getBallAudioUrl = (ballNumber: number, voice: VoiceId): string | null => {
  const voiceConfig = voiceById[voice];
  if (!voiceConfig) return null;
  const fileBase = 'padded' in voiceConfig && voiceConfig.padded ? String(ballNumber).padStart(3, '0') : String(ballNumber);
  return `/audio/${voiceConfig.folder}/${fileBase}.${voiceConfig.extension}`;
};

const loadAfterBallPhrases = async (): Promise<AfterBallPhrase[]> => {
  if (!afterBallPhrasesPromise) {
    afterBallPhrasesPromise = fetch(withCacheBuster('/data/cartesia-after-ball-phrases.json'))
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => (Array.isArray(data) ? data as AfterBallPhrase[] : []))
      .catch(() => []);
  }
  return afterBallPhrasesPromise;
};

const loadBingoWinPhrases = async (): Promise<AfterBallPhrase[]> => {
  if (!bingoWinPhrasesPromise) {
    bingoWinPhrasesPromise = fetch(withCacheBuster('/data/cartesia-bingo-win-phrases.json'))
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => (Array.isArray(data) ? data as AfterBallPhrase[] : []))
      .catch(() => []);
  }
  return bingoWinPhrasesPromise;
};

export const playLocalBallAudio = async (ballNumber: number, voice: VoiceId, volume: number, rate = 1.0): Promise<boolean> => {
  const selectedUrl = getBallAudioUrl(ballNumber, voice);
  if (selectedUrl && await playUrl(selectedUrl, volume, rate)) return true;
  if (voice !== 'paola') return playUrl(`/audio/paola/${ballNumber}.mp3`, volume, rate);
  return false;
};

export const playGeneratedCommentary = async (text: string, voice: VoiceId, volume: number, rate = 1.0): Promise<boolean> => {
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice }),
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { audioUrl?: string };
    if (!data.audioUrl) return false;
    return playUrl(data.audioUrl, volume, rate);
  } catch {
    return false;
  }
};

export const playRandomAfterBallPhrase = async (voice: VoiceId, volume: number, probability: number, rate = 1.0): Promise<boolean> => {
  if (voice !== 'cartesia_heberto' || Math.random() > probability) return false;
  const phrases = await loadAfterBallPhrases();
  if (phrases.length === 0) return false;
  const phrase = phrases[Math.floor(Math.random() * phrases.length)];
  return playUrl(phrase.file, volume, rate);
};

export const pickAfterBallPhraseId = async (voice: VoiceId, probability: number): Promise<number | null> => {
  if (voice !== 'cartesia_heberto' || Math.random() > probability) return null;
  const phrases = await loadAfterBallPhrases();
  if (phrases.length === 0) return null;
  const phrase = phrases[Math.floor(Math.random() * phrases.length)];
  return Number(phrase.id);
};

export const playAfterBallPhraseById = async (phraseId: number, volume: number, rate = 1.0): Promise<boolean> => {
  const phrases = await loadAfterBallPhrases();
  const phrase = phrases.find((entry) => Number(entry.id) === phraseId);
  if (!phrase) return false;
  return playUrl(phrase.file, volume, rate);
};

export const pickBingoWinPhraseId = async (voice: VoiceId): Promise<number | null> => {
  if (voice !== 'cartesia_heberto') return null;
  const phrases = await loadBingoWinPhrases();
  if (phrases.length === 0) return null;
  const phrase = phrases[Math.floor(Math.random() * phrases.length)];
  return Number(phrase.id);
};

export const playBingoWinPhraseById = async (phraseId: number, volume: number, rate = 1.0): Promise<boolean> => {
  const phrases = await loadBingoWinPhrases();
  const phrase = phrases.find((entry) => Number(entry.id) === phraseId);
  if (!phrase) return false;
  return playUrl(phrase.file, volume, rate);
};

export const playRandomBingoWinPhrase = async (voice: VoiceId, volume: number, rate = 1.0): Promise<boolean> => {
  if (voice !== 'cartesia_heberto') return false;
  const phraseId = await pickBingoWinPhraseId(voice);
  return phraseId ? playBingoWinPhraseById(phraseId, volume, rate) : false;
};
