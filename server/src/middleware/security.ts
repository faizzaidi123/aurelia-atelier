import { Request, Response, NextFunction } from 'express';
import { Session, User, IUser } from '../models/index.js';
import { sha256Hex, hmacSha256, verifyHmacSha256 } from '../utils/crypto.js';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  sessionTokenHash?: string;
}

function cleanObject(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }
  if (obj !== null && typeof obj === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = cleanObject(value);
    }
    return cleaned;
  }
  return obj;
}

/**
 * Strips MongoDB operator keys ($gt, $ne, $where, dot-paths) from body and params
 */
export function sanitizeNoSql(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanObject(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = cleanObject(req.params) as Record<string, string>;
  }
  next();
}

export function generateCsrfToken(sessionHint = 'anonymous'): string {
  const secret = process.env.CSRF_SECRET || 'aurelia_atelier_csrf_protection_key_2026';
  const nonce = `${sessionHint}.${Date.now()}`;
  const sig = hmacSha256(nonce, secret);
  return `${nonce}.${sig}`;
}

export function verifyCsrfToken(token?: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length < 3) return false;
  const sig = parts.pop()!;
  const nonce = parts.join('.');
  const secret = process.env.CSRF_SECRET || 'aurelia_atelier_csrf_protection_key_2026';
  return verifyHmacSha256(nonce, sig, secret);
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (process.env.ENFORCE_CSRF !== 'true') {
    next();
    return;
  }
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method) || req.path.startsWith('/api/v1/webhooks/')) {
    next();
    return;
  }
  const headerToken = req.headers['x-csrf-token'] as string | undefined;
  if (!verifyCsrfToken(headerToken)) {
    res.status(403).json({
      error: 'CSRF_VALIDATION_FAILED',
      message: 'Missing or invalid x-csrf-token security header.',
    });
    return;
  }
  next();
}

export async function attachUser(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookieToken = req.cookies?.aurelia_session as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;

    const rawToken = cookieToken || bearerToken;
    if (!rawToken) {
      next();
      return;
    }

    const tokenHash = sha256Hex(rawToken);
    const session = await Session.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      next();
      return;
    }

    const user = await User.findById(session.userId);
    if (user) {
      req.user = user;
      req.sessionTokenHash = tokenHash;
    }
    next();
  } catch {
    next();
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Authentication required to access this Atelier resource.',
    });
    return;
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Administrator credentials required.',
    });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({
      error: 'FORBIDDEN_INSUFFICIENT_ROLE',
      message: 'Access restricted to Aurelia Atelier Curators and Administrators.',
    });
    return;
  }
  next();
}
