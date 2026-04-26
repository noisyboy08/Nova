import fs from 'node:fs';
import path from 'node:path';
import claudeComplete from './claude-client.js';
import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('architecture');

let template = null;
function getTemplate() {
  if (template) return template;
  template = fs.readFileSync(path.join(config.paths.prompts, 'architecture.md'), 'utf-8');
  return template;
}

export async function analyzeArchitecture({ files = [] }) {
  if (!files.length) return { blastRadius: 'LOW', reasoning: 'No files changed.', atRisk: [] };

  const fileList = files.map((f) => `- ${f.filename} (+${f.additions}/-${f.deletions})`).join('\n');
  const importers = '_(importer detection not available in sandbox)_';
  const prompt = getTemplate()
    .replace('{{FILES}}', fileList)
    .replace('{{IMPORTERS}}', importers);

  try {
    const { text, stub } = await claudeComplete({ prompt, maxTokens: 400 });
    if (stub) return { blastRadius: 'LOW', reasoning: 'AI unavailable.', atRisk: [] };

    const radiusMatch = text.match(/BLAST_RADIUS\s*:\s*(LOW|MEDIUM|HIGH)/i);
    const reasonMatch = text.match(/REASONING\s*:\s*(.*)/i);
    const atRiskMatch = text.match(/AT_RISK\s*:\s*(.*)/i);
    return {
      blastRadius: radiusMatch ? radiusMatch[1].toUpperCase() : 'LOW',
      reasoning: reasonMatch ? reasonMatch[1].trim() : '',
      atRisk: atRiskMatch ? atRiskMatch[1].split(',').map((s) => s.trim()).filter(Boolean) : [],
    };
  } catch (err) {
    log.warn(`architecture analysis failed: ${err.message}`);
    return { blastRadius: 'LOW', reasoning: 'Analyzer error.', atRisk: [] };
  }
}

export default analyzeArchitecture;
