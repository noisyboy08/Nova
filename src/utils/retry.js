import logger from './logger.js';

const log = logger.child('retry');

export async function retry(fn, { tries = 3, baseDelay = 500, factor = 3, onError } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (onError) onError(err, attempt);
      if (attempt === tries) break;
      const wait = baseDelay * Math.pow(factor, attempt - 1);
      log.warn(`attempt ${attempt} failed: ${err.message}, retrying in ${wait}ms`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastErr;
}

export default retry;
