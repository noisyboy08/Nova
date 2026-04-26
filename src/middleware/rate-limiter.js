/**
 * Rate Limiting Middleware
 * Protects API and webhook endpoints from abuse
 */

const DEFAULT_WINDOW_MS = 900000; // 15 minutes
const DEFAULT_MAX_REQUESTS = 100;

/**
 * In-memory store for rate limiting
 * In production, use Redis for distributed rate limiting
 */
class RateLimitStore {
  constructor() {
    this.data = new Map();
  }

  increment(key) {
    const current = this.data.get(key) || { count: 0, resetTime: Date.now() + DEFAULT_WINDOW_MS };
    
    if (Date.now() > current.resetTime) {
      // Reset window
      return this.data.set(key, { count: 1, resetTime: Date.now() + DEFAULT_WINDOW_MS });
    }

    current.count++;
    this.data.set(key, current);
    return current;
  }

  isLimited(key, maxRequests, windowMs) {
    const entry = this.data.get(key);
    if (!entry) return false;

    if (Date.now() > entry.resetTime) {
      this.data.delete(key);
      return false;
    }

    return entry.count >= maxRequests;
  }

  getResetTime(key) {
    const entry = this.data.get(key);
    return entry ? entry.resetTime : null;
  }

  clear() {
    this.data.clear();
  }
}

const store = new RateLimitStore();

/**
 * Rate limiting middleware factory
 * @param {number} maxRequests - Max requests per window
 * @param {number} windowMs - Time window in milliseconds
 * @param {string} keyGenerator - Function to extract rate limit key from request
 */
export function rateLimit(maxRequests, windowMs = DEFAULT_WINDOW_MS, keyGenerator = (req) => req.ip) {
  return (req, res, next) => {
    const key = keyGenerator(req);
    const store_entry = store.increment(key);

    // Set rate limit headers
    const resetTime = store.getResetTime(key);
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - store_entry.count));
    res.setHeader('X-RateLimit-Reset', resetTime);

    // Check if limited
    if (store.isLimited(key, maxRequests, windowMs)) {
      return res.status(429).json({
        status: 'rate_limited',
        message: `Too many requests. Max ${maxRequests} per ${(windowMs / 1000 / 60).toFixed(0)} minutes.`,
        retryAfter: Math.ceil((resetTime - Date.now()) / 1000),
      });
    }

    next();
  };
}

/**
 * API rate limiter - generic endpoint protection
 */
export function apiRateLimit(req, res, next) {
  const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10);
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10);

  return rateLimit(maxRequests, windowMs)(req, res, next);
}

/**
 * Webhook rate limiter - stricter for webhooks
 */
export function webhookRateLimit(req, res, next) {
  const maxRequests = parseInt(process.env.WEBHOOK_RATE_LIMIT_MAX_REQUESTS || '50', 10);
  const windowMs = parseInt(process.env.WEBHOOK_RATE_LIMIT_WINDOW_MS || '60000', 10);

  // Use GitHub repo as key to allow different repos different limits
  const keyGenerator = (req) => `webhook-${req.headers['x-github-repository'] || req.ip}`;

  return rateLimit(maxRequests, windowMs, keyGenerator)(req, res, next);
}

/**
 * Reset rate limits (for testing/administration)
 */
export function resetRateLimits(req, res, next) {
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  store.clear();
  res.json({ message: 'Rate limits reset' });
}

export default {
  rateLimit,
  apiRateLimit,
  webhookRateLimit,
  resetRateLimits,
};
