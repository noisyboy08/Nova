import config from '../config.js';
import strict from './strict.js';
import mentor from './mentor.js';
import fast from './fast.js';
import senior from './senior.js';

const MODES = { strict, mentor, fast, senior };

export function getPersonality(name = config.review.personality) {
  return MODES[name] || senior;
}

export function applyPersonality(text, name) {
  const p = getPersonality(name);
  return p.postProcessing(text);
}

export default { getPersonality, applyPersonality };
