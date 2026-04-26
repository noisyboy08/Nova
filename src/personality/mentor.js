export default {
  name: 'mentor',
  systemPromptAddition:
    'For every issue found, explain WHY it is a problem and HOW to fix it. Include documentation links where helpful. Teach, do not just criticize. Celebrate clever code.',
  postProcessing(text) {
    return text;
  },
};
