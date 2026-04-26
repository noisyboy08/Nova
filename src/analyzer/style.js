export function extractStyleSection(aiText = '') {
  const match = aiText.match(/\*\*STYLE\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z]|\n?Verdict:|$)/i);
  return match ? match[1].trim() : 'None identified.';
}

export default { extractStyleSection };
