# Security Model

## Webhook signature verification
Every request to `/github-webhook` must include a valid `X-Hub-Signature-256` header. The verifier uses HMAC-SHA256 with `GITHUB_WEBHOOK_SECRET` and `crypto.timingSafeEqual` to prevent timing attacks (`src/webhook/verifier.js`).

## Secret scanner
Two-pass: regex against a curated pattern set (`src/analyzer/secret-scanner.js`), then an AI semantic pass on lines that *look* suspicious. Any detected secret forces the verdict to `NEEDS_CHANGES`, drives the risk score to 100, and (if Telegram is enabled) pages the repo owner.

## Log redaction
`src/utils/logger.js` redacts GitHub PATs, Anthropic keys, AWS keys and `Authorization: Bearer ...` headers from every log message. Full diffs are never logged in production.

## Token handling
- `GITHUB_TOKEN` is read at boot and never echoed
- Never commit `.env` (`.gitignore` protects it)
- Rotate `GITHUB_WEBHOOK_SECRET` regularly
- The GitHub token should use the minimum required scope (`repo` on private repos, `public_repo` otherwise)

## External calls
All outbound HTTP (GitHub, OSV.dev, npm, NVD, Slack, Telegram, Discord, Jira, Linear) is retried with exponential backoff via `src/utils/retry.js`. No call can stall the pipeline for more than a few seconds.
