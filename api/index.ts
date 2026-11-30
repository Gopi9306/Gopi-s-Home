import type { IncomingMessage, ServerResponse } from 'http';
import { handleAuthRequest } from '../server/authHandler';

/**
 * Vercel Serverless API Entrypoint
 * Routes all /api/auth/*, /api/db/*, and /api/storage/* requests in production.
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
      const handled = await handleAuthRequest(req, res);
      if (handled) return;
    }

    if (targetUrl.startsWith('/api/db') || targetUrl.startsWith('/api/storage')) {
      const { handleDataRequest } = await import('../server/dataHandler');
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
        error: 'Internal server error in API handler.',
        detail: err?.message || String(err),
      })
    );
  }
}
