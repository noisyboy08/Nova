import sendSlack from './slack.js';
import sendTelegram from './telegram.js';
import sendDiscord from './discord.js';

export async function notifyAll(ctx) {
  await Promise.allSettled([sendSlack(ctx), sendTelegram(ctx), sendDiscord(ctx)]);
}

export { sendSlack, sendTelegram, sendDiscord };
export default notifyAll;
