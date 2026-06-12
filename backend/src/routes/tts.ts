import { Router } from 'express';
import { getCached, setCached } from '../services/cache.service.js';
import { createEdgeTtsAudio } from '../services/edgeTts.service.js';
import { createPiperTtsAudio } from '../services/piper.service.js';
export const ttsRouter = Router();
ttsRouter.post('/', async (req, res, next) => {
  try {
    const text = String(req.body.text ?? '').slice(0, 240);
    const voice = String(req.body.voice ?? 'paola').slice(0, 40);
    if (!text) return res.status(400).json({ error: 'Text is required' });
    const provider = voice.startsWith('piper_') ? 'piper' : 'edge';
    const cacheKey = `${provider}:${voice}:${text}`;
    const cached = getCached<string>(cacheKey);
    if (cached) return res.json({ audioUrl: cached, cached: true, provider });
    const audioUrl = provider === 'piper' ? await createPiperTtsAudio(text, voice) : await createEdgeTtsAudio(text, voice);
    res.json({ audioUrl: setCached(cacheKey, audioUrl), cached: false, provider });
  } catch (error) { next(error); }
});
