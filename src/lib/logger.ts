import pino from 'pino';
import { getEnv } from './env';

const env = getEnv();

// Simple JSON logger to avoid worker thread issues with pino-pretty
const logger = pino({
  level: env.LOG_LEVEL,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() };
    },
  },
});

export default logger;
