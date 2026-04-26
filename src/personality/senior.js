export default {
  name: 'senior',
  systemPromptAddition:
    'Focus on architecture. Is this the right abstraction? Does this scale? Does this create tech debt? Ignore minor style issues unless they hide a real problem.',
  postProcessing(text) {
    return text;
  },
};
