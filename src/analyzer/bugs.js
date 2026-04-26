export function extractBugsSection(aiText = '') {
  const match = aiText.match(/\*\*BUGS\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z]|\n?Verdict:|$)/i);
  return match ? match[1].trim() : 'None identified.';
}

export default { extractBugsSection };
