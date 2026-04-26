/**
 * Vercel serverless entry point.
 *
 * Vercel invokes this function for every request matched by vercel.json
 * (a catch-all rewrite routes everything here). We hand the request to the
 * same Express app used by the standalone server — so every route works
 * identically: /github-webhook, /health, /api/*, /install, /setup, /, etc.
 *
 * Required env vars (set in Vercel dashboard):
 *   GITHUB_WEBHOOK_SECRET          (required)
 *   UPSTASH_REDIS_REST_URL         (required — persistent state)
 *   UPSTASH_REDIS_REST_TOKEN       (required)
 *
 *   # pick ONE:
 *   GITHUB_TOKEN                   — PAT mode
 *   GITHUB_APP_ID / CLIENT_ID / PRIVATE_KEY / SLUG  — GitHub App mode
 *
 *   # optional:
 *   ANTHROPIC_API_KEY + FEATURE_AI=true
 *   CRON_SECRET                    — guards /internal/cron/*
 */
import { createApp } from '../src/app.js';

const app = createApp({ serveDashboard: false });

export default function handler(req, res) {
  return app(req, res);
}

export const config = {
  api: {
    bodyParser: false,
  },
};
