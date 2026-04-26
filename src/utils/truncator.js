export function truncateDiff(diff, maxChars) {
  if (!diff) return { text: '', truncated: false, originalLength: 0 };
  if (diff.length <= maxChars) {
    return { text: diff, truncated: false, originalLength: diff.length };
  }
  const head = diff.substring(0, Math.floor(maxChars * 0.7));
  const tail = diff.substring(diff.length - Math.floor(maxChars * 0.25));
  return {
    text: `${head}\n\n... [diff truncated - ${diff.length - head.length - tail.length} chars omitted] ...\n\n${tail}`,
    truncated: true,
    originalLength: diff.length,
  };
}

export function truncateString(str, max = 120) {
  if (!str) return '';
  if (str.length <= max) return str;
  return str.substring(0, max - 1) + '…';
}

export default { truncateDiff, truncateString };
