#!/usr/bin/env node

/**
 * Uptime Monitoring Service
 * Periodically checks all endpoints and alerts on failures
 * 
 * Configuration:
 * - UPTIME_CHECK_INTERVAL_SECONDS: How often to check (default 300 = 5 min)
 * - UPTIME_CHECK_TIMEOUT_SECONDS: Timeout per check (default 10)
 * - UPTIME_ALERT_WEBHOOK: Webhook URL to send alerts to
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import https from 'node:https';
import http from 'node:http';
import logger from '../src/utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const log = logger.child('uptime-monitor');

const INTERVAL_SECONDS = parseInt(process.env.UPTIME_CHECK_INTERVAL_SECONDS || '300', 10);
const TIMEOUT_SECONDS = parseInt(process.env.UPTIME_CHECK_TIMEOUT_SECONDS || '10', 10);
const ALERT_WEBHOOK = process.env.UPTIME_ALERT_WEBHOOK;

const endpoints = [
  {
    name: 'Backend Health',
    url: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/health`,
    timeout: TIMEOUT_SECONDS,
  },
  {
    name: 'Backend Readiness',
    url: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/ready`,
    timeout: TIMEOUT_SECONDS,
  },
  {
    name: 'Dashboard',
    url: `${process.env.DASHBOARD_URL || 'http://localhost:5173'}`,
    timeout: TIMEOUT_SECONDS,
  },
  {
    name: 'Landing Page',
    url: `${process.env.LANDING_URL || 'http://localhost:3001'}`,
    timeout: TIMEOUT_SECONDS,
  },
];

let failureCount = {};
let lastAlertTime = {};

/**
 * Check if URL is healthy
 */
async function checkEndpoint(endpoint) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const timeout = setTimeout(() => {
      resolve({
        ...endpoint,
        status: 'timeout',
        responseTime: TIMEOUT_SECONDS * 1000,
        healthy: false,
        error: 'Request timeout',
      });
    }, TIMEOUT_SECONDS * 1000);

    const url = new URL(endpoint.url);
    const client = url.protocol === 'https:' ? https : http;

    const request = client.get(endpoint.url, (res) => {
      clearTimeout(timeout);
      const responseTime = Date.now() - startTime;

      const isHealthy = res.statusCode >= 200 && res.statusCode < 300;
      resolve({
        ...endpoint,
        status: res.statusCode,
        statusMessage: res.statusMessage,
        responseTime,
        healthy: isHealthy,
      });

      res.on('data', () => {}); // Drain response
      res.on('end', () => {});
    });

    request.on('error', (error) => {
      clearTimeout(timeout);
      const responseTime = Date.now() - startTime;

      resolve({
        ...endpoint,
        status: 'error',
        healthy: false,
        responseTime,
        error: error.message,
      });
    });
  });
}

/**
 * Send alert notification
 */
async function sendAlert(endpoint, result, failureCount) {
  if (!ALERT_WEBHOOK) {
    log.warn(
      { endpoint: endpoint.name, failureCount },
      'UPTIME_ALERT_WEBHOOK not configured'
    );
    return;
  }

  // Don't alert too frequently (max once per 15 minutes)
  const lastAlert = lastAlertTime[endpoint.name];
  if (lastAlert && Date.now() - lastAlert < 15 * 60 * 1000) {
    return;
  }

  const alertMessage = {
    level: failureCount >= 3 ? 'critical' : 'warning',
    service: 'Nova',
    endpoint: endpoint.name,
    url: endpoint.url,
    status: result.status,
    error: result.error,
    responseTime: result.responseTime,
    failureCount,
    timestamp: new Date().toISOString(),
    recoveryUrl: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/health`,
  };

  try {
    const url = new URL(ALERT_WEBHOOK);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    await new Promise((resolve, reject) => {
      const req = (url.protocol === 'https:' ? https : http).request(options, (res) => {
        res.on('data', () => {});
        res.on('end', () => resolve());
      });

      req.on('error', reject);
      req.write(JSON.stringify(alertMessage));
      req.end();
    });

    lastAlertTime[endpoint.name] = Date.now();
    log.info({ alert: alertMessage }, 'Alert sent');
  } catch (error) {
    log.error({ error: error.message }, 'Failed to send alert');
  }
}

/**
 * Check all endpoints
 */
async function checkAllEndpoints() {
  log.debug('Starting health check round...');

  const results = await Promise.all(endpoints.map(checkEndpoint));

  const summary = {
    timestamp: new Date().toISOString(),
    checks: results,
    healthy: results.every(r => r.healthy),
    failureCount: results.filter(r => !r.healthy).length,
  };

  // Log results
  for (const result of results) {
    if (result.healthy) {
      log.debug(
        {
          endpoint: result.name,
          status: result.status,
          responseTime: result.responseTime,
        },
        '✓ Endpoint healthy'
      );

      // Reset failure count on success
      failureCount[result.name] = 0;
    } else {
      failureCount[result.name] = (failureCount[result.name] || 0) + 1;

      log.warn(
        {
          endpoint: result.name,
          status: result.status,
          error: result.error,
          responseTime: result.responseTime,
          failureCount: failureCount[result.name],
        },
        '✗ Endpoint unhealthy'
      );

      // Send alert after 2 consecutive failures
      if (failureCount[result.name] >= 2) {
        await sendAlert(result, result, failureCount[result.name]);
      }
    }
  }

  return summary;
}

/**
 * Express endpoint for uptime status
 */
export function uptimeStatusEndpoint(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  res.json({
    uptime: process.uptime(),
    checkInterval: INTERVAL_SECONDS,
    checkTimeout: TIMEOUT_SECONDS,
    failureCount,
    lastCheck: new Date().toISOString(),
  });
}

/**
 * Start monitoring
 */
export function startMonitoring() {
  log.info(`Starting uptime monitoring (${INTERVAL_SECONDS}s interval)`);

  // Initial check
  checkAllEndpoints().catch((error) => {
    log.error({ error: error.message }, 'Initial health check failed');
  });

  // Set up periodic checks
  setInterval(() => {
    checkAllEndpoints().catch((error) => {
      log.error({ error: error.message }, 'Periodic health check failed');
    });
  }, INTERVAL_SECONDS * 1000);
}

export default {
  checkAllEndpoints,
  startMonitoring,
  uptimeStatusEndpoint,
};
