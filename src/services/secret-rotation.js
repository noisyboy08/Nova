#!/usr/bin/env node

/**
 * Secret Rotation Service
 * Rotates webhook secret and GitHub App secrets periodically
 * 
 * Configuration:
 * - SECRET_ROTATION_INTERVAL_DAYS: How often to rotate (default 90)
 * - SECRET_ROTATION_ENABLED: Enable/disable rotation (default true in production)
 * - CRON_SECRET: Authentication token for cron endpoints
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import crypto from 'node:crypto';
import logger from '../src/utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const log = logger.child('secret-rotation');

const ROTATION_ENABLED = process.env.SECRET_ROTATION_ENABLED !== 'false';
const ROTATION_INTERVAL_DAYS = parseInt(process.env.SECRET_ROTATION_INTERVAL_DAYS || '90', 10);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const SECRETS_LOG_FILE = path.join(DATA_DIR, 'secret-rotation-log.json');

/**
 * Generate a new secret
 */
function generateSecret() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Load rotation history
 */
function loadRotationHistory() {
  try {
    if (fs.existsSync(SECRETS_LOG_FILE)) {
      return JSON.parse(fs.readFileSync(SECRETS_LOG_FILE, 'utf-8'));
    }
  } catch (error) {
    log.warn({ error: error.message }, 'Failed to load rotation history');
  }

  return {
    rotations: [],
    secrets: {},
  };
}

/**
 * Save rotation history
 */
function saveRotationHistory(history) {
  try {
    fs.writeFileSync(SECRETS_LOG_FILE, JSON.stringify(history, null, 2));
  } catch (error) {
    log.error({ error: error.message }, 'Failed to save rotation history');
  }
}

/**
 * Check if rotation is needed
 */
function isRotationNeeded(history) {
  if (history.rotations.length === 0) {
    return true;
  }

  const lastRotation = new Date(history.rotations[history.rotations.length - 1].timestamp);
  const daysSinceRotation = (Date.now() - lastRotation.getTime()) / (1000 * 60 * 60 * 24);

  return daysSinceRotation >= ROTATION_INTERVAL_DAYS;
}

/**
 * Rotate webhook secret
 */
async function rotateWebhookSecret(storage) {
  try {
    const oldSecret = process.env.GITHUB_WEBHOOK_SECRET;
    const newSecret = generateSecret();

    // Store old secret for verification window (7 days)
    const secretHistory = {
      old: oldSecret,
      new: newSecret,
      rotatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    await storage.set('webhook_secret_history', secretHistory, {
      expiresIn: 7 * 24 * 60 * 60, // 7 days
    });

    log.info(
      {
        oldSecret: oldSecret?.slice(-8),
        newSecret: newSecret.slice(-8),
      },
      'Webhook secret rotated'
    );

    // Return new secret (caller should update .env)
    return newSecret;
  } catch (error) {
    log.error({ error: error.message }, 'Failed to rotate webhook secret');
    throw error;
  }
}

/**
 * Rotate GitHub App secrets
 */
async function rotateAppSecrets(storage) {
  try {
    const oldSecret = process.env.GITHUB_APP_CLIENT_SECRET;
    const newSecret = generateSecret();

    // Store old secret for verification window
    const secretHistory = {
      old: oldSecret,
      new: newSecret,
      rotatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };

    await storage.set('app_secret_history', secretHistory, {
      expiresIn: 30 * 24 * 60 * 60, // 30 days
    });

    log.info(
      {
        oldSecret: oldSecret?.slice(-8),
        newSecret: newSecret.slice(-8),
      },
      'GitHub App secret rotated'
    );

    return newSecret;
  } catch (error) {
    log.error({ error: error.message }, 'Failed to rotate GitHub App secret');
    throw error;
  }
}

/**
 * Main rotation function
 */
async function performRotation(storage) {
  if (!ROTATION_ENABLED) {
    log.info('Secret rotation is disabled');
    return;
  }

  log.info('Starting secret rotation check...');

  const history = loadRotationHistory();

  if (!isRotationNeeded(history)) {
    const lastRotation = history.rotations[history.rotations.length - 1];
    const daysSinceRotation = (Date.now() - new Date(lastRotation.timestamp).getTime()) / (1000 * 60 * 60 * 24);
    log.info(
      { daysSinceRotation: daysSinceRotation.toFixed(1), intervalDays: ROTATION_INTERVAL_DAYS },
      'Rotation not yet needed'
    );
    return;
  }

  log.warn('Secret rotation required!');

  try {
    const rotation = {
      timestamp: new Date().toISOString(),
      secrets: {},
    };

    // Rotate webhook secret
    if (process.env.GITHUB_WEBHOOK_SECRET) {
      rotation.secrets.webhook = await rotateWebhookSecret(storage);
    }

    // Rotate app secrets
    if (process.env.GITHUB_APP_CLIENT_SECRET) {
      rotation.secrets.app = await rotateAppSecrets(storage);
    }

    // Record rotation
    history.rotations.push(rotation);
    saveRotationHistory(history);

    log.info(
      { rotation },
      'Secret rotation completed successfully'
    );

    // Alert team about rotation
    log.warn(
      {
        action: 'Update these environment variables:',
        newWebhookSecret: rotation.secrets.webhook,
        newAppSecret: rotation.secrets.app,
      },
      'Secrets rotated - update production .env'
    );

    return rotation;
  } catch (error) {
    log.error({ error: error.message }, 'Secret rotation failed');
    throw error;
  }
}

/**
 * Express endpoint for manual rotation
 */
export function secretRotationEndpoint(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    performRotation(req.app.locals.storage).then((result) => {
      res.json({
        status: 'rotation_complete',
        data: result,
      });
    }).catch((error) => {
      res.status(500).json({
        error: 'Rotation failed',
        message: error.message,
      });
    });
  } catch (error) {
    res.status(500).json({
      error: 'Rotation failed',
      message: error.message,
    });
  }
}

/**
 * Get rotation status
 */
export function rotationStatusEndpoint(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const history = loadRotationHistory();
  const lastRotation = history.rotations[history.rotations.length - 1];
  const daysSinceRotation = lastRotation
    ? (Date.now() - new Date(lastRotation.timestamp).getTime()) / (1000 * 60 * 60 * 24)
    : null;

  res.json({
    rotationEnabled: ROTATION_ENABLED,
    rotationIntervalDays: ROTATION_INTERVAL_DAYS,
    lastRotation,
    daysSinceLastRotation: daysSinceRotation?.toFixed(1),
    nextRotationDue: daysSinceRotation >= ROTATION_INTERVAL_DAYS,
  });
}

export default {
  performRotation,
  secretRotationEndpoint,
  rotationStatusEndpoint,
};
