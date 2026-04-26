export default {
  name: 'strict',
  systemPromptAddition:
    'Be harsh. Every issue must be fixed. No merging with open questions. Prioritize correctness above all. Lean NEEDS_CHANGES when uncertain.',
  postProcessing(text) {
    return text.replace(/\bminor\b/gi, 'blocking').replace(/\bshould consider\b/gi, 'must');
  },
};
