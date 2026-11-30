import type { IncomingMessage, ServerResponse } from 'http';

/**
 * Vercel Serverless API Entrypoint
 * Routes all /api/auth/*, /api/db/*, and /api/storage/* requests in production.
 * Uses dynamic imports inside try/catch so any module or runtime error returns structured JSON.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const rawUrl = req.url || '/';
    const parsed = new URL(rawUrl, 'http://localhost');
    const pathParam = parsed.searchParams.get('__path');

    if (pathParam) {
      parsed.searchParams.delete('__path');
      const remainingSearch = parsed.searchParams.toString();
      const normalized = pathParam.replace(/^\/+/, '');
      req.url = `/api/${normalized}${remainingSearch ? `?${remainingSearch}` : ''}`;
    }

    const targetUrl = req.url || '/';

    if (targetUrl.startsWith('/api/auth')) {
      const { handleAuthRequest } = await import('../server/authHandler.js');
      const handled = await handleAuthRequest(req, res);
      if (handled) return;
    }

    if (targetUrl.startsWith('/api/db') || targetUrl.startsWith('/api/storage')) {
      const { handleDataRequest } = await import('../server/dataHandler.js');
      const handled = await handleDataRequest(req, res);
      if (handled) return;
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'API route not found', path: targetUrl }));
  } catch (err: any) {
    console.error('[Vercel API] Unhandled error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(
      JSON.stringify({
        success: false,
        error: err?.message ? `API Error: ${err.message}` : 'Internal server error in API handler.',
        detail: err?.stack ? String(err.stack).split('\n').slice(0, 3).join(' | ') : undefined,
      })
    );
  }
}
