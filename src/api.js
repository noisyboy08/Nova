import express from 'express';
import { getAllReviews, getReviewsForRepo, getReviewsByAuthor, getLeaderboard, getAuthorPatterns } from './learning/index.js';
import config from './config.js';
import { listInstallations, stats as installStats } from './installations/registry.js';
import { isAppAuthEnabled } from './github/app-auth.js';
import { ghFetch } from './github/index.js';
import runReviewPipeline from './pipeline.js';
import logger from './utils/logger.js';

export function createApiRouter() {
  const router = express.Router();

  router.get('/stats', async (req, res) => {
    const reviews = await getAllReviews();
    const total = reviews.length;
    const approved = reviews.filter((r) => r.verdict === 'APPROVED').length;
    const needsChanges = reviews.filter((r) => r.verdict === 'NEEDS_CHANGES').length;
    const fyi = reviews.filter((r) => r.verdict === 'FYI_ONLY').length;
    const avgRisk = total ? Math.round(reviews.reduce((s, r) => s + (r.riskScore || 0), 0) / total) : 0;
    const secretsFound = reviews.reduce((s, r) => s + (r.secretsFound || 0), 0);
    const repos = [...new Set(reviews.map((r) => r.repo))];

    const riskLevels = reviews.reduce(
      (acc, r) => {
        acc[r.riskLevel || 'low'] = (acc[r.riskLevel || 'low'] || 0) + 1;
        return acc;
      },
      { low: 0, medium: 0, high: 0, critical: 0 },
    );

    res.json({
      total,
      approved,
      needsChanges,
      fyiOnly: fyi,
      avgRisk,
      secretsFound,
      repos,
      riskLevels,
      approvalRate: total ? Math.round((approved / total) * 100) : 0,
    });
  });

  router.get('/reviews', async (req, res) => {
    const reviews = await getAllReviews();
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
    res.json({ reviews: reviews.slice(0, limit), total: reviews.length });
  });

  router.get('/reviews/:owner/:repo', async (req, res) => {
    const repo = `${req.params.owner}/${req.params.repo}`;
    res.json({ reviews: await getReviewsForRepo(repo) });
  });

  router.get('/reviews/author/:author', async (req, res) => {
    res.json({ reviews: await getReviewsByAuthor(req.params.author) });
  });

  router.get('/leaderboard', async (req, res) => {
    const board = await getLeaderboard();
    res.json({ leaderboard: board });
  });

  router.get('/security', async (req, res) => {
    const reviews = await getAllReviews();
    const secretsTimeline = reviews
      .filter((r) => r.secretsFound > 0)
      .map((r) => ({ date: r.createdAt, count: r.secretsFound, repo: r.repo, pr: r.prNumber }));
    const owaspCounts = {};
    for (const r of reviews) {
      for (const o of r.owasp || []) {
        if (o.status === 'FAIL') owaspCounts[o.code] = (owaspCounts[o.code] || 0) + 1;
      }
    }
    const totalCves = reviews.reduce((s, r) => s + (r.cves || 0), 0);
    res.json({
      totalSecrets: reviews.reduce((s, r) => s + (r.secretsFound || 0), 0),
      totalCves,
      owaspCounts,
      secretsTimeline: secretsTimeline.slice(0, 50),
      sensitiveFindings: reviews.reduce((s, r) => s + (r.sensitiveFindings || 0), 0),
    });
  });

  router.get('/patterns/:author', async (req, res) => {
    res.json({ author: req.params.author, patterns: await getAuthorPatterns(req.params.author) });
  });

  router.get('/settings', (req, res) => {
    res.json({
      personality: config.review.personality,
      features: config.features,
      thresholds: {
        maxPrLines: config.review.maxPrLines,
        maxPrFiles: config.review.maxPrFiles,
        maxDiffChars: config.review.maxDiffChars,
      },
      criticalPaths: config.review.criticalPaths,
    });
  });

  router.post('/settings', express.json(), (req, res) => {
    const { features, personality, thresholds } = req.body || {};
    if (features && typeof features === 'object') {
      Object.assign(config.features, features);
    }
    if (personality) config.review.personality = personality;
    if (thresholds) Object.assign(config.review, thresholds);
    res.json({ ok: true, features: config.features, personality: config.review.personality });
  });

  router.post('/test-webhook', express.json(), async (req, res) => {
    res.json({ ok: true, message: 'Test webhook received', received: req.body || {} });
  });

  router.get('/installations', async (req, res) => {
    const installs = await listInstallations();
    res.json({
      installations: installs,
      ...(await installStats()),
    });
  });

  router.get('/app', (req, res) => {
    const appEnabled = isAppAuthEnabled();
    const slug = config.github.app.slug;
    res.json({
      enabled: appEnabled,
      slug,
      installUrl: slug ? `https://github.com/apps/${slug}/installations/new` : null,
      publicUrl: config.publicUrl,
      personality: config.review.personality,
      aiEnabled: config.features.ai,
    });
  });

  // Manual PR review from GitHub URL
  router.post('/review', express.json(), async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ error: 'GitHub PR URL is required' });
      }

      // Parse GitHub PR URL
      const match = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
      if (!match) {
        return res.status(400).json({ error: 'Invalid GitHub PR URL format' });
      }

      const [, owner, repo, prNumber] = match;
      const repoFullName = `${owner}/${repo}`;

      // Fetch PR data from GitHub
      const pr = await ghFetch(`/repos/${repoFullName}/pulls/${prNumber}`);
      
      const prData = {
        repo: repoFullName,
        prNumber: parseInt(prNumber),
        prTitle: pr.title,
        prBody: pr.body || '',
        author: pr.user?.login || 'unknown',
        branch: pr.head?.ref || 'unknown',
        baseBranch: pr.base?.ref || 'main',
        htmlUrl: pr.html_url,
        diffUrl: `${pr.html_url}.diff`,
        additions: pr.additions || 0,
        deletions: pr.deletions || 0,
        changedFiles: pr.changed_files || 0,
      };

      // Run review pipeline
      const analysis = await runReviewPipeline(prData);

      res.json({
        success: true,
        prData,
        analysis: {
          verdict: analysis.verdict,
          risk: analysis.risk,
          summary: analysis.review?.summary,
        },
      });
    } catch (error) {
      logger.error('Manual review error:', error);
      res.status(500).json({ 
        error: 'Failed to review PR', 
        message: error.message 
      });
    }
  });

  return router;
}

export default createApiRouter;
