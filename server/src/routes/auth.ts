import { Router, Response } from 'express';
import { z } from 'zod';
import { User, Session, AuditLog, IUser } from '../models/index.js';
import {
  hashPassword,
  verifyPassword,
  generateRandomToken,
  sha256Hex,
  generateMfaSecret,
  generateTotpCode,
  verifyTotpCode,
} from '../utils/crypto.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/security.js';

export const authRouter = Router();

function serializeUser(user: IUser) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    phone: user.phone || '',
    role: user.role,
    tier: user.tier,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    mfaEnabled: user.mfaEnabled,
    privacyConsent: user.privacyConsent,
    createdAt: user.createdAt,
  };
}

async function issueSession(user: IUser, req: AuthenticatedRequest, res: Response): Promise<string> {
  const rawToken = generateRandomToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await Session.create({
    userId: user._id,
    tokenHash,
    userAgent: String(req.headers['user-agent'] || ''),
    ipAddress: req.ip || '127.0.0.1',
    expiresAt,
  });

  res.cookie('aurelia_session', rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  return rawToken;
}

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(100),
  phone: z.string().max(30).optional(),
});

authRouter.post('/register', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please provide a valid name, email, and password (min 8 characters).',
        details: parsed.error.flatten(),
      });
      return;
    }

    const emailNormalized = parsed.data.email.toLowerCase().trim();
    const existing = await User.findOne({ email: emailNormalized });
    if (existing) {
      res.status(409).json({
        error: 'EMAIL_ALREADY_REGISTERED',
        message: 'An Atelier account with this email already exists.',
      });
      return;
    }

    const user = await User.create({
      email: emailNormalized,
      passwordHash: hashPassword(parsed.data.password),
      name: parsed.data.name.trim(),
      phone: parsed.data.phone || '+91 98200 00000',
      role: 'customer',
      tier: 'Atelier Member',
      addresses: [],
      wishlist: [],
    });

    const token = await issueSession(user, req, res);

    await AuditLog.create({
      actorId: String(user._id),
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_REGISTER_SUCCESS',
      entityType: 'User',
      entityId: String(user._id),
      ipAddress: req.ip || '127.0.0.1',
    });

    res.status(201).json({
      user: serializeUser(user),
      token,
    });
  } catch (err) {
    res.status(500).json({ error: 'REGISTER_ERROR', message: (err as Error).message });
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  mfaCode: z.string().optional(),
});

authRouter.post('/login', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Email and password are required.',
      });
      return;
    }

    const emailNormalized = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email: emailNormalized });
    if (!user) {
      res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
      return;
    }

    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      res.status(423).json({
        error: 'ACCOUNT_LOCKED',
        message: 'Account temporarily locked due to repeated failed attempts. Please try again shortly.',
      });
      return;
    }

    const isPasswordValid = verifyPassword(parsed.data.password, user.passwordHash);
    if (!isPasswordValid) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 6) {
        user.lockoutUntil = new Date(Date.now() + 5 * 60 * 1000);
      }
      await user.save();

      await AuditLog.create({
        actorId: String(user._id),
        actorEmail: user.email,
        actorRole: user.role,
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'User',
        entityId: String(user._id),
        ipAddress: req.ip || '127.0.0.1',
        severity: 'warning',
      });

      res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
      return;
    }

    if (user.mfaEnabled && user.mfaSecret) {
      if (!parsed.data.mfaCode || !verifyTotpCode(user.mfaSecret, parsed.data.mfaCode)) {
        res.status(401).json({
          error: 'MFA_REQUIRED',
          mfaRequired: true,
          message: 'Please enter your 6-digit Authenticator TOTP code.',
        });
        return;
      }
    }

    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;
    await user.save();

    const token = await issueSession(user, req, res);

    await AuditLog.create({
      actorId: String(user._id),
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'User',
      entityId: String(user._id),
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      user: serializeUser(user),
      token,
    });
  } catch (err) {
    res.status(500).json({ error: 'LOGIN_ERROR', message: (err as Error).message });
  }
});

authRouter.post('/logout', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.sessionTokenHash) {
      await Session.deleteOne({ tokenHash: req.sessionTokenHash });
    }
    res.clearCookie('aurelia_session', { path: '/' });
    res.json({ success: true, message: 'Session terminated.' });
  } catch (err) {
    res.status(500).json({ error: 'LOGOUT_ERROR', message: (err as Error).message });
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: serializeUser(req.user!) });
});

authRouter.put('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { name, phone, addresses, wishlist } = req.body || {};

    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim();
    }
    if (typeof phone === 'string') {
      user.phone = phone.trim();
    }
    if (Array.isArray(addresses)) {
      user.addresses = addresses.map((addr, idx) => ({
        id: String(addr.id || `addr_${Date.now()}_${idx}`),
        label: String(addr.label || 'Residence'),
        fullName: String(addr.fullName || user.name),
        phone: String(addr.phone || user.phone || '+91 98200 00000'),
        line1: String(addr.line1 || ''),
        line2: String(addr.line2 || ''),
        city: String(addr.city || 'Mumbai'),
        state: String(addr.state || 'Maharashtra'),
        postalCode: String(addr.postalCode || '400001'),
        country: String(addr.country || 'India'),
        isDefault: Boolean(addr.isDefault),
      }));
    }
    if (Array.isArray(wishlist)) {
      user.wishlist = wishlist.map((slug) => String(slug));
    }

    await user.save();

    res.json({
      user: serializeUser(user),
      message: 'Atelier profile updated.',
    });
  } catch (err) {
    res.status(500).json({ error: 'PROFILE_UPDATE_ERROR', message: (err as Error).message });
  }
});

authRouter.post('/mfa/setup', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { enable, code } = req.body || {};

    if (enable === false) {
      user.mfaEnabled = false;
      await user.save();
      res.json({
        mfaEnabled: false,
        message: 'Two-factor authentication disabled.',
      });
      return;
    }

    if (!user.mfaSecret) {
      user.mfaSecret = generateMfaSecret();
    }

    const currentValidCode = generateTotpCode(user.mfaSecret);

    if (enable === true) {
      if (code && !verifyTotpCode(user.mfaSecret, String(code))) {
        res.status(400).json({
          error: 'INVALID_TOTP_CODE',
          message: 'Provided 6-digit TOTP code did not match the current window.',
        });
        return;
      }
      user.mfaEnabled = true;
    }

    await user.save();

    await AuditLog.create({
      actorId: String(user._id),
      actorEmail: user.email,
      actorRole: user.role,
      action: user.mfaEnabled ? 'MFA_ENABLED' : 'MFA_SECRET_GENERATED',
      entityType: 'User',
      entityId: String(user._id),
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      mfaEnabled: user.mfaEnabled,
      secret: user.mfaSecret,
      otpauthUri: `otpauth://totp/AureliaAtelier:${encodeURIComponent(user.email)}?secret=${user.mfaSecret}&issuer=AureliaAtelier`,
      demoCurrentCode: currentValidCode,
    });
  } catch (err) {
    res.status(500).json({ error: 'MFA_SETUP_ERROR', message: (err as Error).message });
  }
});
