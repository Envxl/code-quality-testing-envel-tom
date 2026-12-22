export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const isDevelopment = process.env.NODE_ENV === 'development';

const logger = {
  debug: (message: string, context?: unknown): void => {
    if (isDevelopment) console.debug(`[DEBUG] ${message}`, context ?? '');
  },
  info: (message: string, context?: unknown): void => console.info(`[INFO] ${message}`, context ?? ''),
  warn: (message: string, context?: unknown): void => console.warn(`[WARN] ${message}`, context ?? ''),
  error: (message: string, context?: unknown): void => console.error(`[ERROR] ${message}`, context ?? '')
};

export default logger;
