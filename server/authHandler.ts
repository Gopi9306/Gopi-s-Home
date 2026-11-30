import { IncomingMessage, ServerResponse } from 'http';
import { authenticateWithPassword, validateSession, revokeToken } from './authService.js';

export async function handleAuthRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  const rawUrl = req.url || '';
  const url = rawUrl.split('?')[0];

  // Only handle /api/auth routes
  if (!url.startsWith('/api/auth')) {
    return false;
  }

  // Set standard CORS & security headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  // Handle OPTIONS for preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.statusCode = 204;
    res.end();
    return true;
  }

  // Route: POST /api/auth/login or /api/auth/professor-login or /api/auth/owner-login
  if (req.method === 'POST' && (url === '/api/auth/login' || url === '/api/auth/professor-login' || url === '/api/auth/owner-login')) {
    try {
      const body = await parseJsonBody(req);
      let role: 'professor' | 'owner' = body.role;

      if (url === '/api/auth/professor-login') role = 'professor';
      if (url === '/api/auth/owner-login') role = 'owner';

      if (!role || (role !== 'professor' && role !== 'owner')) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Valid role (professor or owner) is required.' }));
        return true;
      }

      const result = await authenticateWithPassword(role, body.password);

      if (!result.success) {
        res.statusCode = 401;
        res.end(JSON.stringify({ success: false, error: result.error }));
        return true;
      }

      res.statusCode = 200;
      res.end(JSON.stringify({
        success: true,
        token: result.token,
        user: result.user,
      }));
      return true;
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ success: false, error: 'Malformed JSON payload.' }));
      return true;
    }
  }

  // Route: GET /api/auth/session
  if (req.method === 'GET' && url.startsWith('/api/auth/session')) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : undefined;

    const validation = validateSession(token);

    if (!validation.valid) {
      res.statusCode = 401;
      res.end(JSON.stringify({ valid: false, error: validation.error }));
      return true;
    }

    res.statusCode = 200;
    res.end(JSON.stringify({ valid: true, user: validation.user }));
    return true;
  }

  // Route: POST /api/auth/logout
  if (req.method === 'POST' && url === '/api/auth/logout') {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : undefined;

    if (token) {
      revokeToken(token);
    }

    res.statusCode = 200;
    res.end(JSON.stringify({ success: true, message: 'Logged out successfully.' }));
    return true;
  }

  // Route: GET /api/auth/status
  if (req.method === 'GET' && url === '/api/auth/status') {
    res.statusCode = 200;
    res.end(JSON.stringify({ status: 'operational', authMode: 'Supabase-Auth-Compliant' }));
    return true;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
  return true;
}

function parseJsonBody(req: IncomingMessage): Promise<any> {
  const preParsed = (req as any).body;
  if (preParsed !== undefined) {
    if (typeof preParsed === 'string') {
      return Promise.resolve(preParsed ? JSON.parse(preParsed) : {});
    }
    if (Buffer.isBuffer(preParsed)) {
      const str = preParsed.toString('utf8');
      return Promise.resolve(str ? JSON.parse(str) : {});
    }
    return Promise.resolve(preParsed ?? {});
  }

  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', (err) => reject(err));
  });
}
