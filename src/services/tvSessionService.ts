import type { VoiceId } from '../data/voices';
import type { AudioOutput } from '../hooks/useSettings';

export interface TvSessionState {
  code: string;
  mode: 75 | 90;
  currentBall: number | null;
  currentAnimalito: string;
  drawnBalls: number[];
  status: string;
  voice: VoiceId;
  audioOutput: AudioOutput;
  lastEventId: number;
  audioEvent?: 'ball' | 'bingo' | null;
  phraseId?: number | null;
  updatedAt: number;
}

export type TvSessionFetchResult =
  | { status: 'ok'; session: TvSessionState }
  | { status: 'missing' }
  | { status: 'offline' };

export const createTvSession = async (mode: 75 | 90): Promise<TvSessionState | null> => {
  try {
    const response = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    });
    if (!response.ok) return null;
    return await response.json() as TvSessionState;
  } catch {
    return null;
  }
};

export const fetchTvSession = async (code: string): Promise<TvSessionFetchResult> => {
  try {
    const response = await fetch(`/api/sessions/${code.toUpperCase()}`);
    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'offline' };
    return { status: 'ok', session: await response.json() as TvSessionState };
  } catch {
    return { status: 'offline' };
  }
};

export const updateTvSession = async (code: string, state: Omit<TvSessionState, 'code' | 'updatedAt'>): Promise<void> => {
  try {
    await fetch(`/api/sessions/${code.toUpperCase()}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
  } catch {
    // The controller should keep running even if the TV link drops.
  }
};
