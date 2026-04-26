const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const currentLevel = LEVELS[(process.env.LOG_LEVEL || 'info').toLowerCase()] || LEVELS.info;

function stamp() {
  return new Date().toISOString();
}

function redact(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/ghp_[A-Za-z0-9]{20,}/g, 'ghp_***REDACTED***')
    .replace(/sk-ant-[A-Za-z0-9-]{20,}/g, 'sk-ant-***REDACTED***')
    .replace(/AKIA[0-9A-Z]{16}/g, 'AKIA***REDACTED***')
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/g, '$1***REDACTED***');
}

function emit(level, ...args) {
  if (LEVELS[level] < currentLevel) return;
  const parts = args.map((a) => (typeof a === 'string' ? redact(a) : a));
  const line = `[${stamp()}] [${level.toUpperCase()}]`;
  // eslint-disable-next-line no-console
  (console[level] || console.log)(line, ...parts);
}

const logger = {
  debug: (...args) => emit('debug', ...args),
  info: (...args) => emit('info', ...args),
  warn: (...args) => emit('warn', ...args),
  error: (...args) => emit('error', ...args),
  child(scope) {
    return {
      debug: (...args) => emit('debug', `[${scope}]`, ...args),
      info: (...args) => emit('info', `[${scope}]`, ...args),
      warn: (...args) => emit('warn', `[${scope}]`, ...args),
      error: (...args) => emit('error', `[${scope}]`, ...args),
    };
  },
};

export default logger;
