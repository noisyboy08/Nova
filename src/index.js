import cron from 'node-cron';
import config from './config.js';
import logger from './utils/logger.js';
import { createApp } from './app.js';
import { runPatternSweep } from './learning/pattern-detector.js';
import { isAppAuthEnabled } from './github/app-auth.js';
import { storageBackend } from './storage/index.js';

const log = logger.child('server');
const app = createApp();

app.listen(config.server.port, () => {
  log.info(`ClawReview listening on :${config.server.port} (${config.server.env})`);
  log.info(`Personality: ${config.review.personality}`);
  log.info(`Storage: ${storageBackend()}`);
  log.info(
    `Auth mode: ${isAppAuthEnabled() ? 'GitHub App' : config.github.token ? 'PAT' : 'none (warning!)'}`,
  );
  const enabled = Object.entries(config.features)
    .filter(([, v]) => v)
    .map(([k]) => k);
  log.info(`Enabled features: ${enabled.join(', ')}`);
});

if (config.features.learning) {
  cron.schedule('0 3 * * 0', async () => {
    log.info('Running weekly pattern sweep');
    try {
      const count = await runPatternSweep();
      log.info(`Pattern sweep updated ${count} author(s)`);
    } catch (err) {
      log.warn(`pattern sweep failed: ${err.message}`);
    }
  });
}

process.on('unhandledRejection', (reason) => {
  log.error('unhandledRejection', reason?.message || reason);
});
process.on('uncaughtException', (err) => {
  log.error('uncaughtException', err?.message || err);
});
