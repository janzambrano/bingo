import cors from 'cors';
export const corsMiddleware = cors({ origin: process.env.ALLOWED_ORIGIN ?? 'http://localhost:5173' });