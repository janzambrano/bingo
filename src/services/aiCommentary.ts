import { localFiestaPhrases } from '../data/phrases';
export interface CommentaryRequest {
  ballNumber: number;
  animalito: string;
  level: string;
  previousPhrases: string[];
  enabled: boolean;
  offlineMode: boolean;
  economyMode: boolean;
}
export const generateCommentary = async (request: CommentaryRequest): Promise<string> => {
  if (!request.enabled || request.offlineMode) return '';
  try {
    const response = await fetch('/api/ai/commentary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ballNumber: request.ballNumber,
        animalito: request.animalito,
        level: request.level,
        previousPhrases: request.previousPhrases.slice(-8),
        economyMode: request.economyMode,
      }),
    });
    if (response.ok) {
      const data = (await response.json()) as { text?: string };
      if (data.text) return data.text;
    }
  } catch {
    // Offline or backend unavailable: use local short phrases.
  }
  return localFiestaPhrases[Math.floor(Math.random() * localFiestaPhrases.length)];
};
