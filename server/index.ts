import express from 'express';
import cors from 'cors';
import { handleAuthRequest } from './authHandler';
import { handleDataRequest } from './dataHandler';

const app = express();
const PORT = process.env.AUTH_PORT || 3001;

app.use(cors());

app.use(async (req, res, next) => {
  if (req.url.startsWith('/api/auth')) {
    const handled = await handleAuthRequest(req, res);
    if (handled) return;
  }
  if (req.url.startsWith('/api/db') || req.url.startsWith('/api/storage')) {
    const handled = await handleDataRequest(req, res);
    if (handled) return;
  }
  next();
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Server] API server running on port ${PORT}`);
  });
}

export default app;
