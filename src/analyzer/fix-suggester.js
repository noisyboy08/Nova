import fs from 'node:fs';
import path from 'node:path';
import claudeComplete from './claude-client.js';
import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('fix-suggester');

let template = null;
function getTemplate() {
  if (template) return template;
  template = fs.readFileSync(path.join(config.paths.prompts, 'fix-suggester.md'), 'utf-8');
  return template;
}

function extractCodeBlock(text, language) {
  const fence = new RegExp('```(?:' + language + ')?\\s*\\n?([\\s\\S]*?)```', 'i');
  const m = text.match(fence);
  return m ? m[1].trim() : text.trim();
}

export async function suggestFix({ bug, code, language = 'javascript' }) {
  try {
    const prompt = getTemplate()
      .replace(/\{\{BUG\}\}/g, bug)
      .replace(/\{\{CODE\}\}/g, code)
      .replace(/\{\{LANGUAGE\}\}/g, language);
    const { text, stub } = await claudeComplete({ prompt, maxTokens: 500 });
    if (stub) return null;
    return extractCodeBlock(text, language);
  } catch (err) {
    log.warn(`fix suggestion failed: ${err.message}`);
    return null;
  }
}

export default suggestFix;
