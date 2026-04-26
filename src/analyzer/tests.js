export function extractTestsSection(aiText = '') {
  const match = aiText.match(/\*\*TESTS\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z]|\n?Verdict:|$)/i);
  return match ? match[1].trim() : 'None identified.';
}

export function detectMissingTests(files = []) {
  const codeFiles = files.filter((f) =>
    /\.(js|jsx|ts|tsx|py|go|rs|java|rb|php|cs)$/.test(f.filename || ''),
  );
  const testFiles = codeFiles.filter((f) =>
    /(^|\/)(tests?|__tests__|spec)\//i.test(f.filename) ||
    /\.(test|spec)\.(js|jsx|ts|tsx|py|go|rs|java)$/i.test(f.filename),
  );
  const productionFiles = codeFiles.length - testFiles.length;
  return {
    hasProductionChanges: productionFiles > 0,
    hasTestChanges: testFiles.length > 0,
    ratio: codeFiles.length ? testFiles.length / codeFiles.length : 0,
    testCount: testFiles.length,
    productionCount: productionFiles,
  };
}

export default { extractTestsSection, detectMissingTests };
