# Nova - Production Deployment Checklist

## Pre-Deployment Verification

### Infrastructure & Environment
- [ ] **Node.js Version**: Pinned to v20 in `.nvmrc` and platform config
- [ ] **Environment Variables**: All required vars in `.env.production.example`
- [ ] **PUBLIC_URL**: Set to actual production domain (e.g., `https://review.example.com`)
- [ ] **CORS_ORIGINS**: Explicitly configured for dashboard and landing page URLs
- [ ] **Database**: Redis or Postgres configured in `UPSTASH_REDIS_REST_URL` or `DATABASE_URL`

### Authentication
- [ ] **GitHub App Auth**: `GITHUB_APP_ID`, `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET` configured
- [ ] **GitHub App Private Key**: Path set in `GITHUB_APP_PRIVATE_KEY_PATH`
- [ ] **Webhook Secret**: `GITHUB_WEBHOOK_SECRET` generated and stored securely
- [ ] **Fallback PAT**: `GITHUB_TOKEN` available as backup (not primary)

### Security & Secrets
- [ ] **Secret Rotation**: Enabled with `SECRET_ROTATION_ENABLED=true` and `SECRET_ROTATION_INTERVAL_DAYS=90`
- [ ] **Webhook Secret**: 32+ character random secret stored in secrets manager
- [ ] **CRON_SECRET**: Unique token for cron endpoints (rotate quarterly)
- [ ] **No Hardcoded Secrets**: Run `npm run verify` to check for embedded secrets

### Rate Limiting & DDoS Protection
- [ ] **Rate Limiting**: `RATE_LIMIT_MAX_REQUESTS=100`, `RATE_LIMIT_WINDOW_MS=900000`
- [ ] **Webhook Rate Limiting**: `WEBHOOK_RATE_LIMIT_MAX_REQUESTS=50`, `WEBHOOK_RATE_LIMIT_WINDOW_MS=60000`
- [ ] **WAF Rules**: Configured in load balancer (e.g., CloudFlare, AWS WAF)
- [ ] **IP Whitelisting**: GitHub webhook IPs whitelisted if applicable

### Logging & Monitoring
- [ ] **Structured Logging**: Enabled with correlation IDs for tracing
- [ ] **LOG_LEVEL**: Set to `info` or `warn` in production (not `debug`)
- [ ] **Sentry DSN**: `SENTRY_DSN` configured for error tracking
- [ ] **Datadog API Key**: `DATADOG_API_KEY` configured (optional but recommended)
- [ ] **Request Logging**: Correlation IDs added to all requests

### Health Checks & Readiness
- [ ] **Health Endpoint**: `/health` responds with 200 and system status
- [ ] **Readiness Endpoint**: `/ready` verifies GitHub auth + storage connectivity
- [ ] **Liveness Endpoint**: `/live` confirms process is running
- [ ] **Kubernetes Probes**: Configured if using K8s (livenessProbe, readinessProbe)

### Backup & Data Persistence
- [ ] **Backup Enabled**: `BACKUP_ENABLED=true`
- [ ] **S3 Bucket**: `S3_BUCKET` configured for backups
- [ ] **Backup Schedule**: Configured with `BACKUP_CRON_SCHEDULE` (e.g., `0 2 * * *`)
- [ ] **Restore Testing**: Tested restore from backup at least once
- [ ] **Retention Policy**: Backups retained for 30+ days

### CI/CD Pipeline
- [ ] **GitHub Actions**: `.github/workflows/ci.yml` and `.github/workflows/deploy.yml` configured
- [ ] **Branch Protection**: Main branch requires passing CI checks
- [ ] **Code Review**: All PRs require review before merge
- [ ] **npm run verify**: Runs on every PR, blocks merge if fails
- [ ] **Security Scanning**: Trivy and TruffleHog enabled in CI

### Deployment Configuration
- [ ] **Docker Image**: Built and tested locally
- [ ] **Railway/Vercel**: Configured with production environment variables
- [ ] **Health Gate**: Script runs before startup, blocks on missing critical config
- [ ] **Blue-Green Deployment**: Ready to swap traffic if using Vercel/Railway
- [ ] **Rollback Plan**: Documented and tested

## Deployment Steps

### 1. Pre-Flight Check
```bash
# Run health gate to verify all requirements
node scripts/health-gate.js

# Run verification
npm run verify

# Check for security issues
npm audit --production
```

### 2. Build Artifacts
```bash
# Build dashboard
npm run dashboard:build

# Build landing page (if monorepo)
cd landingpage-codespaces- && npm run build

# Build Docker image
docker build -t openclaw-pr-reviewer:prod .
```

### 3. Database Migration (if applicable)
```bash
# Run any pending migrations
npm run migrate:up

# Verify schema
npm run migrate:verify
```

### 4. Deploy
```bash
# Push to production branch triggers GitHub Actions
git push origin main

# Or manual deployment
vercel --prod
# or
railway deploy
```

### 5. Verify Deployment
```bash
# Check health endpoint
curl https://review.example.com/health

# Check readiness
curl https://review.example.com/ready

# Monitor logs
tail -f /var/log/openclaw/app.log

# Check Sentry for errors
# Check Datadog dashboard
```

### 6. Post-Deployment
- [ ] Verify all endpoints responding
- [ ] Check error rates in Sentry
- [ ] Monitor resource usage
- [ ] Verify GitHub webhook delivery
- [ ] Test PR review workflow end-to-end
- [ ] Check rate limiting is working
- [ ] Verify backups are running

## Monitoring & Alerting

### Critical Metrics
- Response time: Alert if p99 > 5s
- Error rate: Alert if > 1%
- Available endpoints: All 4 must be healthy
- GitHub auth failures: Alert on > 3 failures/min
- Webhook processing: Alert if lag > 5 min
- Storage connectivity: Alert on connection failures
- Rate limit hits: Monitor for DDoS patterns

### Monitoring Endpoints
```bash
# Get uptime status
curl "https://review.example.com/uptime?secret=$CRON_SECRET"

# Get diagnostics
curl "https://review.example.com/diagnostics?secret=$CRON_SECRET"

# Get secret rotation status
curl "https://review.example.com/rotate-secrets?secret=$CRON_SECRET"
```

### Alert Channels
- Slack webhook configured: `UPTIME_ALERT_WEBHOOK`
- PagerDuty integration (if using)
- Email alerts for critical issues

## Rollback Procedure

### If Deployment Fails
1. Check deployment logs in GitHub Actions
2. Verify health gate passed before deployment
3. Check for missing environment variables
4. Verify database connectivity

### If Production Issues Occur
1. Check error logs in Sentry
2. Verify GitHub webhook connectivity
3. Check storage backend (Redis/Database)
4. Rollback to previous version:
   ```bash
   # Railway
   railway environment set staging
   
   # Vercel
   vercel rollback prod
   ```

## Maintenance Tasks

### Weekly
- [ ] Review error logs in Sentry
- [ ] Check webhook delivery rates
- [ ] Monitor resource usage (CPU, memory, disk)
- [ ] Review access logs for suspicious patterns

### Monthly
- [ ] Update dependencies: `npm update`
- [ ] Run security audit: `npm audit`
- [ ] Test backup/restore process
- [ ] Review and rotate any exposed credentials

### Quarterly
- [ ] Rotate secrets: `curl "https://review.example.com/rotate-secrets?secret=$CRON_SECRET"`
- [ ] Update production checklist
- [ ] Disaster recovery drill
- [ ] Performance profiling and optimization

## Secrets Management

### Required Secrets (Keep in Secure Manager)
```
GITHUB_APP_ID=<your-app-id>
GITHUB_APP_CLIENT_ID=<your-client-id>
GITHUB_APP_CLIENT_SECRET=<secure-random-32-char>
GITHUB_APP_PRIVATE_KEY_PATH=/run/secrets/github_app_key
GITHUB_WEBHOOK_SECRET=<secure-random-32-char>
UPSTASH_REDIS_REST_URL=<redis-url>
UPSTASH_REDIS_REST_TOKEN=<redis-token>
SENTRY_DSN=<sentry-dsn>
CRON_SECRET=<secure-random-32-char>
```

### Never Commit
- Private keys
- API tokens
- Database passwords
- Webhook secrets
- Any `GITHUB_*` credentials

Use:
- GitHub Secrets for CI/CD
- 1Password / Vault for production secrets
- Environment variable injection at runtime

## Performance Baselines

### Expected Metrics
- Homepage load: < 2s
- Dashboard load: < 3s
- PR review request: < 5s
- Health check: < 500ms
- Memory usage: < 500MB
- CPU usage: < 50% idle

### Scaling Triggers
- If response time > 3s: Add caching
- If memory > 700MB: Optimize or increase container
- If error rate > 2%: Investigate and fix
- If webhook lag > 10min: Scale webhook processor

## Documentation Links
- [Setup Guide](../docs/setup.md)
- [Features](../docs/features.md)
- [Security](../docs/security.md)
- [Deploy to Vercel](../docs/deploy-vercel.md)
- [GitHub App Installation](../docs/install-as-github-app.md)

## Support & Troubleshooting
- Check [GitHub Issues](https://github.com/openclaw/pr-reviewer/issues)
- Review production logs
- Run diagnostics endpoint
- Check Sentry for error details
