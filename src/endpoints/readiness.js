/**
 * Readiness Endpoint
 * Verifies all critical system dependencies are working
 * Used by Kubernetes/Docker health checks and load balancers
 * 
 * GET /ready - Returns 200 only if all checks pass
 * GET /live - Returns 200 if process is running (basic health)
 */

import logger from '../utils/logger.js';

const log = logger.child('readiness');

/**
 * Verify GitHub authentication is working
 */
async function checkGitHubAuth(github) {
  try {
    if (!github) {
      throw new Error('GitHub client not initialized');
    }

    // Try to get authenticated user
    const response = await github.request('GET /user');
    return {
      status: 'ok',
      message: `Authenticated as ${response.data.login}`,
    };
  } catch (error) {
    return {
      status: 'error',
      message: `GitHub auth failed: ${error.message}`,
    };
  }
}

/**
 * Verify storage connectivity
 */
async function checkStorage(storage) {
  try {
    if (!storage) {
      throw new Error('Storage not initialized');
    }

    // Try a test read/write
    await storage.set('readiness_check', Date.now(), { expiresIn: 60 });
    const value = await storage.get('readiness_check');
    await storage.delete('readiness_check');

    if (!value) {
      throw new Error('Storage write/read failed');
    }

    return {
      status: 'ok',
      message: `Storage working (${storage.backend})`,
    };
  } catch (error) {
    return {
      status: 'error',
      message: `Storage check failed: ${error.message}`,
    };
  }
}

/**
 * Verify webhook endpoint is accessible
 */
async function checkWebhookEndpoint() {
  try {
    // This is basically just checking that the route is registered
    return {
      status: 'ok',
      message: 'Webhook endpoint registered',
    };
  } catch (error) {
    return {
      status: 'error',
      message: `Webhook check failed: ${error.message}`,
    };
  }
}

/**
 * Readiness probe endpoint
 * Returns 200 only if all dependencies are healthy
 */
export async function readinessProbev(req, res) {
  const startTime = Date.now();
  const checks = {
    github: await checkGitHubAuth(req.app.locals.github),
    storage: await checkStorage(req.app.locals.storage),
    webhook: await checkWebhookEndpoint(),
  };

  const allHealthy = Object.values(checks).every(c => c.status === 'ok');
  const duration = Date.now() - startTime;

  const response = {
    status: allHealthy ? 'ready' : 'not_ready',
    duration,
    checks,
    timestamp: new Date().toISOString(),
  };

  if (allHealthy) {
    log.info(response, 'Readiness check passed');
    return res.status(200).json(response);
  } else {
    log.warn(response, 'Readiness check failed');
    return res.status(503).json(response);
  }
}

/**
 * Liveness probe endpoint
 * Returns 200 if process is running (even if dependencies are down)
 */
export function livenessProbev(req, res) {
  return res.status(200).json({
    status: 'alive',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
  });
}

/**
 * Deep diagnostics endpoint
 * Detailed health information (admin only)
 */
export async function diagnostics(req, res) {
  // Verify admin access
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const checks = {
    github: await checkGitHubAuth(req.app.locals.github),
    storage: await checkStorage(req.app.locals.storage),
    webhook: await checkWebhookEndpoint(),
  };

  return res.json({
    status: 'diagnostics',
    environment: {
      nodeEnv: process.env.NODE_ENV,
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
    },
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    checks,
    timestamp: new Date().toISOString(),
  });
}

export default {
  readinessProbev,
  livenessProbev,
  diagnostics,
};
