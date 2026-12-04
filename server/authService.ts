import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Load local .env into process.env if variables are not already set by the host environment
(function loadEnvFile() {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('[AuthServer] Could not read .env file:', err);
  }
})();

// Server-only configuration - NEVER EXPOSED TO CLIENT
const JWT_SECRET =
  process.env.JWT_SECRET ||
  crypto
    .createHash('sha256')
    .update(
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.OWNER_PASSWORD ||
        'gopis-home-local-session-secret'
    )
    .digest('hex');
const INACTIVITY_EXPIRY_MS = 1000 * 60 * 60 * 24; // 24 hours inactivity expiration
const TOKEN_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days max JWT ceiling

// Revocation blacklist & sliding inactivity tracking for sessions
const revokedTokens = new Set<string>();
const sessionLastActivity = new Map<string, number>();

// Predefined server-side identity configurations
export interface ServerIdentity {
  role: 'professor' | 'owner';
  email: string;
  id: string;
  salt: string;
  passwordHash: string;
}

// Secure hash function using Node.js crypto scrypt
function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

// Generate random salt
function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

// Initial secure credential provision (salted hash, never plaintext)
const professorSalt = generateSalt();
const ownerSalt = generateSalt();

// Credentials are loaded strictly from environment variables (never hardcoded)
const PROFESSOR_PASS_ENV = process.env.PROFESSOR_PASSWORD || '';
const OWNER_PASS_ENV = process.env.OWNER_PASSWORD || '';

const provisionedIdentities: Record<'professor' | 'owner', ServerIdentity> = {
  professor: {
    role: 'professor',
    email: 'professor@gopishome.internal',
    id: 'usr_prof_default',
    salt: professorSalt,
    passwordHash: PROFESSOR_PASS_ENV ? hashPassword(PROFESSOR_PASS_ENV, professorSalt) : '',
  },
  owner: {
    role: 'owner',
    email: 'owner@gopishome.internal',
    id: 'usr_owner_default',
    salt: ownerSalt,
    passwordHash: OWNER_PASS_ENV ? hashPassword(OWNER_PASS_ENV, ownerSalt) : '',
  },
};

// Optional Supabase Client initialization if environment is provided
let supabaseClient: SupabaseClient | null = null;
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

if (supabaseUrl && supabaseKey) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    console.log('[AuthServer] Supabase Auth client initialized.');
  } catch (err) {
    console.warn('[AuthServer] Could not initialize Supabase client:', err);
  }
} else {
  console.log('[AuthServer] Running in self-contained secure identity mode (Supabase Auth API compatible).');
}

// JWT Helper Functions
interface JWTPayload {
  jti?: string;
  sub: string;
  email: string;
  role: 'professor' | 'owner';
  iat: number;
  exp: number;
  aud: string;
}

function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  return Buffer.from(base64, 'base64').toString('utf8');
}

export function signToken(payload: Omit<JWTPayload, 'iat' | 'exp' | 'aud' | 'jti'>): string {
  const now = Math.floor(Date.now() / 1000);
  const jti = crypto.randomUUID();
  const fullPayload: JWTPayload = {
    ...payload,
    jti,
    iat: now,
    exp: now + Math.floor(TOKEN_MAX_AGE_MS / 1000),
    aud: 'gopis-home-auth',
  };

  sessionLastActivity.set(jti, Date.now());

  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyToken(token: string): JWTPayload | null {
  if (!token || revokedTokens.has(token)) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;

  const expectedSignature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  if (signature.length !== expectedSignature.length) return null;

  const isValid = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );

  if (!isValid) return null;

  try {
    const payload: JWTPayload = JSON.parse(base64UrlDecode(encodedPayload));
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp < now) {
      return null; // Expired
    }

    // Enforce 24-hour inactivity expiration on the server
    const jti = payload.jti;
    if (jti) {
      const lastActive = sessionLastActivity.get(jti);
      if (lastActive !== undefined && Date.now() - lastActive > INACTIVITY_EXPIRY_MS) {
        sessionLastActivity.delete(jti);
        revokedTokens.add(token);
        return null;
      }
      // If serverless instance restarted and map doesn't have jti yet, seed from iat
      const baseline = lastActive ?? payload.iat * 1000;
      if (Date.now() - baseline > INACTIVITY_EXPIRY_MS) {
        revokedTokens.add(token);
        return null;
      }
      sessionLastActivity.set(jti, Date.now());
    }

    return payload;
  } catch {
    return null;
  }
}

export function revokeToken(token: string): void {
  if (token) {
    revokedTokens.add(token);
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(base64UrlDecode(parts[1]));
        if (payload?.jti) {
          sessionLastActivity.delete(payload.jti);
        }
      }
    } catch {
      // Ignore malformed token on revoke
    }
  }
}

/**
 * Core Authentication Function: Resolves Identity on Backend and Verifies Password
 */
export async function authenticateWithPassword(
  role: 'professor' | 'owner',
  password: string
): Promise<{ success: boolean; user?: { id: string; role: 'professor' | 'owner'; email: string }; token?: string; error?: string }> {
  if (!password || typeof password !== 'string') {
    return { success: false, error: 'Password is required' };
  }

  const identity = provisionedIdentities[role];
  if (!identity) {
    return { success: false, error: 'Invalid role identity' };
  }

  // 1. If Supabase cloud client is active, attempt Supabase Auth first
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: identity.email,
        password: password,
      });

      if (!error && data?.user) {
        const token = signToken({
          sub: data.user.id,
          email: identity.email,
          role: role,
        });

        return {
          success: true,
          user: {
            id: data.user.id,
            role: role,
            email: identity.email,
          },
          token,
        };
      }
    } catch (sbErr) {
      console.warn('[AuthServer] Supabase cloud sign-in fallback to local verification:', sbErr);
    }
  }

  // 2. Cryptographic constant-time hash verification against securely provisioned identity
  if (!identity.passwordHash) {
    return {
      success: false,
      error: 'Authentication credentials are not configured on the server.',
    };
  }

  const inputHash = hashPassword(password, identity.salt);
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(inputHash, 'hex'),
    Buffer.from(identity.passwordHash, 'hex')
  );

  if (!isMatch) {
    return {
      success: false,
      error: role === 'owner' ? 'Incorrect owner master password' : 'Incorrect professor password',
    };
  }

  // Valid password - issue cryptographically signed session token
  const token = signToken({
    sub: identity.id,
    email: identity.email,
    role: identity.role,
  });

  return {
    success: true,
    user: {
      id: identity.id,
      role: identity.role,
      email: identity.email,
    },
    token,
  };
}

/**
 * Server-side Session Validation
 */
export function validateSession(token: string | undefined): {
  valid: boolean;
  user?: { id: string; role: 'professor' | 'owner'; email: string };
  error?: string;
} {
  if (!token) {
    return { valid: false, error: 'Missing authorization token' };
  }

  const payload = verifyToken(token);
  if (!payload) {
    return { valid: false, error: 'Session is invalid or expired. Please log in again.' };
  }

  return {
    valid: true,
    user: {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    },
  };
}
