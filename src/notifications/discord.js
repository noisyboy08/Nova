import config from '../config.js';
import logger from '../utils/logger.js';
import { buildDiscordEmbed } from '../formatter/card-builder.js';

const log = logger.child('discord');

export async function sendDiscord({ prData, analysis }) {
  if (!config.features.discord || !config.notifications.discordWebhook) return;
  try {
    const body = buildDiscordEmbed({ prData, analysis });
    const res = await fetch(config.notifications.discordWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) log.warn(`discord returned ${res.status}`);
  } catch (err) {
    log.warn(`discord delivery failed: ${err.message}`);
  }
}

export default sendDiscord;
