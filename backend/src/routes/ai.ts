import { Router } from 'express';
import { getCached, setCached } from '../services/cache.service.js';
import { createCommentary } from '../services/openai.service.js';
export const aiRouter = Router();
aiRouter.post('/commentary', async (req, res, next) => {
  try {
    const ballNumber = Number(req.body.ballNumber);
    const animalito = String(req.body.animalito ?? '').slice(0, 40);
    const level = String(req.body.level ?? 'familiar').slice(0, 32);
    const previousPhrases = Array.isArray(req.body.previousPhrases) ? req.body.previousPhrases.map(String).slice(-8) : [];
    if (!Number.isInteger(ballNumber) || ballNumber < 1 || ballNumber > 90) return res.status(400).json({ error: 'Invalid ballNumber' });
    const cacheKey = JSON.stringify({ ballNumber, animalito, level, previousPhrases });
    const cached = getCached<string>(cacheKey);
    if (cached) return res.json({ text: cached, cached: true });
    const text = await createCommentary({ ballNumber, animalito, level, previousPhrases, economyMode: Boolean(req.body.economyMode) });
    res.json({ text: setCached(cacheKey, text), cached: false });
  } catch (error) { next(error); }
});