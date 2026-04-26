import config from '../config.js';
import logger from '../utils/logger.js';
import { buildTelegramMessage } from '../formatter/card-builder.js';

const log = logger.child('telegram');

export async function sendTelegram({ prData, analysis, urgent = false }) {
  if (!config.features.telegram) return;
  const token = config.notifications.telegramBotToken;
  const chatId = config.notifications.telegramChatId;
  if (!token || !chatId) return;

  try {
    const text = (urgent ? '🚨 URGENT — ' : '') + buildTelegramMessage({ prData, analysis });
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'MarkdownV2',
        disable_web_page_preview: false,
      }),
    });
    if (!res.ok) log.warn(`telegram returned ${res.status}`);
  } catch (err) {
    log.warn(`telegram delivery failed: ${err.message}`);
  }
}

export default sendTelegram;
