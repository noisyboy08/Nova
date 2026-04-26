export function extractSecuritySection(aiText = '') {
  const match = aiText.match(/\*\*SECURITY\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z]|\n?Verdict:|$)/i);
  return match ? match[1].trim() : 'None identified.';
}

export default { extractSecuritySection };
