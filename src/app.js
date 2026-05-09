/**
 * Reusable Express app factory. Used by:
 *   - src/index.js         → standard long-running server (Render/Railway/Fly/Docker/local)
 *   - api/index.js         → Vercel serverless entry
 *   - tests                → supertest-style direct invocation
 *
 * Zero side effects on import — call createApp() to build a fresh instance.
 */
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from './config.js';
import logger from './utils/logger.js';
import handleWebhook from './webhook/index.js';
import createApiRouter from './api.js';
import { isAppAuthEnabled } from './github/app-auth.js';
import { stats as installStats } from './installations/registry.js';
import { renderInstallNotConfiguredPage, renderSetupPage, renderSigninPage } from './landing.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const log = logger.child('app');
const BASE_URL = config.publicUrl || `http://localhost:${config.server.port}`;
const LANDING_URL = process.env.LANDING_URL
  || (config.server.env === 'production' ? BASE_URL : 'http://localhost:3001');

function normalizeOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function buildAllowedOrigins() {
  const fromEnv = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map(normalizeOrigin)
    .filter(Boolean);

  const defaults = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    normalizeOrigin(config.publicUrl),
    normalizeOrigin(LANDING_URL),
  ].filter(Boolean);

  return new Set([...defaults, ...fromEnv]);
}

export function createApp({ serveDashboard = true } = {}) {
  const app = express();
  const allowedOrigins = buildAllowedOrigins();

  app.use(cors({
    origin(origin, callback) {
      // Allow server-to-server, curl, and health checks without Origin.
      if (!origin) return callback(null, true);
      const normalized = normalizeOrigin(origin);
      if (normalized && allowedOrigins.has(normalized)) return callback(null, true);
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
  }));

  // Canonical landing page.
  app.get('/', (req, res) => {
    const landingHtmlPath = path.resolve(__dirname, '..', 'landing.html');
    if (fs.existsSync(landingHtmlPath)) {
      res.sendFile(landingHtmlPath);
    } else {
      res.redirect(302, LANDING_URL);
    }
  });

  // Services info endpoint
  app.get('/api/services', (req, res) => {
    res.json({
      status: 'ok',
      services: {
        backend: { name: 'Backend API', url: BASE_URL, status: 'running' },
        dashboard: { name: 'Dashboard', url: `${BASE_URL}/dashboard`, status: 'running' },
        landing: { name: 'Landing Page', url: LANDING_URL, status: 'running' },
      },
    });
  });

  // GitHub webhook handler
  app.post(
    '/github-webhook',
    express.raw({ type: 'application/json', limit: '25mb' }),
    handleWebhook,
  );

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      skill: 'clawreview',
      version: '1.1.0',
      personality: config.review.personality,
      features: config.features,
      auth: {
        githubApp: isAppAuthEnabled(),
        pat: Boolean(config.github.token),
      },
      storage: process.env.UPSTASH_REDIS_REST_URL ? 'upstash' : 'lowdb',
      uptime: process.uptime(),
    });
  });

  // GitHub app install redirect
  app.get('/install', (req, res) => {
    const slug = config.github.app.slug;
    const legacyPlaceholder = ['openclaw', 'nora', 'nova'].includes(String(slug).toLowerCase());
    if (!slug || legacyPlaceholder) {
      return res.status(200).type('html').send(renderInstallNotConfiguredPage({ slug }));
    }
    res.redirect(302, `https://github.com/apps/${slug}/installations/new`);
  });

  app.get('/signin', (req, res) => {
    const slug = config.github.app.slug;
    const legacyPlaceholder = ['openclaw', 'nora', 'nova'].includes(String(slug).toLowerCase());
    const appEnabled = isAppAuthEnabled() && slug && !legacyPlaceholder;
    res.type('html').send(renderSigninPage({
      appEnabled,
      installUrl: appEnabled ? `https://github.com/apps/${slug}/installations/new` : null,
    }));
  });

  // Setup page
  app.get('/setup', async (req, res) => {
    const installationId = req.query.installation_id;
    const setupAction = req.query.setup_action;
    const stats = await installStats().catch(() => ({ installations: 0, repos: 0 }));
    res.type('html').send(renderSetupPage({ installationId, setupAction, stats }));
  });

  // API routes
  app.use('/api', createApiRouter());

  if (serveDashboard) {
    const candidates = [
      path.resolve(__dirname, '..', 'public', 'dashboard'),
      path.resolve(__dirname, '..', 'dashboard', 'dist'),
    ];
    const distDir = candidates.find((c) => fs.existsSync(c));
    if (distDir) {
      app.get('/dashboard', (req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
      app.use('/dashboard', express.static(distDir, { index: 'index.html' }));
      app.get('/dashboard/*', (req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
      log.info(`Serving dashboard from ${distDir}`);
    } else {
      // Local-dev fallback when Vite dashboard is running separately.
      app.get('/dashboard', (req, res) => {
        res.redirect('http://localhost:5173/dashboard/');
      });
    }
  }

  async function handlePatternSweep(req, res) {
    const token = req.query.token || req.headers['x-cron-token'];
    const auth = req.headers.authorization;
    const validBearer = process.env.CRON_SECRET && auth === `Bearer ${process.env.CRON_SECRET}`;
    const validToken = process.env.CRON_SECRET && token === process.env.CRON_SECRET;
    if (!validBearer && !validToken) {
      return res.status(401).json({ ok: false, error: 'bad_token' });
    }
    const { runPatternSweep } = await import('./learning/pattern-detector.js');
    const count = await runPatternSweep();
    res.json({ ok: true, updated: count });
  }

  // Vercel Cron invokes GET. POST remains useful for local/manual operations.
  app.get('/internal/cron/pattern-sweep', handlePatternSweep);
  app.post('/internal/cron/pattern-sweep', express.json(), handlePatternSweep);

  app.use((err, req, res, next) => {
    log.error(`unhandled: ${err.message}`);
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}

export default createApp;
