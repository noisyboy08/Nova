import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

function bool(value, fallback = true) {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function int(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

function list(value, fallback = []) {
  if (!value) return fallback;
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const aiEnabledFromEnv = bool(process.env.FEATURE_AI, false);

const required = [];
if (process.env.NODE_ENV === 'production') {
  const hasGitHubApp = Boolean(
    process.env.GITHUB_APP_ID
      && (process.env.GITHUB_APP_PRIVATE_KEY || process.env.GITHUB_APP_PRIVATE_KEY_PATH),
  );
  if (!hasGitHubApp) required.push('GITHUB_TOKEN');
  required.push('GITHUB_WEBHOOK_SECRET');
  if (aiEnabledFromEnv) required.push('ANTHROPIC_API_KEY');
}
for (const key of required) {
  if (!process.env[key]) {
    // eslint-disable-next-line no-console
    console.warn(`[config] Missing required env var: ${key}`);
  }
}

const config = {
  paths: {
    root: path.resolve(__dirname, '..'),
    data: path.resolve(__dirname, '..', 'data'),
    prompts: path.resolve(__dirname, '..', 'prompts'),
  },
  server: {
    port: int(process.env.PORT, 3000),
    env: process.env.NODE_ENV || 'development',
  },
  github: {
    token: process.env.GITHUB_TOKEN || '',
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET || '',
    apiBase: 'https://api.github.com',
    app: {
      appId: process.env.GITHUB_APP_ID || '',
      clientId: process.env.GITHUB_APP_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_APP_CLIENT_SECRET || '',
      privateKey: (process.env.GITHUB_APP_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      privateKeyPath: process.env.GITHUB_APP_PRIVATE_KEY_PATH || '',
      slug: process.env.GITHUB_APP_SLUG || '',
    },
  },
  publicUrl: process.env.PUBLIC_URL || '',
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: process.env.ANTHROPIC_MODEL || 'claude-opus-4-5',
  },
  review: {
    personality: (process.env.REVIEW_PERSONALITY || 'senior').toLowerCase(),
    criticalPaths: list(process.env.CRITICAL_PATHS, [
      'auth/',
      'payments/',
      'config/',
      'database/',
      'security/',
      'billing/',
    ]),
    maxPrLines: int(process.env.MAX_PR_LINES, 500),
    maxPrFiles: int(process.env.MAX_PR_FILES, 20),
    maxDiffChars: int(process.env.MAX_DIFF_CHARS, 15000),
  },
  features: {
    ai: bool(process.env.FEATURE_AI, false),
    fixSuggester: bool(process.env.FEATURE_FIX_SUGGESTER),
    riskScore: bool(process.env.FEATURE_RISK_SCORE),
    dependencyScanner: bool(process.env.FEATURE_DEPENDENCY_SCANNER),
    sizeEnforcer: bool(process.env.FEATURE_SIZE_ENFORCER),
    contextHistory: bool(process.env.FEATURE_CONTEXT_HISTORY),
    multiLanguage: bool(process.env.FEATURE_MULTI_LANGUAGE),
    slack: bool(process.env.FEATURE_SLACK, false),
    telegram: bool(process.env.FEATURE_TELEGRAM, false),
    discord: bool(process.env.FEATURE_DISCORD, false),
    learning: bool(process.env.FEATURE_LEARNING),
    praise: bool(process.env.FEATURE_PRAISE),
    secretScanner: bool(process.env.FEATURE_SECRET_SCANNER),
    licenseChecker: bool(process.env.FEATURE_LICENSE_CHECKER),
    owasp: bool(process.env.FEATURE_OWASP),
    sensitiveData: bool(process.env.FEATURE_SENSITIVE_DATA),
    autoAssign: bool(process.env.FEATURE_AUTO_ASSIGN),
    jiraLinker: bool(process.env.FEATURE_JIRA_LINKER, false),
    changelog: bool(process.env.FEATURE_CHANGELOG),
    leaderboard: bool(process.env.FEATURE_LEADERBOARD),
    architecture: bool(process.env.FEATURE_ARCHITECTURE),
    testGenerator: bool(process.env.FEATURE_TEST_GENERATOR),
  },
  notifications: {
    slackWebhook: process.env.SLACK_WEBHOOK_URL || '',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
    discordWebhook: process.env.DISCORD_WEBHOOK_URL || '',
  },
  integrations: {
    jira: {
      baseUrl: process.env.JIRA_BASE_URL || '',
      email: process.env.JIRA_EMAIL || '',
      apiToken: process.env.JIRA_API_TOKEN || '',
    },
    linear: {
      apiKey: process.env.LINEAR_API_KEY || '',
    },
  },
};

export default config;
