import { Router } from 'express';

type AudioOutput = 'device' | 'tv' | 'both';
type AudioEvent = 'ball' | 'bingo' | null;

interface SessionState {
  code: string;
  mode: 75 | 90;
  currentBall: number | null;
  currentAnimalito: string;
  drawnBalls: number[];
  status: string;
  voice: string;
  audioOutput: AudioOutput;
  lastEventId: number;
  audioEvent?: AudioEvent;
  phraseId?: number | null;
  updatedAt: number;
}

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sessions = new Map<string, SessionState>();

const makeCode = () => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
    if (!sessions.has(code)) return code;
  }
  throw new Error('Could not allocate session code');
};

export const sessionsRouter = Router();

sessionsRouter.post('/', (req, res) => {
  const mode = req.body?.mode === 75 ? 75 : 90;
  const code = makeCode();
  const session: SessionState = {
    code,
    mode,
    currentBall: null,
    currentAnimalito: '',
    drawnBalls: [],
    status: 'idle',
    voice: 'paola',
    audioOutput: 'device',
    lastEventId: 0,
    audioEvent: null,
    phraseId: null,
    updatedAt: Date.now(),
  };
  sessions.set(code, session);
  res.status(201).json(session);
});

sessionsRouter.get('/:code', (req, res) => {
  const session = sessions.get(req.params.code.toUpperCase());
  if (!session) return res.status(404).json({ error: 'Session not found' });
  return res.json(session);
});

sessionsRouter.put('/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const current = sessions.get(code);
  if (!current) return res.status(404).json({ error: 'Session not found' });
  const incomingLastEventId = Number.isInteger(req.body?.lastEventId) ? req.body.lastEventId : current.lastEventId;
  const hasNewAudioEvent = ['ball', 'bingo'].includes(req.body?.audioEvent);
  const isSameEventSync = incomingLastEventId === current.lastEventId && !hasNewAudioEvent;
  const next: SessionState = {
    ...current,
    currentBall: Number.isInteger(req.body?.currentBall) ? req.body.currentBall : null,
    currentAnimalito: typeof req.body?.currentAnimalito === 'string' ? req.body.currentAnimalito : '',
    drawnBalls: Array.isArray(req.body?.drawnBalls) ? req.body.drawnBalls.filter(Number.isInteger) : current.drawnBalls,
    status: typeof req.body?.status === 'string' ? req.body.status : current.status,
    voice: typeof req.body?.voice === 'string' ? req.body.voice : current.voice,
    audioOutput: ['device', 'tv', 'both'].includes(req.body?.audioOutput) ? req.body.audioOutput : current.audioOutput,
    audioEvent: hasNewAudioEvent ? req.body.audioEvent : isSameEventSync ? current.audioEvent : null,
    phraseId: Number.isInteger(req.body?.phraseId) ? req.body.phraseId : isSameEventSync ? current.phraseId : null,
    lastEventId: incomingLastEventId,
    updatedAt: Date.now(),
  };
  sessions.set(code, next);
  return res.json(next);
});
