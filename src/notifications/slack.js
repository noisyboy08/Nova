import config from '../config.js';
import logger from '../utils/logger.js';
import { buildSlackBlocks } from '../formatter/card-builder.js';

const log = logger.child('slack');

export async function sendSlack({ prData, analysis }) {
  if (!config.features.slack || !config.notifications.slackWebhook) return;
  try {
    const body = buildSlackBlocks({ prData, analysis });
    const res = await fetch(config.notifications.slackWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) log.warn(`slack returned ${res.status}`);
  } catch (err) {
    log.warn(`slack delivery failed: ${err.message}`);
  }
}

export default sendSlack;
