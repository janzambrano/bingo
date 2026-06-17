import type { AppSettings } from './useSettings';
import { repeatLastBall, repeatWholeBall, speakAfterBallPhrase, speakBall, speakBingoWinPhrase, speakDynamicText, speakText } from '../services/ttsService';
export const useSpeech = (settings: AppSettings) => ({
  speakBall: (ballNumber: number, animalito: string, letter?: string) => speakBall(ballNumber, animalito, settings, letter),
  speakAfterBallPhrase: (phraseId?: number | null) => speakAfterBallPhrase(settings, phraseId),
  repeatWholeBall: (ballNumber: number, animalito: string, letter?: string) => repeatWholeBall(ballNumber, animalito, settings, letter),
  repeatLastBall: (ballNumber: number, letter?: string) => repeatLastBall(ballNumber, settings, letter),
  speakText: (text: string) => speakText(text, settings),
  speakDynamicText: (text: string) => speakDynamicText(text, settings),
  speakBingoWinPhrase: (phraseId?: number | null) => speakBingoWinPhrase(settings, phraseId),
  stopSpeech: () => window.speechSynthesis?.cancel(),
});
