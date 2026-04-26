#!/usr/bin/env node

/**
 * Health Gate Script
 * Runs before application startup to verify production requirements
 * Fails hard if critical configuration is missing
 * 
 * Usage: node scripts/health-gate.js
 * Exit codes:
 *   0 = All checks passed
 *   1 = Missing critical configuration
 *   2 = Invalid configuration
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const STARTUP_TIMEOUT = parseInt(process.env.STARTUP_TIMEOUT_SECONDS || '30', 10);

let checksPassed = 0;
let checksFailed = 0;

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(level, message) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [HEALTH-GATE] [${level}]`;
  console.log(`${prefix} ${message}`);
}

function checkPass(name) {
  checksPassed++;
  log('INFO', `✓ ${colors.green}${name}${colors.reset}`);
}

function checkFail(name, reason) {
  checksFailed++;
  log('ERROR', `✗ ${colors.red}${name}${colors.reset}: ${reason}`);
}

function checkWarn(name, reason) {
  log('WARN', `⚠ ${colors.yellow}${name}${colors.reset}: ${reason}`);
}

// Verification checks
const checks = {
  nodeVersion: () => {
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0], 10);
    if (majorVersion >= 20) {
      checkPass(`Node.js version (${nodeVersion})`);
    } else {
      checkFail('Node.js version', `Expected v20+, got ${nodeVersion}`);
    }
  },

  environment: () => {
    if (NODE_ENV === 'production' && !process.env.PUBLIC_URL) {
      checkFail('PUBLIC_URL', 'Required in production');
    } else if (NODE_ENV === 'production') {
      checkPass('PUBLIC_URL configured');
    } else {
      checkWarn('PUBLIC_URL', 'Not set in development');
    }
  },

  githubAuth: () => {
    const hasAppAuth = process.env.GITHUB_APP_ID &&
                       process.env.GITHUB_APP_CLIENT_ID &&
                       process.env.GITHUB_APP_CLIENT_SECRET;
    const hasPatAuth = process.env.GITHUB_TOKEN;
    const hasWebhookSecret = process.env.GITHUB_WEBHOOK_SECRET;

    if (NODE_ENV === 'production') {
      if (hasAppAuth) {
        checkPass('GitHub App authentication (production)');
      } else if (hasPatAuth) {
        checkWarn('GitHub PAT authentication', 'Using fallback in production');
      } else {
        checkFail('GitHub authentication', 'No auth method configured');
      }
    } else {
      if (hasAppAuth || hasPatAuth) {
        checkPass('GitHub authentication');
      } else {
        checkWarn('GitHub authentication', 'Not configured in development');
      }
    }

    if (!hasWebhookSecret) {
      checkWarn('GitHub webhook secret', 'Not configured');
    } else {
      checkPass('GitHub webhook secret');
    }
  },

  storage: () => {
    const hasRedis = process.env.UPSTASH_REDIS_REST_URL || process.env.REDIS_URL;
    const hasDatabase = process.env.DATABASE_URL;

    if (NODE_ENV === 'production') {
      if (!hasRedis && !hasDatabase) {
        checkWarn('Persistent storage', 'Using file-based storage (lowdb) - not recommended for production');
      } else if (hasRedis) {
        checkPass('Redis storage configured');
      } else if (hasDatabase) {
        checkPass('Database storage configured');
      }
    } else {
      checkPass('Storage (development mode)');
    }
  },

  corsConfig: () => {
    if (NODE_ENV === 'production' && !process.env.CORS_ORIGINS) {
      checkWarn('CORS_ORIGINS', 'Not explicitly configured in production');
    } else if (process.env.CORS_ORIGINS) {
      checkPass('CORS configuration');
    } else {
      checkPass('CORS (default development settings)');
    }
  },

  rateLimiting: () => {
    if (process.env.RATE_LIMIT_MAX_REQUESTS) {
      checkPass('Rate limiting configured');
    } else {
      checkWarn('Rate limiting', 'Not configured');
    }
  },

  logging: () => {
    const logLevel = process.env.LOG_LEVEL || 'info';
    if (['debug', 'info', 'warn', 'error'].includes(logLevel)) {
      checkPass(`Logging configured (level: ${logLevel})`);
    } else {
      checkWarn('Logging level', `Unknown level: ${logLevel}`);
    }
  },

  monitoring: () => {
    if (NODE_ENV === 'production') {
      if (process.env.SENTRY_DSN || process.env.DATADOG_API_KEY) {
        checkPass('Monitoring enabled (production)');
      } else {
        checkWarn('Monitoring', 'No error tracking configured in production');
      }
    } else {
      checkPass('Monitoring (development)');
    }
  },

  backup: () => {
    if (NODE_ENV === 'production') {
      if (process.env.BACKUP_ENABLED === 'true') {
        if (process.env.S3_BUCKET) {
          checkPass('Backup configured (S3)');
        } else {
          checkWarn('Backup', 'Enabled but S3 not configured');
        }
      } else {
        checkWarn('Backup', 'Disabled in production');
      }
    } else {
      checkPass('Backup (development)');
    }
  },

  secretRotation: () => {
    if (NODE_ENV === 'production') {
      if (process.env.SECRET_ROTATION_INTERVAL_DAYS) {
        checkPass(`Secret rotation configured (every ${process.env.SECRET_ROTATION_INTERVAL_DAYS} days)`);
      } else {
        checkWarn('Secret rotation', 'Not configured in production');
      }
    } else {
      checkPass('Secret rotation (development)');
    }
  },
};

// Run all checks
async function runChecks() {
  log('INFO', `Starting health gate checks (NODE_ENV=${NODE_ENV})...`);
  log('INFO', '═'.repeat(60));

  for (const [name, check] of Object.entries(checks)) {
    try {
      await check();
    } catch (error) {
      checkFail(name, error.message);
    }
  }

  log('INFO', '═'.repeat(60));
  const total = checksPassed + checksFailed;
  log('INFO', `Health gate complete: ${colors.green}${checksPassed}${colors.reset} passed, ${colors.red}${checksFailed}${colors.reset} failed`);

  if (checksFailed > 0) {
    log('ERROR', 'Critical checks failed. Startup aborted.');
    process.exit(1);
  }

  log('INFO', `${colors.green}✓ All critical checks passed. Safe to start.${colors.reset}`);
  process.exit(0);
}

// Run with timeout
setTimeout(() => {
  log('ERROR', `Health gate timeout after ${STARTUP_TIMEOUT}s`);
  process.exit(2);
}, STARTUP_TIMEOUT * 1000);

runChecks().catch((error) => {
  log('ERROR', `Unexpected error: ${error.message}`);
  process.exit(2);
});
