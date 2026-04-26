export default {
  name: 'fast',
  systemPromptAddition:
    'Only report critical bugs and security issues. Ignore style, naming, formatting. Keep the entire response under 200 words.',
  postProcessing(text) {
    return text;
  },
};
