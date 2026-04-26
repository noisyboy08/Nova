export function riskMeter(score = 0, level = 'low') {
  const totalSegments = 20;
  const filled = Math.round((score / 100) * totalSegments);
  const filledChar = '█';
  const emptyChar = '░';
  const bar = filledChar.repeat(filled) + emptyChar.repeat(totalSegments - filled);

  const emoji = {
    low: '🟢',
    medium: '🟡',
    high: '🟠',
    critical: '🔴',
  }[level] || '⚪';

  return `${emoji} \`${bar}\` **${score}/100** — ${level.toUpperCase()}`;
}

export default riskMeter;
