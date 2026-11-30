import http from 'http';
import fs from 'fs';
import path from 'path';
import { handleAuthRequest } from './authHandler';
import { handleDataRequest } from './dataHandler';
import { initializeDatabase } from './db';

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

// Ensure database is initialized on startup
initializeDatabase();

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const server = http.createServer(async (req, res) => {
  const url = req.url || '';

  // 1. Production Security Headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // 2. Handle /api/auth routes
  if (url.startsWith('/api/auth')) {
    const handled = await handleAuthRequest(req, res);
    if (handled) return;
  }

  // 3. Handle /api/db and /api/storage routes
  if (url.startsWith('/api/db') || url.startsWith('/api/storage')) {
    const handled = await handleDataRequest(req, res);
    if (handled) return;
  }

  // 4. Serve Static Production Assets from dist/
  if (req.method === 'GET' || req.method === 'HEAD') {
    const cleanUrl = url.split('?')[0];
    let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);

    // If static file exists, serve it with appropriate cache headers
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';

      if (cleanUrl.startsWith('/assets/')) {
        // Hashed assets: cache for 1 year immutable
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        // Other assets: no-cache revalidate
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }

      res.setHeader('Content-Type', mime);
      if (req.method === 'HEAD') {
        res.statusCode = 200;
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    // 5. Single Page Application (SPA) Fallback -> dist/index.html
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      fs.createReadStream(indexPath).pipe(res);
      return;
    }
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[ProductionServer] Gopi's Home production server active on http://0.0.0.0:${PORT}`);
  console.log(`[ProductionServer] Serving optimized static frontend from ${DIST_DIR}`);
});
