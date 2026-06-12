import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aiRouter } from './routes/ai.js';
import { ttsRouter } from './routes/tts.js';
import { sessionsRouter } from './routes/sessions.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { corsMiddleware } from './middleware/cors.js';
const app = express();
const port = Number(process.env.PORT ?? 3001);
app.use(corsMiddleware);
app.use(apiLimiter);
app.use(express.json({ limit: '16kb' }));
app.use((_req, res, next) => {
  res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self' https://api.openai.com; media-src 'self' data:; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'");
  next();
});
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/ai', aiRouter);
app.use('/api/tts', ttsRouter);
app.use('/api/sessions', sessionsRouter);
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

// Serve frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.resolve(__dirname, '../../dist');
app.use(express.static(frontendPath));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(port, () => console.log(`Bingo backend listening on http://localhost:${port}`));
