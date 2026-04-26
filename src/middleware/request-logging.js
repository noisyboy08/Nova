/**
 * Structured Request Logging Middleware
 * Adds correlation IDs for tracing across services
 * Logs all requests with structured format for analysis
 */

import { v4 as uuidv4 } from 'uuid';
import logger from './logger.js';

const requestLogger = logger.child('http');

/**
 * Generate or extract correlation ID
 */
function getCorrelationId(req) {
  // Check if client provided one
  const clientId = req.headers['x-correlation-id'] || req.headers['x-request-id'];
  if (clientId) return clientId;

  // Generate new one
  return uuidv4();
}

/**
 * Structured request logging middleware
 */
export function structuredLogging(req, res, next) {
  const startTime = Date.now();
  const correlationId = getCorrelationId(req);

  // Attach to request for use in handlers
  req.correlationId = correlationId;
  req.startTime = startTime;

  // Add correlation ID to response headers
  res.setHeader('X-Correlation-ID', correlationId);

  // Log request
  const logLevel = process.env.REQUEST_LOG_LEVEL || 'debug';
  if (logLevel === 'debug') {
    requestLogger.debug(
      {
        correlationId,
        method: req.method,
        path: req.path,
        query: req.query,
        ip: req.ip,
        userAgent: req.get('user-agent'),
      },
      'Request received'
    );
  }

  // Override res.json to log response
  const originalJson = res.json.bind(res);
  res.json = function(data) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    requestLogger.info(
      {
        correlationId,
        method: req.method,
        path: req.path,
        statusCode,
        duration,
        ip: req.ip,
      },
      `${req.method} ${req.path} ${statusCode} ${duration}ms`
    );

    return originalJson(data);
  };

  // Handle errors
  const originalSend = res.send.bind(res);
  res.send = function(data) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    if (statusCode >= 400) {
      requestLogger.warn(
        {
          correlationId,
          method: req.method,
          path: req.path,
          statusCode,
          duration,
          ip: req.ip,
          error: data?.error || data?.message,
        },
        `Error: ${req.method} ${req.path} ${statusCode}`
      );
    } else {
      requestLogger.info(
        {
          correlationId,
          method: req.method,
          path: req.path,
          statusCode,
          duration,
        },
        `${req.method} ${req.path} ${statusCode}`
      );
    }

    return originalSend(data);
  };

  next();
}

export default structuredLogging;
