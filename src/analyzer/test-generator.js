import fs from 'node:fs';
import path from 'node:path';
import claudeComplete from './claude-client.js';
import config from '../config.js';
import logger from '../utils/logger.js';
import { primaryLanguage } from '../utils/language-detector.js';

const log = logger.child('test-gen');

let template = null;
function getTemplate() {
  if (template) return template;
  template = fs.readFileSync(path.join(config.paths.prompts, 'test-generator.md'), 'utf-8');
  return template;
}

function extractNewFunctions(diff = '') {
  const lines = diff.split('\n');
  const funcs = [];
  let currentFile = null;
  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const m = line.match(/b\/(.+)$/);
      currentFile = m ? m[1] : null;
      continue;
    }
    if (!currentFile) continue;
    if (!line.startsWith('+') || line.startsWith('+++')) continue;
    const content = line.slice(1).trimStart();

    if (/^(export\s+)?(async\s+)?function\s+([a-zA-Z_$][\w$]*)\s*\(/.test(content)) {
      const m = content.match(/function\s+([a-zA-Z_$][\w$]*)/);
      if (m) funcs.push({ file: currentFile, name: m[1], snippet: content });
    } else if (/^(export\s+)?(const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(async\s*)?\(.*\)\s*=>/.test(content)) {
      const m = content.match(/(const|let|var)\s+([a-zA-Z_$][\w$]*)/);
      if (m) funcs.push({ file: currentFile, name: m[2], snippet: content });
    } else if (/^def\s+([a-zA-Z_][\w]*)\s*\(/.test(content)) {
      const m = content.match(/def\s+([a-zA-Z_][\w]*)/);
      if (m) funcs.push({ file: currentFile, name: m[1], snippet: content });
    }
  }
  const seen = new Set();
  return funcs.filter((f) => {
    const key = `${f.file}:${f.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getSurroundingSnippet(diff, file, fnName, linesAround = 25) {
  const lines = diff.split('\n');
  let inFile = false;
  const collected = [];
  let collecting = false;
  let taken = 0;
  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      inFile = line.includes(`b/${file}`);
      collecting = false;
      continue;
    }
    if (!inFile) continue;
    if (line.startsWith('+') && !line.startsWith('+++') && line.includes(fnName)) {
      collecting = true;
    }
    if (collecting) {
      if (line.startsWith('+') && !line.startsWith('+++')) collected.push(line.slice(1));
      if (collected.length >= linesAround) break;
    }
  }
  return collected.join('\n');
}

export async function generateTests({ diff = '', files = [], max = 2 } = {}) {
  const language = primaryLanguage(files) || 'javascript';
  const funcs = extractNewFunctions(diff).slice(0, max);
  if (!funcs.length) return { generated: [] };

  const results = await Promise.all(
    funcs.map(async (fn) => {
      try {
        const snippet = getSurroundingSnippet(diff, fn.file, fn.name) || fn.snippet;
        const prompt = getTemplate()
          .replace(/\{\{LANGUAGE\}\}/g, language)
          .replace(/\{\{FILE_PATH\}\}/g, fn.file)
          .replace(/\{\{CODE\}\}/g, snippet);
        const { text, stub } = await claudeComplete({ prompt, maxTokens: 800 });
        if (stub) return null;
        return { function: fn.name, file: fn.file, language, code: text.trim() };
      } catch (err) {
        log.warn(`test generation failed for ${fn.name}: ${err.message}`);
        return null;
      }
    }),
  );
  return { generated: results.filter(Boolean) };
}

export default generateTests;
