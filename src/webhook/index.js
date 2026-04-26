import verifySignature from './verifier.js';
import routeEvent from './router.js';
import logger from '../utils/logger.js';
import { runReviewPipeline } from '../pipeline.js';
import { handleMergedPR } from '../formatter/changelog.js';
import {
  recordInstallation,
  addReposToInstallation,
  removeReposFromInstallation,
  deleteInstallation,
} from '../installations/registry.js';

const log = logger.child('webhook');

export async function handleWebhook(req, res) {
  const signature = req.headers['x-hub-signature-256'];
  const rawBody = req.body;

  if (!verifySignature(rawBody, signature)) {
    log.warn('signature verification failed');
    return res.status(401).send('Unauthorized');
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.isBuffer(rawBody) ? rawBody.toString('utf-8') : rawBody || '{}');
  } catch (err) {
    return res.status(400).send('Bad JSON');
  }

  const event = req.headers['x-github-event'] || 'unknown';
  const routed = routeEvent(event, payload);

  if (routed.type === 'ping') {
    return res.status(200).json({ ok: true, message: 'pong' });
  }
  if (routed.type === 'ignored') {
    return res.status(200).json({ ok: true, ignored: routed.reason });
  }

  if (routed.type === 'installation') {
    res.status(202).json({ ok: true });
    setImmediate(async () => {
      try {
        if (routed.action === 'created' || routed.action === 'new_permissions_accepted') {
          await recordInstallation({
            installationId: routed.installation.id,
            account: routed.installation.account,
            repos: routed.repositories,
            raw: routed.installation,
          });
        } else if (routed.action === 'deleted' || routed.action === 'suspend') {
          await deleteInstallation(routed.installation.id);
        }
      } catch (err) {
        log.error(`installation ${routed.action} failed: ${err?.message || err}`);
      }
    });
    return;
  }

  if (routed.type === 'installation_repositories') {
    res.status(202).json({ ok: true });
    setImmediate(async () => {
      try {
        if (routed.added.length) await addReposToInstallation(routed.installation.id, routed.added);
        if (routed.removed.length)
          await removeReposFromInstallation(routed.installation.id, routed.removed);
      } catch (err) {
        log.error(`installation_repositories ${routed.action} failed: ${err?.message || err}`);
      }
    });
    return;
  }

  // Serverless environments (Vercel, Lambda) kill the function as soon as the
  // response is sent, so we must AWAIT the pipeline before responding.
  // Traditional long-running servers (Render/Railway/Fly/Docker) respond
  // instantly and defer heavy work for better throughput.
  const isServerless = !!(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (isServerless) {
    try {
      await runRouted(routed);
    } catch (err) {
      log.error('pipeline failed', err?.message || err);
    }
    return res.status(202).json({ ok: true, accepted: true, prNumber: routed.prData?.prNumber });
  }

  res.status(202).json({ ok: true, accepted: true, prNumber: routed.prData?.prNumber });
  setImmediate(async () => {
    try {
      await runRouted(routed);
    } catch (err) {
      log.error('async pipeline failed', err?.message || err);
    }
  });
}

async function runRouted(routed) {
  if (routed.type === 'pr_review') {
    log.info(
      `Processing PR #${routed.prData.prNumber} in ${routed.prData.repo}${routed.prData.installationId ? ` [install ${routed.prData.installationId}]` : ''}`,
    );
    await runReviewPipeline(routed.prData);
  } else if (routed.type === 'pr_merged') {
    log.info(`PR #${routed.prData.prNumber} merged - generating changelog`);
    await handleMergedPR(routed.prData);
  }
}

export default handleWebhook;
