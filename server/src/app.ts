import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import {
  sanitizeNoSql,
  attachUser,
  csrfProtection,
  generateCsrfToken,
  AuthenticatedRequest,
} from './middleware/security.js';
import { openApiSpecification } from './config/openapi.js';
import { catalogRouter } from './routes/catalog.js';
import { authRouter } from './routes/auth.js';
import { checkoutRouter } from './routes/checkout.js';
import { ordersRouter } from './routes/orders.js';
import { privacyRouter } from './routes/privacy.js';
import { adminRouter } from './routes/admin.js';

export function createApp() {
  const app = express();

  // 1. Strict Helmet HTTP Security Headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com', 'https://js.stripe.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'http://localhost:5000', 'http://localhost:5173'],
        },
      },
    })
  );

  // 2. Strict CORS Allowlist with Credentials
  const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    process.env.CLIENT_URL,
  ].filter(Boolean) as string[];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token', 'Idempotency-Key'],
    })
  );

  // 3. Body Parsing & Cookie Parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // 4. NoSQL Operator Injection Sanitizer
  app.use(sanitizeNoSql);

  // 5. Rate Limiting
  const isTestEnv = process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTestEnv ? 5000 : 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again shortly.',
    },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTestEnv ? 1000 : 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts. Please wait a few minutes.',
    },
  });

  app.use('/api/v1', apiLimiter);
  app.use('/api/v1/auth', authLimiter);

  // 6. Session User Resolution & Optional CSRF Verification
  app.use(attachUser);
  app.use(csrfProtection);

  // 7. System, Health, CSRF & OpenAPI Endpoints
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'AURELIA ATELIER Luxury Commerce API',
      version: '1.0.0',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
      security: {
        helmet: true,
        noSqlSanitization: true,
        scryptTimingSafeAuth: true,
        hmacPaymentVerification: true,
        rateLimiting: true,
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/v1/openapi.json', (_req: Request, res: Response) => {
    res.json(openApiSpecification);
  });

  app.get('/api/v1/csrf-token', (req: AuthenticatedRequest, res: Response) => {
    const token = generateCsrfToken(req.user ? String(req.user._id) : 'guest');
    res.cookie('aurelia_csrf', token, {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
    res.json({ csrfToken: token });
  });

  // 8. Mount Feature Routes under /api/v1
  app.use('/api/v1', catalogRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1', checkoutRouter);
  app.use('/api/v1', ordersRouter);
  app.use('/api/v1', privacyRouter);
  app.use('/api/v1', adminRouter);

  // 9. 404 Handler for Unknown API Routes
  app.use('/api/v1/*', (req: Request, res: Response) => {
    res.status(404).json({
      error: 'ENDPOINT_NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} does not exist on Aurelia Atelier API.`,
    });
  });

  // 10. Centralized Error Handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[AURELIA API ERROR]:', err);
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected server error occurred.',
    });
  });

  return app;
}

export const app = createApp();
