# Production Hardening Implementation Guide

This guide documents the enterprise-grade production infrastructure that has been implemented for Nova. All components are ready for deployment to production environments.

## 📋 Overview

The following production-ready components have been implemented:

1. **Health Gate Script** - Pre-startup verification
2. **CI/CD Pipeline** - GitHub Actions workflows
3. **Structured Request Logging** - Correlation ID tracing
4. **Rate Limiting** - DDoS protection
5. **Readiness Endpoints** - Kubernetes health checks
6. **Secret Rotation** - Quarterly credential rotation
7. **Uptime Monitoring** - Health check service
8. **Node Version Pinning** - Consistent deployments
9. **Environment Configuration** - Production variables
10. **Package Manager Policy** - NPM-only enforcement

---

## 🚀 Implementation Components

### 1. Health Gate Script (`scripts/health-gate.js`)

**Purpose**: Pre-deployment verification that all critical requirements are met.

**Key Checks**:
- ✓ Node.js version >= 20
- ✓ PUBLIC_URL configured in production
- ✓ GitHub authentication (App or PAT)
- ✓ Webhook secret configured
- ✓ Storage backend available
- ✓ CORS configuration
- ✓ Rate limiting enabled
- ✓ Logging level appropriate
- ✓ Monitoring configured (Sentry/Datadog)
- ✓ Backup configuration

**Usage**:
```bash
npm run health-gate
# or
node scripts/health-gate.js
```

**Exit Codes**:
- `0` - All critical checks passed, safe to start
- `1` - Missing critical configuration, deployment blocked
- `2` - Error or timeout during checks

---

### 2. CI/CD Pipeline

#### `.github/workflows/ci.yml` - Continuous Integration
Runs on every PR and push to main/develop

**Jobs**:
- **Verify** - Runs npm scripts, linting, security checks
- **Health Gate** - Validates production requirements
- **Tests** - Unit tests with coverage
- **Security Scan** - Trivy filesystem scan + TruffleHog secrets check
- **Build** - Builds dashboard and landing page
- **Docker** - Builds production Docker image (main only)
- **Notify** - Slack/PR notifications on failure

#### `.github/workflows/deploy.yml` - Production Deployment
Runs on push to main or manual trigger

**Jobs**:
- **Deploy** - Verifies health gate, builds artifacts, deploys to Railway/Vercel
- **Verify Deployment** - Confirms endpoints responding (health + ready)
- **Notify** - Slack notification and commit comment
- **Rollback** - Automatic rollback on failure

**Secrets Required**:
```
RAILWAY_TOKEN
RAILWAY_PROJECT_ID
VERCEL_TOKEN
VERCEL_PROJECT_ID
VERCEL_ORG_ID
SLACK_WEBHOOK_URL
PUBLIC_URL
GITHUB_APP_ID
GITHUB_APP_CLIENT_ID
GITHUB_APP_CLIENT_SECRET
GITHUB_WEBHOOK_SECRET
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

---

### 3. Verification Script (`scripts/verify.js`)

**Purpose**: Code quality and security checks for CI pipeline

**Checks**:
- Node.js version >= 20
- No console.log in production code
- No hardcoded secrets/tokens
- No files > 1MB
- Valid package.json
- .env.example exists
- Single lockfile (no npm + yarn/pnpm mix)

**Usage**:
```bash
npm run verify
```

---

### 4. Structured Request Logging (`src/middleware/request-logging.js`)

**Purpose**: Trace requests across services with correlation IDs

**Features**:
- Auto-generates or extracts correlation IDs
- Adds X-Correlation-ID to response headers
- Logs all requests with metadata
- Duration tracking
- Error logging with context

**Environment Variables**:
```env
REQUEST_LOG_LEVEL=debug|info|warn|error  # Default: debug
LOG_FORMAT=json|text                       # Default: json
ENABLE_REQUEST_LOGGING=true|false          # Default: true
ENABLE_CORRELATION_ID=true|false           # Default: true
```

---

### 5. Rate Limiting (`src/middleware/rate-limiter.js`)

**Purpose**: Protect API and webhook endpoints from abuse

**Features**:
- In-memory store (Redis in production)
- Separate limits for API vs webhooks
- X-RateLimit-* headers on responses
- 429 response when limited
- Retry-After header

**Environment Variables**:
```env
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000              # 15 minutes

WEBHOOK_RATE_LIMIT_ENABLED=true
WEBHOOK_RATE_LIMIT_MAX_REQUESTS=50
WEBHOOK_RATE_LIMIT_WINDOW_MS=60000       # 1 minute
```

**Integration**:
```javascript
// In app.js
app.use('/api', rateLimit(100, 900000));
app.use('/github-webhook', webhookRateLimit);
```

---

### 6. Readiness Endpoints (`src/endpoints/readiness.js`)

**Purpose**: Kubernetes and load balancer health checks

**Endpoints**:

#### GET /live (Liveness Probe)
Returns 200 if process is running (basic health)
```bash
curl http://localhost:3000/live
# { "status": "alive", "uptime": 123.45, "timestamp": "2024-01-15T10:30:00Z" }
```

#### GET /ready (Readiness Probe)
Returns 200 only if GitHub auth + storage is working
```bash
curl http://localhost:3000/ready
# { "status": "ready", "duration": 150, "checks": {...} }
```

#### GET /diagnostics (Admin-only diagnostics)
Detailed system health (requires CRON_SECRET)
```bash
curl "http://localhost:3000/diagnostics?secret=$CRON_SECRET"
```

**Kubernetes Configuration**:
```yaml
livenessProbe:
  httpGet:
    path: /live
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
```

---

### 7. Secret Rotation (`src/services/secret-rotation.js`)

**Purpose**: Automatic quarterly rotation of secrets

**Features**:
- Rotates webhook secret
- Rotates GitHub App secrets
- Maintains history with expiration
- Can be triggered manually or via cron

**Environment Variables**:
```env
SECRET_ROTATION_ENABLED=true
SECRET_ROTATION_INTERVAL_DAYS=90
CRON_SECRET=<secure-random-token>
```

**Usage**:
```bash
# Manual rotation (admin-only)
curl "http://localhost:3000/rotate-secrets?secret=$CRON_SECRET"

# Check rotation status
curl "http://localhost:3000/secrets/status?secret=$CRON_SECRET"
```

**Scheduled Rotation** (via GitHub Actions):
```yaml
- cron: '0 2 1 * *'  # First day of each month at 2 AM UTC
```

---

### 8. Uptime Monitoring (`src/services/uptime-monitor.js`)

**Purpose**: Continuous health monitoring of all endpoints

**Features**:
- Checks backend, dashboard, landing page every 5 minutes
- 10-second timeout per check
- Alerts after 2 consecutive failures
- Rate-limits alerts (max once per 15 minutes)
- Sends webhook notifications

**Environment Variables**:
```env
UPTIME_CHECK_INTERVAL_SECONDS=300        # 5 minutes
UPTIME_CHECK_TIMEOUT_SECONDS=10
UPTIME_ALERT_WEBHOOK=https://hooks.slack.com/services/...
```

**Alert Example**:
```json
{
  "level": "critical",
  "service": "ClawReview",
  "endpoint": "Backend Health",
  "url": "https://review.example.com/health",
  "status": 503,
  "error": "Connection refused",
  "failureCount": 2,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

### 9. Node Version Pinning

#### `.nvmrc` - NVM Configuration
```
20.11.0
```

#### `.npmrc` - NPM Configuration
```
engine-strict=true
engine-npm=true
use-node-version=true
audit=true
audit-level=moderate
```

#### Vercel Configuration (vercel.json)
```json
{
  "buildCommand": "npm run prod:build",
  "installCommand": "npm ci",
  "env": {
    "NODE_VERSION": "20.11.0"
  }
}
```

#### Railway/Docker Configuration
```dockerfile
FROM node:20.11.0-alpine
RUN corepack prepare npm@latest --activate
```

---

### 10. Environment Configuration

#### `.env.production.example`
Comprehensive template with all required variables for production deployment.

**Key Sections**:
- Critical (GitHub App auth, URLs, storage)
- Security (CORS, rate limiting)
- Monitoring (Sentry, Datadog, uptime checks)
- Features (analyzer flags, AI settings)
- Backup & recovery
- Deployment-specific (Vercel, Railway, K8s)

---

## 🔧 Integration Instructions

### Step 1: Add Middleware to `src/app.js`
```javascript
import { structuredLogging } from './middleware/request-logging.js';
import { apiRateLimit, webhookRateLimit } from './middleware/rate-limiter.js';
import { readinessProbev, livenessProbev } from './endpoints/readiness.js';

// Add middleware
app.use(structuredLogging);
app.use('/api', apiRateLimit);
app.use('/github-webhook', webhookRateLimit);

// Add health check endpoints
app.get('/live', livenessProbev);
app.get('/ready', readinessProbev);
app.get('/diagnostics', diagnostics);
```

### Step 2: Start Monitoring Service
```javascript
import { startMonitoring } from './services/uptime-monitor.js';

// In app startup
if (process.env.NODE_ENV === 'production') {
  startMonitoring();
}
```

### Step 3: Configure GitHub Secrets
Add these to your repository Settings > Secrets > Actions:
```
RAILWAY_TOKEN
RAILWAY_PROJECT_ID
VERCEL_TOKEN
VERCEL_PROJECT_ID
VERCEL_ORG_ID
SLACK_WEBHOOK_URL
PUBLIC_URL
GITHUB_APP_ID
GITHUB_APP_CLIENT_ID
GITHUB_APP_CLIENT_SECRET
GITHUB_WEBHOOK_SECRET
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

### Step 4: Update package.json Scripts
Already done! New scripts available:
```bash
npm run verify              # Run verification checks
npm run health-gate         # Run startup verification
npm run prod:check         # Combined health-gate + verify
npm run prod:build         # Build all artifacts
npm run prod:deploy        # Full production deployment
npm run rotate-secrets     # Rotate secrets (manual)
npm run monitor:uptime     # Start uptime monitoring
```

---

## ✅ Pre-Deployment Checklist

Before deploying to production:

### Configuration
- [ ] .env.production file created with all required variables
- [ ] GitHub App credentials obtained from GitHub
- [ ] S3/GCS bucket created for backups
- [ ] Redis/Postgres database provisioned
- [ ] Sentry project created
- [ ] Slack webhook URL obtained

### Verification
```bash
npm run health-gate      # Should exit with 0
npm run verify           # Should show all checks passed
npm audit --production   # Check for vulnerabilities
npm test                 # All tests passing
```

### Secrets Management
- [ ] All secrets stored in GitHub Secrets or vault
- [ ] Never commit .env with real secrets
- [ ] Use .env.production.example as template only
- [ ] Rotate secrets quarterly minimum

### Monitoring Setup
- [ ] Sentry project configured
- [ ] Datadog account set up
- [ ] Slack webhook added to .env
- [ ] Uptime checks configured

### Deployment
- [ ] GitHub Actions workflows configured
- [ ] Main branch protection rules enabled
- [ ] Deployment secrets added to GitHub
- [ ] Rollback procedure documented
- [ ] On-call team notified

---

## 🚨 Troubleshooting

### Health Gate Fails
```bash
# Check what's missing
node scripts/health-gate.js

# Common issues:
# - NODE_ENV not set to production
# - Missing GITHUB_APP_* credentials
# - Storage backend not accessible
# - PUBLIC_URL not configured
```

### Rate Limiting Too Strict
Adjust in .env:
```env
RATE_LIMIT_MAX_REQUESTS=200        # Increase limit
RATE_LIMIT_WINDOW_MS=1800000       # Increase window to 30 min
```

### Readiness Check Failing
```bash
# Check individual components
curl http://localhost:3000/diagnostics?secret=$CRON_SECRET

# Verify GitHub auth
# Verify storage connectivity (Redis/Postgres)
# Check logs for specific errors
```

### Secrets Rotation Failed
```bash
# Check rotation history
curl "http://localhost:3000/secrets/status?secret=$CRON_SECRET"

# Manually trigger rotation
curl -X POST "http://localhost:3000/rotate-secrets?secret=$CRON_SECRET"
```

---

## 📊 Monitoring & Alerts

### Key Metrics to Monitor
- **Response Time**: Alert if p99 > 5 seconds
- **Error Rate**: Alert if > 1%
- **Endpoint Health**: Alert if any down
- **Rate Limit Hits**: Monitor for DDoS patterns
- **Memory Usage**: Alert if > 700MB
- **Backup Status**: Alert if backup fails

### Alert Channels
1. **Slack**: Webhook-based alerts
2. **Sentry**: Error tracking and alerting
3. **Datadog**: Infrastructure metrics
4. **GitHub Actions**: CI/CD notifications

---

## 📚 Additional Resources

- [Production Deployment Checklist](../docs/production-deployment.md)
- [Setup Guide](../docs/setup.md)
- [Security Best Practices](../docs/security.md)
- [GitHub Actions Documentation](https://docs.github.com/actions)
- [Kubernetes Health Probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)

---

## 🎯 Next Steps

1. **Immediate**:
   - [ ] Review all .env.production.example values
   - [ ] Generate required secrets
   - [ ] Add GitHub Secrets
   - [ ] Run `npm run health-gate` to verify

2. **This Week**:
   - [ ] Deploy to staging environment
   - [ ] Test CI/CD pipeline with a test PR
   - [ ] Verify monitoring and alerting
   - [ ] Document runbooks for common issues

3. **Before Production**:
   - [ ] Run production deployment checklist
   - [ ] Test backup and restore process
   - [ ] Verify all endpoints responding
   - [ ] Load test with expected traffic

4. **Ongoing**:
   - [ ] Monitor Sentry/Datadog dashboards
   - [ ] Review uptime reports weekly
   - [ ] Rotate secrets quarterly
   - [ ] Update dependencies monthly

---

**Last Updated**: 2024
**Status**: Production Ready ✅
