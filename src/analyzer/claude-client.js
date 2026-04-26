import Anthropic from '@anthropic-ai/sdk';
import config from '../config.js';
import logger from '../utils/logger.js';
import retry from '../utils/retry.js';

const log = logger.child('claude');

let client = null;
function getClient() {
  if (client) return client;
  if (!config.features.ai) {
    log.info('FEATURE_AI=false - using rule-based reviewer mode');
    return null;
  }
  if (!config.anthropic.apiKey) {
    log.warn('ANTHROPIC_API_KEY is missing - Claude calls will return stub responses');
    return null;
  }
  client = new Anthropic({ apiKey: config.anthropic.apiKey });
  return client;
}

export async function claudeComplete({ prompt, maxTokens = 1500, system, temperature = 0.2 }) {
  const c = getClient();
  if (!c) {
    return {
      text: '_Claude client unavailable - set ANTHROPIC_API_KEY to enable AI analysis._',
      stub: true,
    };
  }

  return retry(async () => {
    const response = await c.messages.create({
      model: config.anthropic.model,
      max_tokens: maxTokens,
      temperature,
      ...(system ? { system } : {}),
      messages: [{ role: 'user', content: prompt }],
    });
    const text = response.content?.[0]?.text || '';
    return { text, usage: response.usage };
  }, { tries: 3, baseDelay: 800 });
}

export default claudeComplete;
