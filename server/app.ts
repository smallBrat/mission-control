/**
 * Express application assembly (parameters/02_security.md — "Security Headers",
 * "CORS Policy", "Rate Limiting", "Request Size Limits"; parameters/03_efficiency.md).
 *
 * The app is constructed here without listening so route tests can exercise it
 * in-process. `server/index.ts` binds the listener.
 */
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { SERVER_CONFIG } from './config';
import { checkRateLimit } from './lib/rateLimit';
import { aiRouter, handleRouteError } from './routes/aiRoutes';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

export const buildApp = (): express.Application => {
  const app = express();

  // Honour the X-Forwarded-* header when behind a proxy / Cloud Run so req.ip
  // reflects the real client for rate limiting.
  app.set('trust proxy', 1);

  app.use(express.json({ limit: SERVER_CONFIG.maxBodyBytes }));

  app.use((request, response, next) => {
    for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
      response.setHeader(header, value);
    }
    next();
  });

  // CORS: allow only configured origins (empty = same-origin only). Preflight
  // is acknowledged for the permitted methods.
  app.use((request, response, next) => {
    const origin = request.headers.origin;
    if (origin && SERVER_CONFIG.corsOrigins.includes(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader(
        'Access-Control-Allow-Methods',
        'GET,POST,OPTIONS',
      );
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (request.method === 'OPTIONS') {
      response.sendStatus(204);
      return;
    }
    next();
  });

  // Rate limiting on every AI endpoint (expensive, abuse-prone).
  const rateLimitMiddleware = (
    request: Request,
    response: Response,
    next: NextFunction,
  ): void => {
    const result = checkRateLimit(request);
    response.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      response.setHeader('Retry-After', String(result.retryAfterSeconds));
      response.status(429).json({ error: 'Rate limit exceeded. Please retry later.' });
      return;
    }
    next();
  };

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.use('/api', rateLimitMiddleware, aiRouter);

  // Optionally serve a production build as static assets so a single process
  // hosts both the API and the SPA (simplest deployment).
  if (SERVER_CONFIG.staticDir) {
    app.use(express.static(SERVER_CONFIG.staticDir));
  }

  app.use(handleRouteError);

  return app;
};
