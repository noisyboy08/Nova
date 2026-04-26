import crypto from 'node:crypto';
import config from '../config.js';

export function verifySignature(rawBody, signatureHeader) {
  if (!config.github.webhookSecret) {
    if (config.server.env !== 'production') return true;
    return false;
  }
  if (!signatureHeader || typeof signatureHeader !== 'string') return false;

  const hmac = crypto.createHmac('sha256', config.github.webhookSecret);
  const buffer = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody || '');
  const digest = 'sha256=' + hmac.update(buffer).digest('hex');

  try {
    const a = Buffer.from(digest);
    const b = Buffer.from(signatureHeader);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export default verifySignature;
